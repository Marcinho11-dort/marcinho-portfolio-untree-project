import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

export const ogSize = { width: 1200, height: 630 };

/** Static Latin + Cyrillic font files for Satori (it reads WOFF, not WOFF2). */
async function loadFonts() {
  const [displayLatin, displayCyrillic, sansLatin, sansCyrillic] = await Promise.all([
    readFile(join(process.cwd(), "src", "assets", "og", "unbounded-latin-500-normal.woff")),
    readFile(join(process.cwd(), "src", "assets", "og", "unbounded-cyrillic-500-normal.woff")),
    readFile(join(process.cwd(), "src", "assets", "og", "onest-latin-400-normal.woff")),
    readFile(join(process.cwd(), "src", "assets", "og", "onest-cyrillic-400-normal.woff")),
  ]);
  return [
    { name: "Unbounded", data: displayLatin, weight: 500 as const, style: "normal" as const },
    { name: "Unbounded Cyrillic", data: displayCyrillic, weight: 500 as const, style: "normal" as const },
    { name: "Onest", data: sansLatin, weight: 400 as const, style: "normal" as const },
    { name: "Onest Cyrillic", data: sansCyrillic, weight: 400 as const, style: "normal" as const },
  ];
}

/** Shared Open Graph card: graphite sheet, paper lettering, one marker dot. */
export async function renderOgImage({ kicker, title, footer }: { kicker: string; title: string; footer: string }) {
  const fonts = await loadFonts();
  const crosses = Array.from({ length: 6 }, (_, row) => Array.from({ length: 4 }, (_, col) => ({ row, col }))).flat();

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#0f0f0e",
          color: "#ede8de",
          padding: "60px 72px",
          fontFamily: "Onest, Onest Cyrillic",
          position: "relative",
        }}
      >
        <div style={{ position: "absolute", right: 72, top: 150, display: "flex", flexWrap: "wrap", width: 220, gap: 28 }}>
          {crosses.map(({ row, col }) => (
            <div key={`${row}-${col}`} style={{ display: "flex", width: 27, height: 27, position: "relative" }}>
              <div style={{ position: "absolute", left: 13, top: 0, width: 1.5, height: 27, background: row === 2 && col === 1 ? "#ff4da6" : "rgba(237,232,222,0.35)" }} />
              <div style={{ position: "absolute", left: 0, top: 13, width: 27, height: 1.5, background: row === 2 && col === 1 ? "#ff4da6" : "rgba(237,232,222,0.35)" }} />
            </div>
          ))}
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 26, color: "#a8a297" }}>
          <div style={{ width: 14, height: 14, borderRadius: 999, background: "#ff4da6" }} />
          <span>{kicker}</span>
        </div>

        <div
          style={{
            display: "flex",
            maxWidth: 860,
            fontFamily: "Unbounded, Unbounded Cyrillic",
            fontSize: title.length > 44 ? 62 : 78,
            lineHeight: 1.06,
            letterSpacing: "-0.04em",
          }}
        >
          {title}
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            borderTop: "1px solid rgba(237,232,222,0.2)",
            paddingTop: 22,
            fontSize: 24,
            color: "#85807a",
          }}
        >
          <span>{footer}</span>
        </div>
      </div>
    ),
    { ...ogSize, fonts },
  );
}
