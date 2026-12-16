import type { FeatureId, ProductType, TimelineId } from "./types";

export const productTypes: ProductType[] = [
  "website",
  "landing",
  "webapp",
  "ecommerce",
  "mvp",
  "experience",
];

export const featureOrder: FeatureId[] = [
  "accounts",
  "payments",
  "content",
  "catalog",
  "dashboard",
  "booking",
  "search",
  "languages",
  "integrations",
  "admin",
  "notifications",
  "uploads",
  "motion",
  "seo",
];

/** Features a product type usually needs. A nudge, not a rule. */
export const suggestedFeatures: Record<ProductType, FeatureId[]> = {
  website: ["content", "seo", "languages", "motion"],
  landing: ["motion", "seo", "integrations"],
  webapp: ["accounts", "dashboard", "notifications", "admin"],
  ecommerce: ["catalog", "payments", "search", "content"],
  mvp: ["accounts", "dashboard", "integrations"],
  experience: ["motion", "languages", "seo"],
};

export const timelines: TimelineId[] = ["asap", "1-2-months", "2-4-months", "flexible"];
