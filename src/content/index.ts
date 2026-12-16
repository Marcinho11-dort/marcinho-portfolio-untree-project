import type { Locale } from "@/lib/i18n";
import { en, type Dictionary } from "./locales/en";
import { ru } from "./locales/ru";

const dictionaries: Record<Locale, Dictionary> = { en, ru };

/** Server-side only: pass the slices you need to client components as props. */
export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale];
}

export type { Dictionary };
export { profile } from "./profile";
export { projects, getProject, getNextProject, isProjectSlug, projectSlugs } from "./projects";
