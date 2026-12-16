import { readFile } from "node:fs/promises";
import { join } from "node:path";

/**
 * Reads the `// #region case-study-excerpt` block from the Blueprint logic at
 * build time, so the code shown in the case study is always the code that runs.
 */
export async function readBlueprintExcerpt(): Promise<string | null> {
  try {
    const source = await readFile(join(process.cwd(), "src", "components", "blueprint", "logic.ts"), "utf8");
    const start = source.indexOf("// #region case-study-excerpt");
    const end = source.indexOf("// #endregion case-study-excerpt");
    if (start < 0 || end < 0) return null;
    return source.slice(source.indexOf("\n", start) + 1, end).replace(/\s+$/, "");
  } catch {
    return null;
  }
}
