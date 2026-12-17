# Content inventory and rollout

The starting point is a Next App Router frontend and Express /api/v1 application using Mongoose, signed cookie sessions and admin role checks. Files use S3 with a development disk fallback. The working tree already contained an unfinished WebsiteContent editor, CmsDocument, CmsRevision, CmsAuditLog, MediaAsset, standalone banner, testimonial and FAQ models, and client schemas. WebsiteContent holds live hero and visibility data. Preserve it as a read-only fallback. Use the versioned document workflow for new edits.

| Route | Existing source and editable fields | Target and rendering |
|---|---|---|
| / | WebsiteContent hero, gallery cards, visibility | hero and homepage, SpatialGallery and ordered section list |
| / | ExploreCourses, FreeLessons, Rishikesh, FeaturedVideo, Instructors, Testimonials, Certifications JSX, lists, photos, links | homepage and testimonials, existing components |
| all public routes | Header menu and logo, Footer links, newsletter copy, contact details | navigation, footer, contact, SEO and route banners via public layout |
| /about-us | JSX, stats, faculty, reviews, FAQ | page:about-us and structured additions |
| /contact-us | studio constants, hours, form | contact and page:contact-us, preserve submitContact |
| /faq | topic groups and answers | page:faq and faqs |
| /privacy-policy, /terms-of-service | static sections, dates and TOC | page documents keyed by slug |
| /all-courses, /course/[id] | catalog copy, Course, instructor and category data | page copy and banners, retain catalog APIs |
| /free-courses, /free-courses/[id] | FreeCourses and lesson data | page copy and banners, preserve access rules |
| /blog, /blog/[slug] | listing and article API | listing presentation, retain Blog management |
| /wishlist, /checkout | user state and transaction UI | preserve application logic, no editable payment controls |
| /auth/login, signup, forgot-password, dashboards | auth forms and protected data | unchanged |
No existing refund route was found. Course pricing, access, ownership, payments and user records stay outside CMS snapshots.

## Implementation status

Local implementation and partial acceptance testing only. No production writes or deployment. The two reference sites returned sign-in pages. The existing local SpatialGallery and panel styles were used as the baseline. No claim of visual parity with the private references is made.

### Admin routes

Open /admin/cms/overview with an admin session. The old /admin/website-content route redirects to /admin/cms/hero. Each suffix below follows /admin/cms/.

| Suffix | Function |
|---|---|
| overview | Database totals, recent edits, publication activity, drafts, search and shortcuts |
| homepage | Ordered visibility list with links to hero, exploreCourses, freeLessons, rishikesh, featuredVideo, instructors, testimonials, certifications |
| navigation | Logo, favicon, links, one dropdown level, announcement and CTA |
| hero | Gallery images, titles, descriptions, links, active course references, focal coordinates and scene numbers 0–3. Initial position is zero-based. Duration 100–5000 ms, interval 1000–60000 ms and longer than duration |
| banners | Ordered items with image variants, route placement, visibility and optional date windows. Use ISO dates with timezone |
| pages, page:about-us | Page index and structured editor. Other keys use page: followed by the existing slug |
| testimonials, faqs | Ordered lists. Only enter approved reviews. No independent verification of the legacy reviews was possible |
| media | Multi-image upload, previews, search, filename, folder, alt text, usage and archive |
| contact, footer, settings | Shared details, footer content and visibility controls |
| seo | Global and route-level metadata. Detail pages share their route settings |
| history | Latest 100 audit events. Use History inside a document to compare and restore |

Drag a row by its summary to change its position. Save before publishing. The inline preview uses a same-origin iframe and the authenticated validation endpoint. Preview changes stay in browser memory. The public URL alone has no draft data. Width presets are 1200, 768 and 375 pixels. A page block supports headings, plain paragraphs with **bold** markers, newline lists, an image, link, FAQ and a YouTube privacy-enhanced or Vimeo player embed. Blocks follow the existing page. Existing structured page fragments keep their original React layout.

### Persistence and rollout

Use a transaction-capable MongoDB replica set or sharded cluster. Standalone MongoDB is insufficient. The active workflow uses CmsDocument with a unique key, monotonically increasing draftVersion and publishedVersion, CmsRevision snapshots indexed by key/version, CmsAuditLog, MediaAsset and optional User.cmsPermissions. The JSON-shaped Mongoose snapshot fields are validated against a strict per-key Zod schema built from the inventory in backend/src/services/content.json and publishing.js. No HTML or scripts are rendered from snapshot fields. History reads the newest 50 revisions. The active write path retains older snapshots. Ordered collections are published as one document per module. The earlier standalone FAQ, banner and testimonial models and old CMS controller are not used by this workflow. Existing records in those separate collections are not automatically imported.

1. Back up the target database and media store. Review legacy hero data, existing CMS keys, contact details, testimonials and media rights in staging. The source backup for this session was made in the isolated temporary directory before extraction. No production backup was made.
2. Install backend dependencies from the lockfile. Set CLIENT_URL to the exact admin origin and NEXT_PUBLIC_API_URL to the API base ending in /api/v1. Configure the existing S3 videos bucket, signing credentials and CMS_API_ORIGIN as the HTTPS API origin without the path or trailing slash. CMS images use the cms/ prefix. Local test uploads use backend/uploads/cms. Production image upload fails closed without S3 configuration.
3. After approval for the target environment, set CMS_TARGET_URI explicitly and run node seed-cms.js from backend. This inserts missing documents and initial published snapshots in one transaction. It reads existing WebsiteContent for hero and section visibility, skips existing documents and does not drop collections. Contact, SEO, banners and settings remain opt-in. In particular the original contact and footer addresses and phone numbers disagree. Confirm the correct details before publishing contact. Existing external and bundled images stay at their original URLs.
4. Verify the pages and compare with the approved design before deploying. If a change needs reverting, restore the old revision as a draft, preview and publish. Archiving a module removes its CMS override. Original fallback copy may still render. Use the homepage visibility switches to hide sections. No-store requests pick up publications on a fresh page load. Already open tabs may retain an earlier layout.

### API

All paths below follow /api/v1. Responses use a data property. Admin requests require the existing signed cookie and active admin role. Writes also check Origin against CLIENT_URL. A missing cmsPermissions array retains full access for existing admins. An explicit array restricts access. CMS_VIEW is required everywhere in CMS administration. Use CMS_CREATE for initial drafts, CMS_EDIT for later edits, CMS_PUBLISH for publication, CMS_DELETE for archive, CMS_HISTORY_VIEW for logs and revisions, CMS_RESTORE with history access for restoration, CMS_MEDIA_MANAGE for asset changes and CMS_SETTINGS_MANAGE in addition to the action for global settings. No permissions editor was added.

| Endpoint | Contract |
|---|---|
| GET /admin/cms/overview | Statistics, registered keys, document summary and permitted activity |
| GET /admin/cms/documents/:key | Draft, published snapshot, versions, template and active course choices |
| PUT /admin/cms/documents/:key | JSON with expected (current draftVersion, initially 0), data and optional summary |
| POST /admin/cms/documents/:key/preview | JSON with data. Returns validated preview without saving |
| POST /admin/cms/documents/:key/{publish,archive,restore} | JSON with expected and optional summary. Restore also requires version |
| GET /admin/cms/documents/:key/revisions | Snapshots and author |
| GET /admin/cms/audit-logs | Recent events |
| GET /admin/cms/media | Latest 500 active assets and usage |
| POST /admin/cms/media/upload-image | Multipart image, 10 MiB limit, JPEG, PNG, WebP or AVIF decoded and re-encoded to WebP |
| PATCH or DELETE /admin/cms/media/:id | Update filename, folder or alt, or soft archive an unreferenced image |
| GET /content/site, /content/homepage, /content/doc/:key | Published projection and homepage fallback |
| GET /content/media/:id | Public for published references, otherwise restricted to CMS admins. Signed S3 redirect or development file |

Invalid input returns 400, invalid session 401, insufficient permission or origin 403, unknown key 404 and stale version or referenced media 409. Encode document keys in requests. A write conflict requires reloading and reconciling changes.

### Verification and open work

- Node HTTP integration passed on a disposable local replica set named cms at port 27961. Run node --test cms.test.js in backend. The suite seeds twice, saves and publishes all registered keys, tests stale edits, invalid URLs and timings, draft isolation, restore, archive, permission denial, malformed uploads, private and published asset reads, reference protection and failed republication.
- Headless Chrome passed on a separate local test database. Run node cms.browser.js from backend with CMS_WEB_DIR pointing to a Next production build configured for http://127.0.0.1:27962/api/v1 and PLAYWRIGHT_PATH pointing to Playwright's index.mjs if not installed locally. The harness starts Next on 27963. It opens all 15 admin routes, tests a hero draft and separate anonymous visitor, checks the 1.8 s CSS transition, rotation after 3.35 s with a stationary pointer, keyboard movement, iframe preview and public publication. External requests were blocked, so photo loading and visual fidelity were not verified. This is smoke coverage for the other modules.
- Frontend tsc --noEmit passed. npm run build passed with Turbopack in an isolated copy with loopback configuration. The original sandbox build stalled and was stopped. A separate Webpack attempt rejected the existing :root selector in FreeCourses.module.css. Full npm run lint remains red with 275 errors and 92 warnings.
- Remaining scope includes a complete field-by-field inventory and migration of all detail pages and hardcoded data, polished field names in place of numbered copy fragments, full course/category/instructor presentation management, per-record publishing and archival, arbitrary informational slugs, richer text controls, verified testimonials, complete shared contact coverage, structured SEO data, asset import, video/document uploads, focal metadata in the library, pagination, retention policy, production S3 and restart tests, visual and mobile swipe testing, broad security review and all commerce, user, enrollment and dashboard regressions. Preview does not change server metadata. The site endpoint currently loads all published documents. Validate performance and improve route scoping before production.

### Workspace file inventory

This includes existing work present at the start. It is a working tree inventory, not a claim that every change originated in this session.

```
CMS.md
backend/cms.browser.js
backend/cms.test.js
backend/package-lock.json
backend/package.json
backend/seed-cms.js
backend/src/app.js
backend/src/controllers/admin/admin.controller.js
backend/src/controllers/admin/cms.controller.js
backend/src/controllers/admin/websiteContent.controller.js
backend/src/models/CmsAuditLog.model.js
backend/src/models/CmsDocument.model.js
backend/src/models/CmsRevision.model.js
backend/src/models/Faq.model.js
backend/src/models/MediaAsset.model.js
backend/src/models/Testimonial.model.js
backend/src/models/User.model.js
backend/src/models/WebsiteBanner.model.js
backend/src/models/WebsiteContent.model.js
backend/src/routes/admin.routes.js
backend/src/routes/cms.routes.js
backend/src/routes/index.js
backend/src/routes/publicContent.routes.js
backend/src/services/cms.service.js
backend/src/services/content.json
backend/src/services/localStorage.service.js
backend/src/services/publishing.js
backend/src/services/upload.service.js
backend/src/services/websiteContent.service.js
frontend/AGENTS.md
frontend/app/(dashboard)/admin/cms/[module]/page.tsx
frontend/app/(dashboard)/admin/cms/editor.module.css
frontend/app/(dashboard)/admin/cms/modules.ts
frontend/app/(dashboard)/admin/layout.module.css
frontend/app/(dashboard)/admin/layout.tsx
frontend/app/(dashboard)/admin/website-content/page.tsx
frontend/app/(public)/about-us/layout.tsx
frontend/app/(public)/about-us/page.tsx
frontend/app/(public)/all-courses/layout.tsx
frontend/app/(public)/all-courses/page.tsx
frontend/app/(public)/blog/layout.tsx
frontend/app/(public)/blog/page.tsx
frontend/app/(public)/contact-us/layout.tsx
frontend/app/(public)/contact-us/page.tsx
frontend/app/(public)/course/layout.tsx
frontend/app/(public)/faq/layout.tsx
frontend/app/(public)/faq/page.tsx
frontend/app/(public)/free-courses/page.tsx
frontend/app/(public)/layout.tsx
frontend/app/(public)/page.tsx
frontend/app/(public)/privacy-policy/layout.tsx
frontend/app/(public)/privacy-policy/page.tsx
frontend/app/(public)/terms-of-service/layout.tsx
frontend/app/(public)/terms-of-service/page.tsx
frontend/app/components/free-courses/FreeCourses.tsx
frontend/app/components/home/Certifications/Certifications.tsx
frontend/app/components/home/ExploreCourses/ExploreCourses.tsx
frontend/app/components/home/FeaturedVideo/FeaturedVideo.tsx
frontend/app/components/home/FreeLessons/FreeLessons.tsx
frontend/app/components/home/HeroSpatial/HeroSpatial.tsx
frontend/app/components/home/Instructors/Instructors.tsx
frontend/app/components/home/Rishikesh/Rishikesh.tsx
frontend/app/components/home/SpatialGallery/SpatialGallery.module.css
frontend/app/components/home/SpatialGallery/SpatialGallery.tsx
frontend/app/components/home/Testimonials/Testimonials.tsx
frontend/app/components/layout/Footer.tsx
frontend/app/components/layout/Header.tsx
frontend/app/lib/cms.ts
frontend/app/lib/cmsSchemas.ts
frontend/app/lib/metadata.ts
frontend/app/lib/site.tsx
frontend/app/lib/websiteContent.ts
```
