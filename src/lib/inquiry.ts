import type { BudgetId, InquiryProjectType } from "@/content/types";
import type { Locale } from "@/lib/i18n";

/** Shared by the contact form (client) and /api/contact (server). */

export const inquiryProjectTypes: InquiryProjectType[] = [
  "website",
  "landing",
  "webapp",
  "ecommerce",
  "mvp",
  "experience",
  "optimization",
  "other",
];

export const budgets: BudgetId[] = ["under-2k", "2k-5k", "5k-10k", "10k-25k", "25k-plus", "unsure"];

export const inquiryLimits = {
  name: { min: 2, max: 80 },
  email: { max: 254 },
  description: { min: 20, max: 4000 },
} as const;

export type InquiryField = "name" | "email" | "projectType" | "budget" | "description";
export type InquiryErrorCode = "required" | "tooShort" | "tooLong" | "invalid";
export type InquiryErrors = Partial<Record<InquiryField, InquiryErrorCode>>;

export interface InquiryValues {
  name: string;
  email: string;
  projectType: string;
  budget: string;
  description: string;
}

export interface Inquiry {
  name: string;
  email: string;
  projectType: InquiryProjectType;
  budget: BudgetId;
  description: string;
  locale: Locale;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/;

export function validateField(field: InquiryField, raw: string): InquiryErrorCode | undefined {
  const value = raw.trim();
  switch (field) {
    case "name":
      if (!value) return "required";
      if (value.length < inquiryLimits.name.min) return "tooShort";
      if (value.length > inquiryLimits.name.max) return "tooLong";
      return undefined;
    case "email":
      if (!value) return "required";
      if (value.length > inquiryLimits.email.max || !EMAIL_PATTERN.test(value)) return "invalid";
      return undefined;
    case "projectType":
      if (!value) return "required";
      return (inquiryProjectTypes as string[]).includes(value) ? undefined : "invalid";
    case "budget":
      if (!value) return "required";
      return (budgets as string[]).includes(value) ? undefined : "invalid";
    case "description":
      if (!value) return "required";
      if (value.length < inquiryLimits.description.min) return "tooShort";
      if (value.length > inquiryLimits.description.max) return "tooLong";
      return undefined;
  }
}

export const inquiryFields: InquiryField[] = ["name", "email", "projectType", "budget", "description"];

export function validateValues(values: InquiryValues): InquiryErrors {
  const errors: InquiryErrors = {};
  for (const field of inquiryFields) {
    const error = validateField(field, values[field]);
    if (error) errors[field] = error;
  }
  return errors;
}

/** Validates an untrusted request body. */
export function parseInquiry(
  body: unknown,
): { ok: true; data: Inquiry } | { ok: false; errors: InquiryErrors } {
  const source = (body && typeof body === "object" ? body : {}) as Record<string, unknown>;
  const values: InquiryValues = {
    name: typeof source.name === "string" ? source.name : "",
    email: typeof source.email === "string" ? source.email : "",
    projectType: typeof source.projectType === "string" ? source.projectType : "",
    budget: typeof source.budget === "string" ? source.budget : "",
    description: typeof source.description === "string" ? source.description : "",
  };
  const errors = validateValues(values);
  if (Object.keys(errors).length > 0) return { ok: false, errors };
  return {
    ok: true,
    data: {
      name: values.name.trim(),
      email: values.email.trim(),
      projectType: values.projectType as InquiryProjectType,
      budget: values.budget as BudgetId,
      description: values.description.trim(),
      locale: source.locale === "ru" ? "ru" : "en",
    },
  };
}
