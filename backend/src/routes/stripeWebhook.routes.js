import { Router } from "express";
import Stripe from "stripe";
import env from "../config/env.js";
import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";
import ApiResponse from "../utils/ApiResponse.js";
import * as paymentService from "../services/payment.service.js";

const router = Router();

// NOTE: this route must receive the RAW body — it is mounted in app.js
// before express.json() so Stripe signature verification works.
router.post(
  "/",
  asyncHandler(async (req, res) => {
    if (!env.payments.stripeSecretKey || !env.payments.stripeWebhookSecret) {
      throw new ApiError(503, "Stripe webhooks are not configured");
    }

    const stripe = new Stripe(env.payments.stripeSecretKey);
    const event = stripe.webhooks.constructEvent(
      req.body, // Buffer — raw body
      req.headers["stripe-signature"],
      env.payments.stripeWebhookSecret
    );

    const result = await paymentService.handleStripeEvent(event);
    ApiResponse.success(res, { data: result });
  })
);

export default router;
