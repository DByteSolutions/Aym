import { Router } from "express";
import mongoose from "mongoose";
import { createHmac, randomInt } from "node:crypto";
import { z } from "zod";
import User from "../models/User.model.js";
import env from "../config/env.js";
import { hashToken } from "../utils/generateToken.js";
import { authorization, identity, random } from "../services/social.service.js";
import { sendMail, sendWelcomeEmail } from "../services/email.service.js";
import { setAuthCookie } from "../controllers/auth/auth.controller.js";
import rateLimit, { otpRateLimit } from "../middlewares/rateLimiter.middleware.js";
import {
  signupSchema,
  sendOtpSchema,
  normalizePhone,
  isAnyValidPhone,
  countryForPhone,
} from "../validators/auth.validator.js";

const lifetime = 20 * 60 * 1000;
const cookie = "aym_social";
const opts = { path: "/api/v1/auth/social", httpOnly: true, secure: env.isProd, sameSite: "lax" };
const Flow = mongoose.model("SocialFlow", new mongoose.Schema({
  _id: String, provider: String, state: String, verifier: String, nonce: String,
  expiresAt: { type: Date, expires: 0 },
  profile: { type: mongoose.Schema.Types.Mixed },
  email: String, target: mongoose.Schema.Types.ObjectId, digest: String, attempts: Number,
}));
const router = Router();
const failure = (res, message = "Please restart social sign-in.") => res.status(400).json({ message });
const live = req => ({
  _id: hashToken(req.cookies[cookie] || ""), expiresAt: { $gt: new Date() },
});
const digest = (id, code) => createHmac("sha256", env.jwt.secret).update(id + ":" + code).digest("hex");
const profileSchema = z.object({
  name: signupSchema.shape.name, phone: signupSchema.shape.phone,
  country: z.string().trim().min(2).max(8).optional(),
  postalCode: z.string().trim().max(12).optional(),
  dob: z.iso.date().optional().or(z.literal("")),
  password: signupSchema.shape.password,
  confirmPassword: z.string().min(1, "Confirm your password"),
}).refine((d) => isAnyValidPhone(d.phone), {
  message: "Enter a valid phone number (Indian mobile or +country code)",
  path: ["phone"],
}).refine((d) => d.password === d.confirmPassword, {
  message: "Passwords do not match",
  path: ["confirmPassword"],
});

router.use((req, res, next) => {
  res.set("Cache-Control", "private, no-store");
  if (req.method === "POST" && (req.get("origin") !== env.clientUrl || !req.is("application/json")))
    return res.sendStatus(403);
  next();
});
router.use(rateLimit({ max: 150, keyPrefix: "social" }));

router.post("/:provider/start", async (req, res) => {
  const { provider } = req.params;
  const key = random(), state = random(), verifier = random(), nonce = random();
  const url = authorization(provider, state, verifier, nonce);
  await Flow.create({ _id: hashToken(key), provider, state: hashToken(state), verifier, nonce,
    expiresAt: Date.now() + lifetime });
  res.cookie(cookie, key, { ...opts, maxAge: lifetime }).json({ url });
});

router.get("/:provider/callback", async (req, res) => {
  const { provider } = req.params;
  const { state, code, error } = req.query;
  const back = reason => res.redirect(env.clientUrl + "/auth/login?social=" + reason);
  try {
    if (typeof state !== "string") return back("failed");
    const flow = await Flow.findOneAndDelete({ ...live(req), provider, state: hashToken(state) });
    if (!flow) return back("failed");
    res.clearCookie(cookie, opts);
    if (error === "access_denied") return back("cancelled");
    if (error || typeof code !== "string" || !code) return back("failed");
    const profile = await identity(provider, code, flow);
    const user = await User.findOne({ identities: { $elemMatch: { provider, subject: profile.subject } } });
    if (user) {
      if (!user.isActive || user.role !== "user") return back("unavailable");
      await setAuthCookie(res, user);

      // Send welcome email on first login or if it's been > 24 hours since last login
      const shouldSendWelcome = !user.lastLoginAt ||
        (Date.now() - new Date(user.lastLoginAt).getTime()) > 24 * 60 * 60 * 1000;
      if (shouldSendWelcome) {
        sendWelcomeEmail(user.email, user.name).catch(() => {});
      }

      return res.redirect(env.clientUrl + "/studentdashboard");
    }
    const key = random();
    await Flow.create({ _id: hashToken(key), provider, profile, expiresAt: Date.now() + lifetime });
    res.cookie(cookie, key, { ...opts, maxAge: lifetime });
    res.redirect(env.clientUrl + "/auth/complete");
  } catch {
    back("failed");
  }
});

router.get("/profile", async (req, res) => {
  const flow = await Flow.findOne({ ...live(req), profile: { $exists: true } });
  if (!flow) return failure(res);
  const { name, email } = flow.profile;
  res.json({ name, email, provider: flow.provider });
});

router.post("/email", otpRateLimit, async (req, res) => {
  const parsed = sendOtpSchema.safeParse(req.body);
  if (!parsed.success) return failure(res, "Enter a valid email.");
  const { email } = parsed.data;
  const flow = await Flow.findOne({ ...live(req), profile: { $exists: true } });
  if (!flow) {
    console.warn("[social/email] flow not found", {
      hasCookie: Boolean(req.cookies[cookie]),
      smtpReady: Boolean(env.smtp.host && env.smtp.user && env.smtp.pass),
    });
    return failure(res, "Social sign-in session expired. Please start over from Google.");
  }
  const user = await User.findOne({ email });
  const code = String(randomInt(100000, 1000000));
  const smtpReady = Boolean(env.smtp.host && env.smtp.user && env.smtp.pass);
  if (!smtpReady && env.isProd) throw Error();
  await Flow.updateOne(live(req), { $set: {
    email, target: user?._id ?? null, attempts: 0, digest: digest(flow.id, code),
  } });
  const action = user ? "link a new " + flow.provider + " login to your existing account" : "create your student account";
  const sent = await sendMail({ to: email, subject: "AYM Yoga School sign-in confirmation",
    text: "Use " + code + " to " + action + ". Never share this code. Ignore this if you did not initiate sign-in." });
  // Dev fallback: without SMTP the code is only logged — expose it so the
  // flow can be tested locally. Never exposed in production.
  res.json({ link: !!user, ...(!smtpReady && !env.isProd ? { devCode: code } : {}), sent });
});

router.post("/finish", async (req, res) => {
  const { code, link } = req.body;
  if (typeof code !== "string" || !/^\d{6}$/.test(code)) return failure(res, "Enter six digits.");
  const filter = live(req);
  const flow = await Flow.findOneAndUpdate({ ...filter, attempts: { $lt: 5 }, digest: { $exists: true } },
    { $inc: { attempts: 1 } });
  if (!flow || flow.digest !== digest(flow.id, code)) return failure(res, "Invalid or expired code. Request another if needed.");
  if (!!flow.target !== link) return failure(res);
  const details = profileSchema.safeParse(req.body);
  if (!link && !details.success) return failure(res, details.error.issues[0].message);
  if (!await Flow.findOneAndDelete({ ...filter, digest: flow.digest })) return failure(res);
  const { provider, profile, email } = flow;
  const account = { provider, subject: profile.subject, emailVerified: profile.emailVerified };
  let user;
  if (link) {
    user = await User.findOneAndUpdate({
      _id: flow.target, email, role: "user", isActive: true, "identities.provider": { $ne: provider },
    }, { $push: { identities: account }, $set: { isEmailVerified: true } }, { returnDocument: "after" });
    if (!user) return failure(res, "This account cannot be linked. Use your existing login.");
  } else {
    const phone = normalizePhone(details.data.phone);
    const { password, confirmPassword, ...profileData } = details.data;
    user = await User.create({ ...profileData, phone, country: details.data.country || countryForPhone(phone),
      postalCode: details.data.postalCode || undefined,
      dob: details.data.dob || undefined, ...(password ? { password } : {}), email,
      avatar: profile.avatar?.startsWith("https://") ? profile.avatar : "",
      role: "user", isEmailVerified: true, identities: [account] });
    // Send welcome email for new social signup
    sendWelcomeEmail(user.email, user.name).catch(() => {});
  }
  await setAuthCookie(res, user);
  res.clearCookie(cookie, opts).json({ success: true });
});

router.use((err, req, res, next) => {
  if (res.headersSent) return next(err);
  console.error(`[social ${req.method} ${req.originalUrl}]`, err);
  res.status(err.statusCode || 400).json({ message: err.code === 11000
    ? "Account already registered. Sign in again." : "Social sign-in unavailable. Please try again later." });
});
export default router;
