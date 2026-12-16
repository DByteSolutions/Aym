# AYM Yoga School LMS — Deployment Guide

## Architecture

- **Frontend**: Next.js (App Router) — `aymlms_frontend/`
- **Backend**: Node.js + Express + MongoDB — `aym_lms_backend/`
- **Storage**: AWS S3 (videos, books, images) with signed URLs
- **Payments**: Razorpay (INR/UPI) + Stripe (cards, international)
- **Email**: SMTP via nodemailer (OTP, enrollment, reminders)

## Environment variables

Backend `.env` — see `aym_lms_backend/.env.example`:
`MONGODB_URI`, `CLIENT_URL`, `JWT_SECRET`, `SMTP_*`, `AWS_*`, `RAZORPAY_*`, `STRIPE_*`

Frontend `.env.local` — see `aymlms_frontend/.env.example`:
`NEXT_PUBLIC_API_URL` (must be the **public** API URL in production)

## Docker

```bash
# Backend
docker build -t aym-api ./aym_lms_backend

# Frontend (NEXT_PUBLIC_API_URL is baked in at build time)
docker build -t aym-web --build-arg NEXT_PUBLIC_API_URL=https://api.aymyogaschool.com/api/v1 ./aymlms_frontend
```

## Recommended production setup (per plan PDF)

1. **MongoDB Atlas** — managed cluster; set `MONGODB_URI`.
2. **Backend** — EC2 / Elastic Beanstalk / any Node host. Run with PM2:
   `pm2 start src/server.js --name aym-api` behind Nginx with SSL.
3. **Frontend** — S3 + CloudFront (static export isn't used; deploy the
   standalone Docker image or `npm run build && npm start` behind Nginx/ALB).
4. **DNS** — `aymyogaschool.com` → frontend, `api.aymyogaschool.com` → backend.
   Set `CLIENT_URL` and CORS accordingly.
5. **Stripe webhook** — point `https://api.aymyogaschool.com/api/v1/webhooks/stripe`
   (mounted at `/api/v1/payment/webhooks/stripe`) and set `STRIPE_WEBHOOK_SECRET`.
6. **AWS S3** — create buckets for videos/books, set CORS for browser uploads,
   optionally front with CloudFront.

## Health check

`GET /api/v1/health` → `{ "success": true, "message": "AYM Yoga School LMS API is running" }`
