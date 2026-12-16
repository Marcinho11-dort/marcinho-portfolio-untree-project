#!/usr/bin/env node
/**
 * Static build for hosts without a server (e.g. GitHub Pages) → out/
 *
 *   BASE_PATH=/your-repo SITE_URL=https://you.github.io/your-repo npm run build:static
 *
 * - The contact API is left out; the form switches to "static" mode (copy / email).
 * - English is served under /en/; the root page forwards there.
 */
import { execSync } from "node:child_process";
import { existsSync, renameSync, writeFileSync } from "node:fs";

const basePath = (process.env.BASE_PATH ?? "").replace(/\/+$/, "");
const siteUrl = process.env.SITE_URL ?? "";
const api = "src/app/api";
const parked = "src/app/_api-parked";

if (existsSync(api)) renameSync(api, parked);
try {
  execSync("npx next build", {
    stdio: "inherit",
    env: {
      ...process.env,
      STATIC_EXPORT: "1",
      NEXT_PUBLIC_BASE_PATH: basePath,
      NEXT_PUBLIC_SITE_URL: siteUrl,
      NEXT_PUBLIC_CONTACT_MODE: "static",
      NEXT_PUBLIC_PREFIX_DEFAULT_LOCALE: "1",
    },
  });
} finally {
  if (existsSync(parked)) renameSync(parked, api);
}

const target = `${basePath}/en/`;
writeFileSync(
  "out/index.html",
  `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Redirecting…</title><meta http-equiv="refresh" content="0; url=${target}"><link rel="canonical" href="${target}"><script>location.replace(${JSON.stringify(target)} + location.hash)</script></head><body><a href="${target}">Continue</a></body></html>`,
);
writeFileSync("out/.nojekyll", ""); // GitHub Pages: serve the _next folder as-is
console.log(`Static site ready in out/ (base path: "${basePath || "/"}")`);
