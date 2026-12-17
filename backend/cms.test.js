import test from "node:test";
import assert from "node:assert/strict";
import mongoose from "mongoose";
import { randomUUID } from "node:crypto";
import sharp from "sharp";
test("CMS session, revisions, publication and media", async (t) => {
  process.env.JWT_SECRET = randomUUID();
  process.env.CLIENT_URL = "http://localhost:3000";
  process.env.COOKIE_NAME = "cms_test";
  delete process.env.AWS_S3_VIDEOS_BUCKET;
  delete process.env.AWS_S3_BOOKS_BUCKET;
  const { default: app } = await import("./src/app.js");
  const { seed, templates } = await import("./src/services/publishing.js");
  const { default: User } = await import("./src/models/User.model.js");
  const { signToken } = await import("./src/utils/generateToken.js");
  await mongoose.connect(
    "mongodb://127.0.0.1:27961/cms_test_" + Date.now() + "?replicaSet=cms",
    { serverSelectionTimeoutMS: 3000 },
  );
  const server = app.listen(0, "127.0.0.1");
  t.after(async () => {
    server.close();
    await mongoose.disconnect();
  });
  await seed();
  await seed();
  const account = await User.create({
    name: "CMS test",
    email: "cms@example.invalid",
    role: "admin",
    phone: "100",
    password: randomUUID(),
  });
  const cookie = "cms_test=" + signToken({ id: account.id });
  async function call(path, status = 200, method = "GET", data, auth = true) {
    const upload = data instanceof FormData;
    const res = await fetch(
      "http://127.0.0.1:" + server.address().port + "/api/v1/" + path,
      {
        method,
        headers: {
          origin: process.env.CLIENT_URL,
          cookie: auth ? cookie : "",
          ...(upload ? {} : { "Content-Type": "application/json" }),
        },
        body: upload ? data : JSON.stringify(data),
      },
    );
    const json = await res.json();
    assert.equal(res.status, status, path + " " + json.message);
    return json.data;
  }
  const path = "admin/cms/documents/hero";
  await call(path, 401, "GET", undefined, false);
  const live = async () => (await call("content/site")).hero;
  const old = await live();
  assert.deepEqual(old, templates.hero);
  const data = { ...old, headline: "Test revision" };
  await call(path, 400, "PUT", {
    expected: 1,
    data: { ...data, primaryButtonLink: "javascript:alert(1)" },
  });
  await call(path, 400, "PUT", {
    expected: 1,
    data: { ...data, animation: { ...data.animation, duration: 3000 } },
  });
  await call(path, 200, "PUT", { expected: 1, data });
  await call(path, 409, "PUT", { expected: 1, data });
  assert.deepEqual(await live(), old);
  await call(path + "/publish", 200, "POST", { expected: 2 });
  assert.deepEqual(await live(), data);
  await call(path + "/restore", 200, "POST", { expected: 3, version: 1 });
  assert.deepEqual(await live(), data);
  await call(path + "/publish", 200, "POST", { expected: 4 });
  assert.deepEqual(await live(), old);
  assert.equal((await call(path + "/revisions")).length, 5);
  const form = new FormData();
  form.set("image", new Blob(["bad"], { type: "image/png" }), "bad.png");
  await call("admin/cms/media/upload-image", 400, "POST", form);
  const png = await sharp({
    create: { width: 12, height: 12, channels: 3, background: "red" },
  })
    .png()
    .toBuffer();
  form.set("image", new Blob([png], { type: "image/png" }), "test.png");
  const asset = await call("admin/cms/media/upload-image", 200, "POST", form);
  const fileUrl =
    "http://127.0.0.1:" +
    server.address().port +
    "/api/v1/content/media/" +
    asset._id;
  assert.equal((await fetch(fileUrl)).status, 401);
  assert.equal((await fetch(fileUrl, { headers: { cookie } })).status, 200);
  data.galleryItems[0].image = asset.url;
  await call(path, 200, "PUT", { expected: 5, data });
  await call(path + "/publish", 200, "POST", { expected: 6 });
  assert.equal((await fetch(fileUrl)).status, 200);
  await call("admin/cms/media/" + asset._id, 409, "DELETE");
  await call(path + "/archive", 200, "POST", { expected: 7 });
  assert.equal(await live(), undefined);
  assert.equal((await fetch(fileUrl)).status, 401);
  await call("admin/cms/media/" + asset._id, 200, "DELETE");
  await call(path + "/publish", 409, "POST", { expected: 8 });
  assert.equal(await live(), undefined);
  for (const [key, initial] of Object.entries(templates)) {
    if (key === "hero") continue;
    const endpoint = "admin/cms/documents/" + encodeURIComponent(key);
    const { draftVersion: expected, draft } = await call(endpoint);
    assert.deepEqual(draft, initial, key);
    await call(endpoint, 200, "PUT", { expected, data: initial });
    await call(endpoint + "/publish", 200, "POST", { expected: expected + 1 });
    assert.deepEqual((await call("content/site"))[key], initial, key);
  }
  await User.updateOne({ _id: account.id }, { cmsPermissions: ["CMS_VIEW"] });
  await call(path + "/publish", 403, "POST", { expected: 8 });
  await call(path + "/revisions", 403);
});
