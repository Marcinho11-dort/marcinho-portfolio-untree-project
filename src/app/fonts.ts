import localFont from "next/font/local";

/**
 * Self-hosted variable fonts, split into Latin and Cyrillic files with
 * unicode-range, so English pages never download Cyrillic glyphs.
 *
 * Order in the CSS stack matters (see globals.css): the Cyrillic face comes
 * first and has no fallback of its own; the Latin face follows and carries the
 * metric-adjusted fallback used while either file is loading.
 */
// next/font options must be literals, so the unicode ranges are repeated inline.

export const displayCyrillic = localFont({
  src: "./fonts/unbounded-cyrillic-wght-normal.woff2",
  weight: "200 900",
  style: "normal",
  display: "swap",
  preload: false,
  adjustFontFallback: false,
  variable: "--font-display-cyrillic",
  declarations: [{ prop: "unicode-range", value: "U+0301, U+0400-045F, U+0490-0491, U+04B0-04B1, U+2116" }],
});

export const displayLatin = localFont({
  src: "./fonts/unbounded-latin-wght-normal.woff2",
  weight: "200 900",
  style: "normal",
  display: "swap",
  adjustFontFallback: "Arial",
  variable: "--font-display-latin",
  declarations: [{ prop: "unicode-range", value: "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD" }],
});

export const sansCyrillic = localFont({
  src: "./fonts/onest-cyrillic-wght-normal.woff2",
  weight: "100 900",
  style: "normal",
  display: "swap",
  preload: false,
  adjustFontFallback: false,
  variable: "--font-sans-cyrillic",
  declarations: [{ prop: "unicode-range", value: "U+0301, U+0400-045F, U+0490-0491, U+04B0-04B1, U+2116" }],
});

export const sansLatin = localFont({
  src: "./fonts/onest-latin-wght-normal.woff2",
  weight: "100 900",
  style: "normal",
  display: "swap",
  adjustFontFallback: "Arial",
  variable: "--font-sans-latin",
  declarations: [{ prop: "unicode-range", value: "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD" }],
});

export const monoCyrillic = localFont({
  src: "./fonts/jetbrains-mono-cyrillic-wght-normal.woff2",
  weight: "100 800",
  style: "normal",
  display: "swap",
  preload: false,
  adjustFontFallback: false,
  variable: "--font-mono-cyrillic",
  declarations: [{ prop: "unicode-range", value: "U+0301, U+0400-045F, U+0490-0491, U+04B0-04B1, U+2116" }],
});

export const monoLatin = localFont({
  src: "./fonts/jetbrains-mono-latin-wght-normal.woff2",
  weight: "100 800",
  style: "normal",
  display: "swap",
  preload: false,
  // Fall back to the system monospace (same character widths) rather than a proportional face.
  adjustFontFallback: false,
  variable: "--font-mono-latin",
  declarations: [{ prop: "unicode-range", value: "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD" }],
});

export const fontVariables = [
  displayCyrillic.variable,
  displayLatin.variable,
  sansCyrillic.variable,
  sansLatin.variable,
  monoCyrillic.variable,
  monoLatin.variable,
].join(" ");
