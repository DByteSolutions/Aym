import mongoose from "mongoose";
import { randomUUID } from "node:crypto";
import { spawn } from "node:child_process";
import { setTimeout as wait } from "node:timers/promises";
import assert from "node:assert/strict";
const { chromium } = await import(process.env.PLAYWRIGHT_PATH || "playwright");
process.env.JWT_SECRET = randomUUID();
process.env.CLIENT_URL = "http://127.0.0.1:27963";
process.env.COOKIE_NAME = "cms_test";
const { default: app } = await import("./src/app.js");
const { seed } = await import("./src/services/publishing.js");
const { default: User } = await import("./src/models/User.model.js");
const { signToken } = await import("./src/utils/generateToken.js");
await mongoose.connect(
  "mongodb://127.0.0.1:27961/browser_" + Date.now() + "?replicaSet=cms",
);
const server = app.listen(27962, "127.0.0.1");
const web = spawn(
  process.execPath,
  [
    "node_modules/next/dist/bin/next",
    "start",
    "-H",
    "127.0.0.1",
    "-p",
    "27963",
  ],
  {
    cwd: process.env.CMS_WEB_DIR,
    stdio: "inherit",
    env: {
      ...process.env,
      NEXT_PUBLIC_API_URL: "http://127.0.0.1:27962/api/v1",
    },
  },
);
let browser;
try {
  await seed();
  const account = await User.create({
    name: "CMS test",
    email: "cms@example.invalid",
    role: "admin",
    phone: "100",
    password: randomUUID(),
  });
  browser = await chromium.launch({ channel: "chrome" });
  const url = process.env.CLIENT_URL;
  const admin = await browser.newPage();
  const visitor = await browser.newPage();
  for (const p of [admin, visitor]) {
    p.setDefaultTimeout(15000);
    p.on("pageerror", (e) => console.error(e.message.slice(0, 200)));
    await p.route("**/*", (r) =>
      r.request().url().startsWith("http://127.0.0.1:")
        ? r.continue()
        : r.abort(),
    );
  }
  await admin
    .context()
    .addCookies([
      { name: "cms_test", value: signToken({ id: account.id }), url },
    ]);
  admin.on("dialog", (d) => d.accept());
  await admin.goto(url + "/admin/cms/hero");
  for (const key of [
    "overview",
    "homepage",
    "navigation",
    "banners",
    "pages",
    "page:about-us",
    "testimonials",
    "faqs",
    "media",
    "contact",
    "footer",
    "seo",
    "history",
    "settings",
  ]) {
    await admin.goto(url + "/admin/cms/" + key);
    await admin.locator("main h1").last().waitFor();
    if (!["overview", "history", "pages", "media"].includes(key))
      await admin.getByText("Save draft", { exact: true }).waitFor();
  }
  await admin.goto(url + "/admin/cms/hero");
  const heading = admin
    .locator("label")
    .filter({ hasText: /headline/i })
    .locator("textarea");
  await heading.fill("Browser verification");
  await admin.getByText("Save draft", { exact: true }).click();
  await admin
    .getByText(/Saved · revision 2/)
    .first()
    .waitFor();
  await visitor.goto(url);
  await visitor.getByText("Your journey, your practice.").first().waitFor();
  const center = visitor.locator('figure[role="button"]').first();
  const first = await center.getAttribute("aria-label");
  await visitor.mouse.move(900, 380);
  assert.equal(
    await center.evaluate(
      (el) => getComputedStyle(el).transitionDuration.split(",")[0],
    ),
    "1.8s",
  );
  await wait(3350);
  assert.notEqual(await center.getAttribute("aria-label"), first);
  await visitor.locator('[aria-roledescription="carousel"]').focus();
  const prior = await center.getAttribute("aria-label");
  await visitor.keyboard.press("ArrowRight");
  assert.notEqual(await center.getAttribute("aria-label"), prior);
  await admin.getByText("Preview", { exact: true }).click();
  await admin
    .frameLocator("iframe")
    .getByText("Browser verification", { exact: true })
    .first()
    .waitFor();
  await admin.getByText("Publish", { exact: true }).click();
  await admin
    .getByText(/Saved · revision 3/)
    .first()
    .waitFor();
  await visitor.reload();
  await visitor
    .getByText("Browser verification", { exact: true })
    .first()
    .waitFor();
  console.log(
    "Browser draft isolation, autoplay, preview and publication passed",
  );
} finally {
  await browser?.close();
  web.kill();
  server.close();
  await mongoose.disconnect();
}
