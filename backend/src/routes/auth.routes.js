import { Router } from "express";
import validate from "../middlewares/validate.middleware.js";
import authMiddleware from "../middlewares/auth.middleware.js";
import { authRateLimit, otpRateLimit } from "../middlewares/rateLimiter.middleware.js";
import {
  sendOtpSchema,
  verifyOtpSchema,
  signupSchema,
  loginSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  updateProfileSchema,
  changePasswordSchema,
} from "../validators/auth.validator.js";
import * as authController from "../controllers/auth/auth.controller.js";
import * as passwordController from "../controllers/auth/password.controller.js";

import social from "./social.routes.js";

const router = Router();
router.use("/social", social);

router.post("/send-otp", otpRateLimit, validate(sendOtpSchema), authController.sendOtp);
router.post("/dev/test-email", authController.devTestEmail);
router.post("/verify-otp", otpRateLimit, validate(verifyOtpSchema), authController.verifyOtp);
router.post("/signup", authRateLimit, validate(signupSchema), authController.signup);
router.post("/login", authRateLimit, validate(loginSchema), authController.login);
router.get("/me", authMiddleware, authController.me);
router.put("/me", authMiddleware, validate(updateProfileSchema), authController.updateMe);
router.post("/change-password", authMiddleware, validate(changePasswordSchema), authController.changePassword);
router.post("/logout", authController.logout);
router.post("/refresh", authController.refresh);
router.post("/forgot-password", otpRateLimit, validate(forgotPasswordSchema), passwordController.forgotPassword);
router.post("/reset-password", otpRateLimit, validate(resetPasswordSchema), passwordController.resetPassword);

export default router;
