import { execFileSync } from "node:child_process";
import {
  constants,
  cpSync,
  mkdtempSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

// OpenNext 1.21 interpolates absolute paths into single-quoted requires and
// copies dotenv files into its Worker. Isolate affected checkouts without
// renaming the user's directory, editing dependencies or bundling secrets.
const root = process.cwd();
const isolate =
  root.includes("'") ||
  readdirSync(root).some(
    (name) => name.startsWith(".env") && name !== ".env.example",
  );
const cwd = isolate ? mkdtempSync(join(tmpdir(), "aym-worker-")) : root;
const output = join(root, ".open-next");
const copy = {
  recursive: true,
  verbatimSymlinks: true,
  mode: constants.COPYFILE_FICLONE,
};

try {
  if (isolate) {
    for (const name of [
      "app",
      "public",
      "node_modules",
      "package.json",
      "package-lock.json",
      "next.config.ts",
      "postcss.config.mjs",
      "tsconfig.json",
      "open-next.config.ts",
      "wrangler.jsonc",
      "cloudflare-worker.js",
    ])
      cpSync(join(root, name), join(cwd, name), copy);
  }
  rmSync(output, { recursive: true, force: true });
  execFileSync(
    process.execPath,
    [
      join(cwd, "node_modules/@opennextjs/cloudflare/dist/cli/index.js"),
      "build",
    ],
    {
      cwd,
      stdio: "inherit",
      env: {
        ...process.env,
        AYM_CLOUDFLARE: "1",
        NEXT_PUBLIC_API_URL: "/api/v1",
      },
    },
  );
  if (isolate) cpSync(join(cwd, ".open-next"), output, copy);
  // Only fingerprinted Next assets are immutable. CMS and API URLs can change.
  writeFileSync(
    join(output, "assets/_headers"),
    "/_next/static/*\n  Cache-Control: public, max-age=31536000, immutable\n",
  );
} finally {
  if (isolate) rmSync(cwd, { recursive: true, force: true });
}
