import type { ArchGroup, ArchNodeId } from "./types";

/** Chapters of the featured case study, in reading order. */
export const chapterKeys = [
  "overview",
  "problem",
  "research",
  "decisions",
  "architecture",
  "implementation",
  "screens",
  "results",
] as const;

export type ChapterKey = (typeof chapterKeys)[number];

/** Architecture diagram of Project Blueprint (labels and notes live in the dictionaries). */
export const archGroups: ArchGroup[] = ["interface", "state", "output"];

export const archNodes: Array<{ id: ArchNodeId; group: ArchGroup }> = [
  { id: "steps", group: "interface" },
  { id: "summary", group: "interface" },
  { id: "reducer", group: "state" },
  { id: "validation", group: "state" },
  { id: "draft", group: "state" },
  { id: "builder", group: "output" },
  { id: "export", group: "output" },
  { id: "handoff", group: "output" },
];

export const archEdges: Array<[ArchNodeId, ArchNodeId]> = [
  ["steps", "reducer"],
  ["steps", "validation"],
  ["reducer", "validation"],
  ["reducer", "draft"],
  ["reducer", "builder"],
  ["builder", "summary"],
  ["builder", "export"],
  ["builder", "handoff"],
];
