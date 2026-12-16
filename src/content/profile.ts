import type { Availability } from "./types";

/**
 * ─────────────────────────────────────────────────────────────
 *  YOUR DETAILS — edit this file before launch.
 *  `npm run check:content` lists anything still left as a placeholder.
 * ─────────────────────────────────────────────────────────────
 */
export const profile = {
  /** Shown in the header, footer wordmark, metadata and JSON-LD. */
  name: "Your Name",
  /** Inbox for direct contact links. example.com is a safe placeholder. */
  email: "hello@example.com",
  /** IANA time zone used by the local-time readout, e.g. "Europe/Berlin". */
  timeZone: "UTC",
  location: {
    en: "Your city, country",
    ru: "Ваш город, страна",
  },
  /** "available" | "limited" | "booked" — drives the badge in the hero and menu. */
  availability: "available" as Availability,
  /** Languages you work in. */
  languages: ["English", "Русский"],
  /**
   * Professional profiles. Replace each href with your own profile URL.
   * The placeholders point at each site's home page so nothing is broken meanwhile.
   */
  links: [
    { label: "GitHub", href: "https://github.com/" },
    { label: "LinkedIn", href: "https://www.linkedin.com/" },
    { label: "Telegram", href: "https://t.me/" },
  ],
} as const;

export type Profile = typeof profile;
