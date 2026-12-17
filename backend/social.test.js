import test from "node:test";
import assert from "node:assert/strict";
import mongoose from "mongoose";
import { randomUUID } from "node:crypto";

test("student identities, cookies and OAuth boundaries", async t => {
  process.env.JWT_SECRET = randomUUID();
  process.env.CLIENT_URL = "http://localhost:3000";
  const { default: app } = await import("./src/app.js");
  const { default: User } = await import("./src/models/User.model.js");
  const { configuration } = await import("./src/services/social.service.js");
  await mongoose.connect("mongodb://127.0.0.1:27961/social_" + randomUUID() + "?replicaSet=cms",
    { serverSelectionTimeoutMS: 3000 });
  const server = app.listen(0, "127.0.0.1");
  t.after(async () => {
    server.close();
    await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
  });
  await User.init();
  const base = { name: "Test Student", phone: "9876543210" };
  const email = "student@example.org";
  const password = randomUUID();
  const student = await User.create({ ...base, email, password });
  const identities = ["google", "facebook"].map(provider => ({ provider, subject: randomUUID() }));
  await User.updateOne({ _id: student.id }, { $push: { identities: { $each: identities } } });
  const linked = await User.findById(student.id).select("+password +identities");
  assert.equal(linked.password, student.password);
  assert.equal(linked.identities.length, 2);
  await assert.rejects(User.create({ ...base, email: "other@example.org", identities }), { code: 11000 });
  const social = await User.create({ ...base, email: "social@example.org",
    identities: [{ provider: "google", subject: randomUUID() }] });
  assert.equal(social.password, undefined);
  assert.equal(social.role, "user");
  assert.equal(await social.comparePassword(password), false);
  await assert.rejects(User.create({ email: "missing@example.org", name: base.name, identities }), /Phone/);
  const request = (path, body, cookie = "", origin = process.env.CLIENT_URL) =>
    fetch("http://127.0.0.1:" + server.address().port + "/api/v1/auth/" + path, {
      method: body ? "POST" : "GET", redirect: "manual",
      headers: { cookie, origin, "content-type": "application/json" },
      body: body && JSON.stringify(body),
    });
  const cookies = res => res.headers.getSetCookie().map(c => c.split(";")[0]).join("; ");
  const session = await request("login", { email, password });
  assert.equal(session.status, 200);
  assert.match(session.headers.get("set-cookie"), /HttpOnly/);
  assert.equal((await request("me", null, cookies(session))).status, 200);
  const renewed = await request("refresh", {}, cookies(session));
  assert.equal(renewed.status, 200);
  assert.equal((await request("refresh", {}, cookies(session))).status, 401);
  assert.equal((await request("logout", {}, cookies(renewed))).status, 200);
  assert.equal((await request("refresh", {}, cookies(renewed))).status, 401);
  assert.equal((await request("me", null, cookies(renewed))).status, 401);
  await User.updateOne({ _id: student.id }, { isActive: false });
  assert.equal((await request("login", { email, password })).status, 403);
  assert.equal((await request("me", null, cookies(session))).status, 403);
  for (const provider of ["google", "facebook"]) {
    // Configuration limited to URL generation. No exchange or provider tokens.
    const prefix = provider === "google" ? "GOOGLE_CLIENT" : "FACEBOOK_APP";
    process.env[prefix + "_ID"] = randomUUID();
    process.env[prefix + "_SECRET"] = randomUUID();
    process.env[provider.toUpperCase() + "_CALLBACK_URL"] = "https://example.org/";
    assert.throws(() => configuration(provider));
    assert.equal((await request("social/" + provider + "/start", {}, "", "https://example.org")).status, 403);
    const response = await request("social/" + provider + "/callback?error=access_denied");
    assert.match(response.headers.get("location"), /social=failed/);
    const callback = "social/" + provider + "/callback";
    process.env[provider.toUpperCase() + "_CALLBACK_URL"] = process.env.CLIENT_URL + "/api/v1/auth/" + callback;
    const start = await request("social/" + provider + "/start", {});
    const url = new URL((await start.json()).url);
    const params = url.searchParams;
    assert.equal(params.get("scope"), provider === "google" ? "openid email profile" : "public_profile,email");
    if (provider === "google") {
      assert.ok(params.get("nonce"));
      assert.equal(params.get("code_challenge_method"), "S256");
    }
    const path = callback + "?error=access_denied&state=" + params.get("state");
    const cancel = async cookie => (await request(path, null, cookie)).headers.get("location");
    assert.match(await cancel(""), /social=failed/);
    assert.match(await cancel(cookies(start)), /social=cancelled/);
    assert.match(await cancel(cookies(start)), /social=failed/);
    const expired = await request("social/" + provider + "/start", {});
    const expiredState = new URL((await expired.json()).url).searchParams.get("state");
    await mongoose.model("SocialFlow").updateMany({}, { expiresAt: new Date(0) });
    const rejected = await request(callback + "?error=access_denied&state=" + expiredState, null, cookies(expired));
    assert.match(rejected.headers.get("location"), /social=failed/);
  }
  assert.equal((await request("social/profile")).status, 400);
});
