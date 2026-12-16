export type Availability = "available" | "limited" | "booked";

export type ProjectSlug =
  | "project-blueprint"
  | "portfolio-system"
  | "orbit-analytics"
  | "atelier-store";

export type ProjectArt = "blueprint" | "portfolio" | "dashboard" | "storefront";

export interface ProjectMeta {
  slug: ProjectSlug;
  year: string;
  /** "live" = real, working project. "sample" = clearly labelled placeholder entry. */
  status: "live" | "sample";
  featured?: boolean;
  stack: string[];
  /** Only links that really exist. Internal links ("/#blueprint") are allowed. */
  links: { live?: string; repo?: string };
  art: ProjectArt;
}

export interface ProjectCopy {
  title: string;
  category: string;
  summary: string;
  role: string;
  challenge: string;
  solution: string;
  outcome: string;
}

export type TechGroup = "frontend" | "backend" | "tools";

export type TechId =
  | "html"
  | "css"
  | "javascript"
  | "typescript"
  | "react"
  | "nextjs"
  | "nodejs"
  | "apis"
  | "databases"
  | "git"
  | "github"
  | "figma"
  | "vscode";

export interface TechNode {
  id: TechId;
  label: string;
  group: TechGroup;
}

export type ServiceId =
  | "website"
  | "landing"
  | "frontend"
  | "fullstack"
  | "ui"
  | "mvp"
  | "interactive"
  | "optimization";

export type SituationId = "idea" | "designs" | "launch" | "website";

export type ProductType = "website" | "landing" | "webapp" | "ecommerce" | "mvp" | "experience";

export type FeatureId =
  | "accounts"
  | "payments"
  | "content"
  | "dashboard"
  | "booking"
  | "search"
  | "languages"
  | "integrations"
  | "admin"
  | "notifications"
  | "uploads"
  | "motion"
  | "seo"
  | "catalog";

export type TimelineId = "asap" | "1-2-months" | "2-4-months" | "flexible";

export type InquiryProjectType = ProductType | "optimization" | "other";

export type BudgetId = "under-2k" | "2k-5k" | "5k-10k" | "10k-25k" | "25k-plus" | "unsure";

export type ArchNodeId =
  | "steps"
  | "summary"
  | "reducer"
  | "validation"
  | "draft"
  | "builder"
  | "export"
  | "handoff";

export type ArchGroup = "interface" | "state" | "output";
