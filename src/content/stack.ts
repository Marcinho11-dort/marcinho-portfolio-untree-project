import type { TechGroup, TechId, TechNode } from "./types";

/**
 * Technologies shown in the stack graph. Only list what you actually use —
 * remove a node and its edges if it doesn't apply to you.
 * Descriptions are in the locale dictionaries under `stack.notes`.
 */
export const techGroups: TechGroup[] = ["frontend", "backend", "tools"];

export const techNodes: TechNode[] = [
  { id: "html", label: "HTML", group: "frontend" },
  { id: "css", label: "CSS", group: "frontend" },
  { id: "javascript", label: "JavaScript", group: "frontend" },
  { id: "typescript", label: "TypeScript", group: "frontend" },
  { id: "react", label: "React", group: "frontend" },
  { id: "nextjs", label: "Next.js", group: "frontend" },
  { id: "nodejs", label: "Node.js", group: "backend" },
  { id: "apis", label: "APIs", group: "backend" },
  { id: "databases", label: "Databases", group: "backend" },
  { id: "git", label: "Git", group: "tools" },
  { id: "github", label: "GitHub", group: "tools" },
  { id: "figma", label: "Figma", group: "tools" },
  { id: "vscode", label: "VS Code", group: "tools" },
];

/** How the pieces connect in a typical build. */
export const techEdges: Array<[TechId, TechId]> = [
  ["javascript", "typescript"],
  ["html", "react"],
  ["css", "react"],
  ["typescript", "react"],
  ["react", "nextjs"],
  ["nextjs", "nodejs"],
  ["nextjs", "apis"],
  ["nodejs", "apis"],
  ["apis", "databases"],
  ["figma", "css"],
  ["vscode", "typescript"],
  ["git", "github"],
  ["github", "nextjs"],
];
