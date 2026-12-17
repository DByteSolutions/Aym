# AYM Yoga School social login

## Public callback addresses

Express handles these GET requests through the existing Next.js rewrite in frontend/next.config.ts. Register each URI exactly, without a trailing slash. Use separate development and production clients where possible.

| Server variable | Production | Development |
|---|---|---|
| GOOGLE_CALLBACK_URL | https://aym-green.vercel.app/api/v1/auth/social/google/callback | http://localhost:3000/api/v1/auth/social/google/callback |
| FACEBOOK_CALLBACK_URL | https://aym-green.vercel.app/api/v1/auth/social/facebook/callback | http://localhost:3000/api/v1/auth/social/facebook/callback |

## Google Cloud

1. In [Google Cloud](https://console.cloud.google.com/projectcreate), create and select AYM Yoga School. Open Google Auth Platform and choose Get started.
2. In Branding enter AYM Yoga School, a monitored support address available in the selector, and developer contact email. Set homepage https://aym-green.vercel.app, privacy https://aym-green.vercel.app/privacy-policy and terms https://aym-green.vercel.app/terms-of-service. Verify the domain if prompted. Use a domain you control if the shared hosting domain cannot be verified. Any origin change requires updating CLIENT_URL, both callbacks and provider registrations together.
3. Choose External in Audience. In Testing add authorized Google accounts under Test users where required. In Data Access select only openid, email and profile (userinfo.email and userinfo.profile).
4. Under Clients choose Create client → Web application. Name it AYM Yoga School Web. Leave JavaScript origins empty for this backend code flow. If required by a separate browser integration the origins are https://aym-green.vercel.app and http://localhost:3000. Enter the applicable Google URIs from the table under Authorized redirect URIs.
5. Create and securely save the client ID and secret as GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET. Test before choosing Publish app under Audience. Complete any required brand, domain and consent checks in Verification Center. Check [Google's OpenID Connect guide](https://developers.google.com/identity/openid-connect/openid-connect) and [consent configuration](https://developers.google.com/workspace/guides/configure-oauth-consent).

## Meta

1. In [Meta for Developers](https://developers.facebook.com/apps/) register a developer account, choose Create App, select authentication with Facebook Login and enter AYM Yoga School, a monitored contact email and the applicable business portfolio.
2. In App Settings → Basic copy App ID and reveal App Secret privately for FACEBOOK_APP_ID and FACEBOOK_APP_SECRET. Set App Domains to aym-green.vercel.app. Add Website with site URL https://aym-green.vercel.app/. Supply category, icon, contact information, privacy and terms links as above.
3. Under User Data Deletion choose instructions URL and enter https://aym-green.vercel.app/privacy-policy#social-data. Confirm the instructions are publicly accessible after release and support@aymyogaschool.com is monitored. Verify ownership before fulfilling deletion requests and document retention obligations.
4. Under Facebook Login settings in the use case enable Client OAuth Login and Web OAuth Login, strict matching and HTTPS for production. Save the Facebook URI from the table in Valid OAuth Redirect URIs and use the redirect validator. Use the localhost URI for development if accepted. If Meta enforces HTTPS locally, run Next with npm run dev -- --experimental-https, trust its local certificate and change CLIENT_URL to https://localhost:3000 and both registered and configured callbacks to the corresponding https://localhost:3000 paths.
5. Request public_profile and email only. Add testers under App Roles and have them accept invitations. Check [Meta's Graph API introduction](https://developers.facebook.com/docs/graph-api/get-started/) and [manual login flow](https://developers.facebook.com/docs/facebook-login/guides/advanced/manual-flow/). Confirm Graph API v23.0 availability for this app.
6. Complete the dashboard's required access levels, business verification, data handling questionnaire and App Review where requested. Supply reviewer access, steps and a recording including declined email and deletion instructions. Publish or switch to Live only after required approvals. Test a non-role account before advertising availability.

## Environment and rollout after approval

* Render → existing backend service → Environment. Use Node 22 or newer, backend root, npm ci and npm start. Set NODE_ENV=production and CLIENT_URL=https://aym-green.vercel.app. Set the four private provider values above and two production callback variables. Keep existing MONGODB_URI for AYM-Yoga, JWT_SECRET, JWT_EXPIRES_IN, JWT_REFRESH_EXPIRES_IN and COOKIE_NAME. Verify SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS and EMAIL_FROM deliver mail. Social codes require SMTP even locally. Redact query strings, cookies and authorization headers in infrastructure logs.
* Vercel → project → Settings → Environment Variables. Set NEXT_PUBLIC_API_URL=/api/v1 and API_INTERNAL_URL to the existing Render service HTTPS origin followed by /api/v1, without a trailing slash. Copy the origin from Render. No production Render hostname appears in the checkout. Keep provider secrets exclusively on Render. Rebuild Vercel after changing the rewrite destination.
* Local backend/.env uses PORT=5001, NODE_ENV=development, CLIENT_URL=http://localhost:3000, development provider keys and callbacks, working SMTP and a separate development database. Set frontend/.env.local to NEXT_PUBLIC_API_URL=/api/v1 and API_INTERNAL_URL=http://localhost:5001/api/v1. Run npm ci and npm run dev in each directory. Use localhost consistently.
* Verify the unique partial index on users for identities.provider and identities.subject, filtered by identities.subject existing. Retain unique email. Check TTL indexes on socialflows.expiresAt and revokedaccesses.expiresAt. Mongoose declares these indexes. Ensure creation privileges and verify before opening traffic. No user backfill is required.
* Verify forwarded Origin, multiple Set-Cookie headers, redirect locations and no caching on the real proxy. Check req.ip distribution behind Render and Vercel. The existing rate limiter is process-local and proxy IPs may share limits. Configure trusted ingress and shared throttling for scaled deployments.

## Implementation and validation

Under /api/v1/auth/social, POST /google/start or /facebook/start creates a ten-minute browser-bound transaction. The matching GET callback consumes it. Google uses S256 PKCE, nonce and the official ID token verifier. Facebook uses confidential code exchange, debug_token and matching /me identity. Provider tokens are discarded.

Returning identities receive the existing session and /studentdashboard. For new identities /auth/complete uses GET /profile, POST /email and POST /finish. A separate mailbox code is required even for Google. Matching students explicitly confirm linking. A new student supplies name, phone and optional DOB before creation. One identity per provider is allowed per student. Disabled and nonstudent accounts cannot sign in socially. Logout clears cookies, revokes the matching refresh hash and records the presented access token hash until expiry.

Backend changes cover package.json, package-lock.json, Dockerfile, .env.example, social.test.js and src/{models/User.model.js,models/RevokedAccess.model.js,routes/auth.routes.js,routes/social.routes.js,services/auth.service.js,services/social.service.js,controllers/auth/auth.controller.js,middlewares/auth.middleware.js,utils/generateToken.js}. Frontend changes cover .gitignore, .env.example, app/auth/{login/page.tsx,signup/page.tsx,SocialButtons.tsx,complete/page.tsx} and app/(public)/privacy-policy/page.tsx.

Before public release test both providers with real accounts on mobile and desktop. Cover new registration, omitted Facebook email, invalid and expired OTP, optional DOB, cancellation, consent refusal, returning login, duplicate submissions, disabled users, linking both providers to an existing password student and unchanged purchases, enrollments, certificates and progress. Verify logout, expiry, dashboard access, password signup, CAPTCHA, OTP, reset, instructor and admin regression. Do not use production student data for tests.
