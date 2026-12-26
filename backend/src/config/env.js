const env = {
  port: process.env.PORT || 5001,
  nodeEnv: process.env.NODE_ENV || "development",
  isProd: process.env.NODE_ENV === "production",
  mongoUri: process.env.MONGODB_URI,
  clientUrl: (process.env.CLIENT_URL || "http://localhost:3000").replace(/\/$/, ""),

  jwt: {
    secret: process.env.JWT_SECRET,
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  },

  cookie: {
    name: process.env.COOKIE_NAME || "aym_token",
  },

  smtp: {
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT) || 587,
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
    from: process.env.EMAIL_FROM || "AYM Yoga School <noreply@aymyogaschool.com>",
  },

  resend: {
    apiKey: process.env.RESEND_API_KEY,
  },

  aws: {
    region: process.env.AWS_REGION || "ap-south-1",
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
    videosBucket: process.env.AWS_S3_VIDEOS_BUCKET,
    booksBucket: process.env.AWS_S3_BOOKS_BUCKET || process.env.AWS_S3_VIDEOS_BUCKET,
    signedUrlExpiry: Number(process.env.SIGNED_URL_EXPIRY_SECONDS) || 2 * 60 * 60, // 2h
  },

  payments: {
    razorpayKeyId: process.env.RAZORPAY_KEY_ID,
    razorpayKeySecret: process.env.RAZORPAY_KEY_SECRET,
    stripeSecretKey: process.env.STRIPE_SECRET_KEY,
    stripeWebhookSecret: process.env.STRIPE_WEBHOOK_SECRET,
    stripePublicKey: process.env.STRIPE_PUBLIC_KEY,
  },
};

export default env;
