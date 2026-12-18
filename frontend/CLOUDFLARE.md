# AYM frontend on Cloudflare Workers Free

## Release status

Local verification completed on 18 December 2026. The frontend builds and runs in Wrangler with the existing Render API. No Git push, deployment, DNS change, paid resource, Vercel edit, Render edit or production database write was made. Keep production traffic on the existing deployment until the origin, upload and capacity decisions below are resolved. A local pass cannot certify production CPU usage.

## Why the original deployment failed

1. The repository root contains two applications. Static discovery there had neither a frontend build nor an assets directory to serve. The frontend uses Next.js App Router 16.4.6, React and React DOM 19.2.8, TypeScript, Tailwind and npm lockfile v3. The root layout reads request headers and cookies for regional pricing. Server layouts load published CMS data and metadata. There are dynamic course, blog, student and admin routes and a POST handler at /api/chat. Static export would lose request-time behavior.
2. The executable opennextjs-cloudflare belongs to @opennextjs/cloudflare. Neither that package nor Wrangler was installed. With no local binary, npx resolved the unscoped package which provides no runnable binary. Use the committed lockfile and npm scripts. The newest adapter checked, 1.21.1, requires Next 16.5.2 or later on the 16 line. Pinned 1.21.0 accepts 16.4.6 and Wrangler 4.176.0. No forced peer resolution, unsupported-version flag or Next/React upgrade was used.
3. A separate local failure came from OpenNext generating a quoted require path containing the apostrophe in the parent folder name. The build script isolates paths containing apostrophes and checkouts containing dotenv files. This also prevents OpenNext from serializing .env.local into its Worker. It uses the installed dependencies, copies only required build inputs, returns .open-next and removes its temporary workspace. A clean checkout builds directly. Keep any future build inputs in sync with the list in scripts/build-cloudflare.mjs.

[Cloudflare Workers](https://developers.cloudflare.com/workers/) currently recommends [vinext for new Next projects](https://developers.cloudflare.com/workers/framework-guides/web-apps/nextjs/). This existing application retains Next and uses the [manual OpenNext integration](https://developers.cloudflare.com/workers/framework-guides/web-apps/opennext/) so its existing build and rendering model remain available.

## Changes under frontend

| Files | Purpose |
|---|---|
| package.json, package-lock.json | Exact adapter and CLI versions, four scripts, targeted transitive patches. Existing dev, build, start and lint scripts remain. |
| open-next.config.ts, wrangler.jsonc | Standard adapter, Worker aym, ASSETS, API binding, minification, Node compatibility, observability with automatic invocation logs disabled. No KV, R2, Images, queue or paid dependency. |
| scripts/build-cloudflare.mjs | Clean build, same-origin public API prefix, generated static cache rules. |
| cloudflare-worker.js | Entrypoint importing .open-next/worker.js. Streams /api/v1 to the fixed Render origin without Next buffering. Keeps methods, queries, cookies, authorization, Origin and multipart data. Preserves separate Set-Cookie headers and manual redirects. API responses are private and no-store. Transport failure returns generic JSON 502. The page path uses the Cloudflare country signal. |
| next.config.ts | Ordinary builds retain the existing rewrite and image behavior. Workers use the streaming proxy and original image URLs to avoid an [Images binding](https://opennext.js.org/cloudflare/howtos/image). Larger originals can increase bandwidth. |
| .gitignore, .dockerignore, eslint.config.mjs, .env.example | Keep generated state and local variables outside source control, Docker context and lint as applicable. |
| app/auth/login/page.tsx, app/auth/signup/signup.module.css, app/auth/forgot-password/forgot-password.module.css | Replace a 404 external hashed logo with the existing AYM logo. Drop two requests for a missing signup-yoga.jpg. Preserve the existing gradient. |

The prior HeroSpatial, SpatialGallery and public/twin changes were kept intact. They are still separate uncommitted changes. The committed header already references /twin/logo.png. Include the approved banner files when releasing this tested snapshot. No backend file changed.

The existing app/middleware.ts is inside app, and the standard build's middleware manifest is empty. Do not rely on it for authorization. Existing RoleGuard checks /auth/me in the browser. Render enforces session, role and CMS permissions on API calls. No server actions or additional active middleware were needed. Dynamic pages returned private/no-store headers. Preserve these headers and do not apply Cache Everything. The generated _headers file gives only fingerprinted /_next/static/* assets a one-year immutable policy. Public images retain normal revalidation. No new polling, shared session cache or JavaScript animation dependency was added. Guest session probes and Next route prefetch still count toward dynamic requests.

## Dashboard settings

In Workers & Pages → aym → Settings → Builds, use the [Workers Builds configuration](https://developers.cloudflare.com/workers/ci-cd/builds/configuration/). Keep automatic deployment inactive until approved. Check whether a GitHub push also triggers Vercel or Render before pushing. If either would change automatically, hold the push until a safe release path is approved.

| Setting | Value |
|---|---|
| Repository | DByteSolutions/Aym |
| Production branch | main |
| Root directory | frontend |
| Installation | npm ci with development dependencies included. Use the npm lockfile and automatic installation where no install field is shown. |
| Build command | npm run build:cloudflare |
| Deploy command | npm run deploy:cloudflare |
| [Build watch include](https://developers.cloudflare.com/workers/ci-cd/builds/build-watch-paths/) | frontend/* (Cloudflare's trailing wildcard matches nested paths) |
| Watch excludes | None |
| Nonproduction branch deployments | Leave off until approved. The local preview command runs a development server and is unsuitable for the dashboard Preview command. |
| Worker and assets | aym, cloudflare-worker.js importing .open-next/worker.js, .open-next/assets bound to ASSETS |
| Compatibility | 2026-12-18, nodejs_compat and global_fetch_strictly_public |
| Custom domain | None required for a workers.dev test. Choose a stable HTTPS origin before auth cutover. Do not repoint production DNS yet. |

### Environment checklist

| Variable | Where and when |
|---|---|
| NODE_VERSION | Set to 22.24.0 in Builds → Variables. Tested with npm 10.9.9. See [build image](https://developers.cloudflare.com/workers/ci-cd/builds/build-image/). |
| NEXT_PUBLIC_API_URL | Public build value /api/v1, enforced by the build script. If set in the dashboard use this same relative path. Never put the Render origin or a secret here. |
| AYM_CLOUDFLARE | Build-only 1 set by the script. Leave unset on normal Next and Vercel builds. |
| API_INTERNAL_URL | Worker runtime text set in wrangler.jsonc to https://aym-yoga-backend.onrender.com/api/v1 without a trailing slash. Both server metadata and the proxy use it. No dashboard duplicate or Cloudflare build secret needed. |
| GEMINI_API_KEY | Worker runtime Secret only, under Settings → Variables and Secrets. Required for live Gemini responses. Without it the app uses existing local replies. Never add the real value to source, logs, build variables or public variables. |
| GEMINI_MODEL | Optional Worker runtime text. Existing default gemini-3.6-flash. If a different model is required, put its non-secret identifier in wrangler.jsonc vars so configuration deployments retain it. |
| CLOUDFLARE_LOAD_DEV_VARS_FROM_DOT_ENV | Set to false by the local preview script. Use ignored .dev.vars for deliberately supplied local-only Worker secrets. |

Use Cloudflare's managed build authorization. No user API token belongs in source or public variables. All database, cookie signing, email, AWS, social provider and payment credentials remain exclusively on Render. The old Vercel frontend address occurs in SOCIAL_AUTH.md as setup examples, not runtime code. DEPLOYMENT.md's API domain is illustrative. Do not change existing Vercel settings.

## Required decisions before switching traffic

**Approval required for backend configuration.** Let ORIGIN mean the approved HTTPS frontend origin with no path or trailing slash. The workers.dev subdomain has not been confirmed. The backend compares one CLIENT_URL with the CMS write Origin and social start Origin, and requires the callback URLs to match it exactly. Do not forge Origin or configure wildcard credentials.

- A single-origin cutover requires Render CLIENT_URL equal to ORIGIN, GOOGLE_CALLBACK_URL equal to ORIGIN/api/v1/auth/social/google/callback and FACEBOOK_CALLBACK_URL equal to ORIGIN/api/v1/auth/social/facebook/callback. Add the same exact redirect URIs in Google and Meta. Update authorized domains and site URLs as required. Keep the existing Vercel registrations during validation. Set CMS_API_ORIGIN to the trusted HTTPS API origin without /api/v1 if required by the existing media configuration. Verify any S3 CORS rules against the chosen frontend origin.
- Switching that single CLIENT_URL can break Vercel CMS writes, login callbacks and return links. To preserve both sites concurrently, first approve a separate Render change supporting an explicit two-origin allowlist, binding OAuth state and callback selection to a validated origin. Alternatively retain a shared canonical hostname at cutover. Changing CORS alone is insufficient. Keep production cookies host-only, Secure, HttpOnly and SameSite=Lax, with the existing refresh path. A different browser hostname requires a fresh login.
- [Free limits](https://developers.cloudflare.com/workers/platform/limits/) include 100 MB per request including multipart overhead. The backend permits 5 GB videos and 200 MiB books. Large requests cannot traverse this Worker. Preserve the existing upload path until a separate approved Render change can issue short-lived signed S3 multipart uploads, validate ownership, type and size and finalize the object. Do not expose AWS credentials. Small image uploads were verified.
- The Free allowance is 100,000 Worker requests/day, 10 ms CPU per HTTP request and 128 MB memory. A cold backend wait is wall time, separate from Worker CPU. Local preview cannot certify edge CPU. Use an approved low-traffic canary and review Workers metrics, errors and CPU before DNS cutover. If dynamic pages exceed CPU limits, keep existing hosting and profile individual routes before further changes. Do not cache personalized HTML or upgrade automatically.
- The clean dry run measured 5067.83 KiB uncompressed and 1259.17 KiB gzip. Cloudflare currently documents 64 MiB uncompressed. Wrangler inspected 164 assets including control files, below 20,000. The largest was 4,397,795 bytes, below 25 MiB. The existing public/notes/lms_platform_plan.pdf is in public assets. Confirm it is intended to be publicly accessible before release. [Workers Builds Free](https://developers.cloudflare.com/workers/ci-cd/builds/limits-and-pricing/) allows 3,000 build minutes monthly and 20 minutes per build.

## Verification record

| Check | Observed result |
|---|---|
| npm ci, npm audit | Clean installation twice, zero vulnerabilities. Initial production-only audit also found zero. |
| npx tsc --noEmit | Passed. |
| npm run lint | Failed with 291 errors and 91 warnings in application code. New deployment code passed targeted ESLint. No rules disabled. |
| npm run build | Passed with the original standalone configuration. |
| npm run build:cloudflare and npm run check:cloudflare | Passed in the workspace and in a clean source copy without dotenv files. Verified generated Worker, static assets, empty bundled dotenv objects and local-only packaging. |
| npm run preview:cloudflare | Wrangler local runtime verified on loopback. Public health returned success through the proxy. Static chunk returned immutable caching. |
| Production Render reads | Health, site CMS, homepage and active courses returned HTTP 200. First health request took 22.85 seconds. Existing server metadata fetch times out after 3 seconds and can fall back on a cold start. |
| Browser | Chrome desktop 1440×900 and mobile emulation 390×844, logo, sunrise, gallery automatic and hover changes, navigation, course list, M.A. in Yoga direct refresh, contact, login, signup, password reset and guest redirect from admin CMS. No remaining first-party image 404s in the retest. Guest /auth/me returned 401. Browser test deliberately blocked writes including refresh with simulated 401. An embedded Google Maps component reported a network error under those restrictions. |
| Isolated tests | Both existing node --test cms.test.js social.test.js suites passed on temporary MongoDB. Local Worker against isolated Express verified login and both cookies, /me, rotation, logout, student dashboard, admin CMS, non-admin rejection, multipart image and wrong-origin rejection. A temporary adaptation of cms.browser.js used Wrangler and current canvas selectors instead of its old figure/transition checks. Admin modules, draft isolation, keyboard navigation, preview and publication passed. Only test data changed. |
| Unverified | No production credentials, provider exchanges, mail/OTP, payment or enrollment submissions, production writes, large uploads, live Gemini, physical device tests, Cloudflare account or edge rollout. Vercel's public health proxy returned HTTP 402 during a read-only check. Confirm a healthy fallback before cutover. |

All three original advisories were transitive tooling dependencies. Windows command injection in [cross-spawn](https://github.com/advisories/GHSA-ghv9-86vm-4v8m) was critical (7.0.6 → 7.1.2). [semver](https://github.com/advisories/GHSA-rfgr-cjwv-66j6) was moderate (6.3.1 → 6.3.2 and 7.8.5 → 7.8.6). [minimatch](https://github.com/advisories/GHSA-3924-r96c-gp9w) was low (11.0.9 → 11.0.18). OpenNext introduced a separate moderate [Terser source map advisory](https://github.com/advisories/GHSA-6jpm-p5cq-9q44) propagated up its dependency tree. The scoped override updates 5.46.0 to patched 5.51.3 under @node-minify/terser. No forced audit fix or breaking upgrade.

## Reproduction, approved release and rollback

From frontend with Node 22.24.0, run each check independently. The last command starts a local server, using Render by default. Do not submit test writes to production.

```sh
npm ci
npm audit
npx tsc --noEmit
npm run lint
npm run build
npm run build:cloudflare
npm run check:cloudflare
npm run preview:cloudflare -- --ip 127.0.0.1 --port 8790
```

After explicit Git and deployment approval only, from the repository root, verify main and review both sets of changes. The second staging group includes the existing approved banner so the deployed homepage matches the verified copy. Skip committing if unrelated files are staged. Do not push if a connected service would modify the existing Vercel or Render deployment without authorization.

```sh
git status --short --branch
git add -- frontend/.dockerignore frontend/.env.example frontend/.gitignore frontend/eslint.config.mjs frontend/next.config.ts frontend/package.json frontend/package-lock.json frontend/open-next.config.ts frontend/wrangler.jsonc frontend/cloudflare-worker.js frontend/scripts/build-cloudflare.mjs frontend/CLOUDFLARE.md
git add -- frontend/app/auth/login/page.tsx frontend/app/auth/signup/signup.module.css frontend/app/auth/forgot-password/forgot-password.module.css
git add -A -- frontend/app/components/home/HeroSpatial frontend/app/components/home/SpatialGallery frontend/public/twin
git diff --cached --stat
git diff --cached --name-only
git diff --cached -- . ':!frontend/package-lock.json' ':!frontend/public/twin'
git commit -m "Prepare AYM frontend for Cloudflare Workers and include approved homepage"
git push origin main
```

With Workers Builds enabled, the approved push runs the configured build and deployment. Do not also deploy manually. Verify the approved origin's /api/v1/health, homepage, assets, auth, CMS, prices and error metrics before routing traffic. Record the known-good version and prior DNS and backend settings first.

For [rollback](https://developers.cloudflare.com/workers/configuration/versions-and-deployments/rollbacks/), use Workers & Pages → aym → Deployments → previous healthy version → Rollback. On a first deployment there may be no prior Worker. Keep the previous verified origin available, restore prior routing if switched, and separately restore any approved Render and provider settings. Worker rollback cannot restore external settings. Pause automatic rebuilds while diagnosing and use an approved revert commit, never a forced push.
