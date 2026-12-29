import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import helmet from "helmet";
import hpp from "hpp";

import routes from "./routes/index.js";
import stripeWebhookRoutes from "./routes/stripeWebhook.routes.js";
import notFoundMiddleware from "./middlewares/notFound.middleware.js";
import errorMiddleware from "./middlewares/error.middleware.js";
import activityLogMiddleware from "./middlewares/activityLog.middleware.js";


const app = express();

/**

* ==========================================================
* SECURITY MIDDLEWARE
* ==========================================================
  */

app.use(helmet());

app.use(hpp());

/**

* ==========================================================
* CORS
* ==========================================================
  */

app.use(
cors({
origin: process.env.CLIENT_URL,
credentials: true,
})
);

app.use(cookieParser());


// Stripe webhook needs the raw body for signature verification — mount before JSON parser
app.use("/api/v1/payment/webhooks/stripe", express.raw({ type: "application/json" }), stripeWebhookRoutes);

/**

* ==========================================================
* BODY PARSERS
* ==========================================================
  */

app.use("/api/v1/admin/cms",express.json({limit:"512kb"}));
app.use(express.json({ limit: "10kb" }));

app.use(
express.urlencoded({
extended: true,
limit: "10kb",
})
);

/**

* ==========================================================
* COOKIE PARSER
* ==========================================================
  */

app.use(cookieParser());

/**

* ==========================================================
* API ROUTES
* ==========================================================
  */

app.use("/api/v1", activityLogMiddleware, routes);

/**

* ==========================================================
* 404 HANDLER
* ==========================================================
  */

app.use(notFoundMiddleware);

app.use(errorMiddleware);

export default app;
