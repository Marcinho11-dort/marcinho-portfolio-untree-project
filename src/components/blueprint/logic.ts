import { featureOrder, suggestedFeatures } from "@/content/blueprint";
import type { FeatureId, ProductType, TimelineId } from "@/content/types";

/**
 * Project Blueprint state machine. Pure and framework-free: the UI renders this
 * state and dispatches actions; the brief is derived from it.
 */

export const STEP_COUNT = 5;
export const SUMMARY_STEP = 4;
export const SUMMARY_MIN = 20;
export const LIMITS = { name: 80, summary: 1200, audience: 160 } as const;

export interface BlueprintState {
  step: number;
  productType: ProductType | null;
  name: string;
  summary: string;
  audience: string;
  features: FeatureId[];
  timeline: TimelineId | null;
  briefId: string | null;
  createdAt: string | null;
}

export const initialState: BlueprintState = {
  step: 0,
  productType: null,
  name: "",
  summary: "",
  audience: "",
  features: [],
  timeline: null,
  briefId: null,
  createdAt: null,
};

export type StepError = "productType" | "summary" | "features" | "timeline";

export type BlueprintAction =
  | { type: "setProductType"; value: ProductType }
  | { type: "setField"; field: "name" | "summary" | "audience"; value: string }
  | { type: "toggleFeature"; value: FeatureId }
  | { type: "setTimeline"; value: TimelineId }
  | { type: "goTo"; step: number }
  | { type: "submit"; at: Date }
  | { type: "reset" }
  | { type: "restore"; state: BlueprintState };

/** Returns why a step can't be left yet, or null when it's complete. */
export function validateStep(state: BlueprintState, step: number): StepError | null {
  switch (step) {
    case 0:
      return state.productType ? null : "productType";
    case 1:
      return state.summary.trim().length >= SUMMARY_MIN ? null : "summary";
    case 2:
      return state.features.length > 0 ? null : "features";
    case 3:
      return state.timeline ? null : "timeline";
    default:
      return null;
  }
}

/** The furthest step that can be opened given the answers so far. */
export function furthestStep(state: BlueprintState): number {
  for (let step = 0; step < SUMMARY_STEP; step++) {
    if (validateStep(state, step)) return step;
  }
  return state.briefId ? SUMMARY_STEP : SUMMARY_STEP - 1;
}

export function makeBriefId(date: Date): string {
  const p = (value: number) => String(value).padStart(2, "0");
  return `BP-${String(date.getFullYear()).slice(2)}${p(date.getMonth() + 1)}${p(date.getDate())}-${p(date.getHours())}${p(date.getMinutes())}`;
}

// #region case-study-excerpt
export function blueprintReducer(state: BlueprintState, action: BlueprintAction): BlueprintState {
  switch (action.type) {
    case "setProductType":
      return { ...state, productType: action.value, briefId: null };
    case "setField":
      return { ...state, [action.field]: action.value.slice(0, LIMITS[action.field]), briefId: null };
    case "toggleFeature": {
      const has = state.features.includes(action.value);
      const features = has
        ? state.features.filter((feature) => feature !== action.value)
        : [...state.features, action.value];
      return { ...state, features, briefId: null };
    }
    case "setTimeline":
      return { ...state, timeline: action.value, briefId: null };
    case "goTo":
      // You can always go back, but never skip past an unfinished step.
      return { ...state, step: Math.max(0, Math.min(action.step, furthestStep(state))) };
    case "submit": {
      const incomplete = [0, 1, 2, 3].find((step) => validateStep(state, step));
      if (incomplete !== undefined) return { ...state, step: incomplete };
      return {
        ...state,
        step: SUMMARY_STEP,
        briefId: makeBriefId(action.at),
        createdAt: action.at.toISOString(),
      };
    }
    case "reset":
      return initialState;
    case "restore":
      return { ...initialState, ...action.state };
  }
}
// #endregion case-study-excerpt

export interface Brief {
  id: string;
  createdAt: string;
  title: string | null;
  productType: ProductType;
  summary: string;
  audience: string | null;
  features: FeatureId[];
  worthDiscussing: FeatureId[];
  timeline: TimelineId;
  questions: FeatureId[];
}

/** Derives the brief from a completed state (null until the brief is generated). */
export function buildBrief(state: BlueprintState): Brief | null {
  if (!state.briefId || !state.createdAt || !state.productType || !state.timeline) return null;
  const suggested = suggestedFeatures[state.productType];
  const features = featureOrder.filter((feature) => state.features.includes(feature));
  return {
    id: state.briefId,
    createdAt: state.createdAt,
    title: state.name.trim() || null,
    productType: state.productType,
    summary: state.summary.trim(),
    audience: state.audience.trim() || null,
    features,
    worthDiscussing: suggested.filter((feature) => !features.includes(feature)),
    timeline: state.timeline,
    questions: features.slice(0, 5),
  };
}

/** Validates data read back from storage before trusting it. */
export function isBlueprintState(value: unknown): value is BlueprintState {
  if (!value || typeof value !== "object") return false;
  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate.step === "number" &&
    typeof candidate.name === "string" &&
    typeof candidate.summary === "string" &&
    typeof candidate.audience === "string" &&
    Array.isArray(candidate.features)
  );
}

export interface BriefLabels {
  title: string;
  untitled: string;
  id: string;
  date: string;
  product: string;
  idea: string;
  audience: string;
  features: string;
  worth: string;
  timeline: string;
  questions: string;
  next: string;
  noEstimate: string;
  generatedBy: string;
  productLabel: string;
  productHint: string;
  timelineLabel: string;
  featureLabel: (feature: FeatureId) => string;
  question: (feature: FeatureId) => string;
  nextStep: string;
  formattedDate: string;
}

/** The brief as Markdown — used for copying, downloading and the contact form. */
export function briefToMarkdown(brief: Brief, labels: BriefLabels): string {
  const lines = [
    `# ${labels.title}: ${brief.title ?? labels.untitled}`,
    "",
    `${labels.id}: ${brief.id}`,
    `${labels.date}: ${labels.formattedDate}`,
    "",
    `## ${labels.product}`,
    `${labels.productLabel} — ${labels.productHint}`,
    "",
    `## ${labels.idea}`,
    brief.summary,
  ];
  if (brief.audience) lines.push("", `## ${labels.audience}`, brief.audience);
  lines.push("", `## ${labels.features}`, ...brief.features.map((feature) => `- ${labels.featureLabel(feature)}`));
  if (brief.worthDiscussing.length > 0) {
    lines.push("", `## ${labels.worth}`, ...brief.worthDiscussing.map((feature) => `- ${labels.featureLabel(feature)}`));
  }
  lines.push("", `## ${labels.timeline}`, labels.timelineLabel);
  if (brief.questions.length > 0) {
    lines.push("", `## ${labels.questions}`, ...brief.questions.map((feature, index) => `${index + 1}. ${labels.question(feature)}`));
  }
  lines.push("", `## ${labels.next}`, labels.nextStep, "", "---", labels.noEstimate, labels.generatedBy);
  return lines.join("\n");
}
