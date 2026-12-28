# Project notes

## Git commits
- Commit as the repo owner's git identity. Do NOT add "Generated with Devin" footers or Devin co-author lines to commit messages.

## Backend
- Email: set `RESEND_API_KEY` to send via Resend HTTPS API (required on Render free tier — it blocks SMTP ports 25/465/587). SMTP (`SMTP_*`) is the fallback when no API key is set.
- `backend/.env` is gitignored and excluded from Docker builds; production env vars are set in the Render dashboard.
