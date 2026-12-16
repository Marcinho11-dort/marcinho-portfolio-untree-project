/**
 * Absolute site URL used for canonical links, the sitemap and Open Graph.
 * Set NEXT_PUBLIC_SITE_URL in production; Vercel's production URL is used as a fallback.
 */
export const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000")
).replace(/\/+$/, "");

/**
 * "api": the contact form posts to /api/contact (default).
 * "static": no server is available (static export); the form validates and
 * hands the message to the visitor to copy or email instead.
 */
export const contactMode: "api" | "static" =
  process.env.NEXT_PUBLIC_CONTACT_MODE === "static" ? "static" : "api";
