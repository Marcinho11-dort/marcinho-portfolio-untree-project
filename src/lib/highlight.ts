/** Minimal, dependency-free TypeScript highlighter for short excerpts (runs on the server). */

export type TokenType = "plain" | "comment" | "string" | "keyword" | "type" | "number";
export interface Token {
  type: TokenType;
  text: string;
}

const KEYWORDS = new Set([
  "as", "break", "case", "const", "default", "else", "export", "extends", "false", "for", "from",
  "function", "if", "import", "in", "interface", "let", "new", "null", "of", "return", "switch",
  "true", "type", "typeof", "undefined",
]);

const PATTERN =
  /(\/\/[^\n]*)|("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`)|\b(\d+(?:\.\d+)?)\b|([A-Za-z_$][\w$]*)/g;

export function highlight(code: string): Token[] {
  const tokens: Token[] = [];
  const push = (type: TokenType, text: string) => {
    const last = tokens[tokens.length - 1];
    if (last && last.type === type && type === "plain") last.text += text;
    else tokens.push({ type, text });
  };
  let cursor = 0;
  for (const match of code.matchAll(PATTERN)) {
    const index = match.index ?? 0;
    if (index > cursor) push("plain", code.slice(cursor, index));
    const [text, comment, string, number, word] = match;
    if (comment) push("comment", text);
    else if (string) push("string", text);
    else if (number) push("number", text);
    else if (word) push(KEYWORDS.has(word) ? "keyword" : /^[A-Z]/.test(word) ? "type" : "plain", text);
    cursor = index + text.length;
  }
  if (cursor < code.length) push("plain", code.slice(cursor));
  return tokens;
}
