import { Router } from "express";
import validate from "../middlewares/validate.middleware.js";
import authMiddleware from "../middlewares/auth.middleware.js";
import {
  paymentOrderSchema,
  razorpayVerifySchema,
  stripeConfirmSchema,
} from "../validators/payment.validator.js";
import * as paymentController from "../controllers/payment/payment.controller.js";

const router = Router();

router.use(authMiddleware);

router.post("/razorpay/order", validate(paymentOrderSchema), paymentController.createRazorpayOrder);
router.post("/razorpay/verify", validate(razorpayVerifySchema), paymentController.verifyRazorpayPayment);
router.post("/stripe/intent", validate(paymentOrderSchema), paymentController.createStripeIntent);
router.post("/stripe/confirm", validate(stripeConfirmSchema), paymentController.confirmStripePayment);
router.get("/history", paymentController.myPayments);

export default router;
