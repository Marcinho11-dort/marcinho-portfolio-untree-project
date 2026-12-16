#!/usr/bin/env node
/**
 * Pre-launch check: lists placeholder content that should be replaced.
 * Exits with code 1 while blocking placeholders remain, so it can gate CI:
 *   npm run check:content
 */
import { readFile } from "node:fs/promises";

const checks = [
  { file: "src/content/profile.ts", pattern: /name: "Your Name"/, message: 'Your name is still "Your Name" (profile.name).' },
  { file: "src/content/profile.ts", pattern: /hello@example\.com/, message: "Your email is still hello@example.com (profile.email)." },
  {
    file: "src/content/profile.ts",
    pattern: /href: "https:\/\/(github\.com|www\.linkedin\.com|t\.me)\/"/g,
    message: "Profile links still point at site home pages (profile.links).",
  },
  { file: "src/content/profile.ts", pattern: /Your city, country/, message: "Your location is a placeholder (profile.location)." },
  { file: "src/content/projects.ts", pattern: /status: "sample"/g, message: "Sample projects are still listed (projects.ts)." },
  {
    file: "src/content/profile.ts",
    pattern: /timeZone: "UTC"/,
    message: "Time zone is UTC. Set your IANA zone, e.g. \"Europe/Berlin\" (profile.timeZone).",
    warning: true,
  },
];

let blocking = 0;
let warnings = 0;

for (const check of checks) {
  const source = await readFile(new URL(`../${check.file}`, import.meta.url), "utf8");
  const matches = source.match(check.pattern);
  if (!matches) continue;
  const count = check.pattern.global ? ` ×${matches.length}` : "";
  if (check.warning) {
    warnings += 1;
    console.log(`  ⚠  ${check.message}${count}`);
  } else {
    blocking += 1;
    console.log(`  ✗  ${check.message}${count}`);
  }
}

const env = process.env;
if (!env.NEXT_PUBLIC_SITE_URL) {
  warnings += 1;
  console.log("  ⚠  NEXT_PUBLIC_SITE_URL is not set: canonical URLs and the sitemap fall back to localhost (or Vercel's URL).");
}
if (env.NEXT_PUBLIC_CONTACT_MODE !== "static" && (!env.RESEND_API_KEY || !env.CONTACT_TO_EMAIL)) {
  warnings += 1;
  console.log("  ⚠  RESEND_API_KEY / CONTACT_TO_EMAIL are not set here: the contact form will report that it isn't connected.");
}

if (blocking === 0 && warnings === 0) {
  console.log("✓ Content is ready for launch.");
} else {
  console.log(`\n${blocking} placeholder(s) to replace, ${warnings} warning(s).`);
}
process.exit(blocking > 0 ? 1 : 0);
