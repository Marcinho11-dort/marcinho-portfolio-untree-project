import type { CSSProperties, ReactNode } from "react";
import type { ProjectArt as ArtKind } from "@/content/types";

/**
 * Original cover compositions drawn in SVG from the site palette. They stand in
 * for screenshots and parallax on hover (see `.art-layer`). Replace a cover with
 * a real image by giving the project an image instead of an `art` kind.
 */
const C = {
  ink: "#0f0f0e",
  raised: "#1b1b19",
  paper: "#ede8de",
  dim: "#a8a297",
  faint: "#85807a",
  marker: "#ff4da6",
  sage: "#8e9b85",
  steel: "#7a8995",
  sand: "#bfae93",
};

function Layer({ depth, children }: { depth: number; children: ReactNode }) {
  return (
    <g className="art-layer" style={{ "--depth": depth } as CSSProperties}>
      {children}
    </g>
  );
}

function Grid({ minor = 40, major = 200, opacity = 1 }: { minor?: number; major?: number; opacity?: number }) {
  const minorLines: string[] = [];
  const majorLines: string[] = [];
  for (let x = 0; x <= 1600; x += minor) (x % major === 0 ? majorLines : minorLines).push(`M${x} 0V1000`);
  for (let y = 0; y <= 1000; y += minor) (y % major === 0 ? majorLines : minorLines).push(`M0 ${y}H1600`);
  return (
    <g opacity={opacity}>
      <path d={minorLines.join("")} stroke={C.paper} strokeOpacity="0.045" />
      <path d={majorLines.join("")} stroke={C.paper} strokeOpacity="0.1" />
    </g>
  );
}

function Cross({ x, y, size = 14 }: { x: number; y: number; size?: number }) {
  return <path d={`M${x - size} ${y}H${x + size}M${x} ${y - size}V${y + size}`} stroke={C.paper} strokeOpacity="0.55" />;
}

function BlueprintArt() {
  const options = [0, 1, 2, 3, 4, 5].map((index) => ({ col: index % 3, row: Math.floor(index / 3), index }));
  return (
    <>
      <rect width="1600" height="1000" fill="#151514" />
      <Layer depth={0.3}>
        <Grid />
      </Layer>
      <Layer depth={0.7}>
        <rect x="150" y="150" width="880" height="660" fill={C.raised} stroke={C.paper} strokeOpacity="0.35" />
        {[0, 1, 2, 3, 4].map((step) => (
          <rect key={step} x={190 + step * 120} y="190" width="100" height="6" fill={step < 2 ? C.marker : C.paper} fillOpacity={step < 2 ? 1 : 0.18} />
        ))}
        <rect x="190" y="240" width="460" height="34" fill={C.paper} fillOpacity="0.9" />
        <rect x="190" y="292" width="300" height="12" fill={C.paper} fillOpacity="0.32" />
        {options.map(({ col, row, index }) => {
          const x = 190 + col * 270;
          const y = 350 + row * 200;
          const selected = index === 1;
          return (
            <g key={index}>
              <rect
                x={x}
                y={y}
                width="250"
                height="170"
                fill={selected ? C.marker : "none"}
                fillOpacity={selected ? 0.08 : 0}
                stroke={selected ? C.marker : C.paper}
                strokeOpacity={selected ? 1 : 0.22}
              />
              <rect x={x + 24} y={y + 24} width="34" height="34" fill="none" stroke={C.paper} strokeOpacity="0.5" />
              <rect x={x + 24} y={y + 108} width="140" height="14" fill={C.paper} fillOpacity="0.72" />
              <rect x={x + 24} y={y + 134} width="190" height="8" fill={C.paper} fillOpacity="0.28" />
              {selected ? (
                <>
                  <circle cx={x + 222} cy={y + 30} r="12" fill={C.marker} />
                  <path d={`M${x + 216} ${y + 30}l4 4 8-9`} stroke={C.ink} strokeWidth="2.5" fill="none" />
                </>
              ) : null}
            </g>
          );
        })}
      </Layer>
      <Layer depth={1.3}>
        <rect x="930" y="250" width="520" height="610" fill={C.paper} />
        <rect x="970" y="292" width="250" height="26" fill={C.ink} />
        <rect x="970" y="334" width="160" height="10" fill={C.ink} fillOpacity="0.4" />
        <path d="M970 372H1410" stroke={C.ink} strokeOpacity="0.25" />
        {[400, 360, 380, 300, 340, 220].map((w, i) => (
          <rect key={i} x="970" y={400 + i * 32} width={w} height="10" fill={C.ink} fillOpacity="0.55" />
        ))}
        {[0, 1, 2].map((i) => (
          <g key={i}>
            <rect x="970" y={624 + i * 44} width="16" height="16" fill="none" stroke={C.ink} strokeOpacity="0.7" />
            <rect x="1002" y={627 + i * 44} width={[260, 220, 280][i]} height="10" fill={C.ink} fillOpacity="0.5" />
          </g>
        ))}
        <circle cx="1362" cy="780" r="44" fill="none" stroke={C.marker} strokeWidth="3" />
        <path d="M1340 780H1384M1362 758V802" stroke={C.marker} strokeWidth="3" />
      </Layer>
      <Layer depth={1.9}>
        <path d="M705 440C820 440 860 318 930 318" stroke={C.marker} strokeWidth="2" fill="none" />
        <circle cx="705" cy="440" r="6" fill={C.marker} />
        <circle cx="930" cy="318" r="6" fill={C.marker} />
        <path d="M150 870H1030M150 860V880M1030 860V880" stroke={C.paper} strokeOpacity="0.5" />
        <Cross x={100} y={100} />
        <Cross x={1500} y={100} />
        <Cross x={100} y={900} />
        <Cross x={1500} y={900} />
      </Layer>
    </>
  );
}

function PortfolioArt() {
  const columns = Array.from({ length: 13 }, (_, i) => Math.round((1600 / 12) * i));
  return (
    <>
      <rect width="1600" height="1000" fill="#141413" />
      <Layer depth={0.3}>
        <path d={columns.map((x) => `M${x} 0V1000`).join("")} stroke={C.paper} strokeOpacity="0.06" />
      </Layer>
      <Layer depth={0.8}>
        <text
          x="110"
          y="770"
          fill={C.paper}
          style={{ fontFamily: "var(--font-display)", fontWeight: 300, fontSize: 600, letterSpacing: "-0.05em" }}
        >
          Aa
        </text>
        <path d="M70 770H1120M70 330H1120M70 450H1120" stroke={C.marker} strokeOpacity="0.85" strokeWidth="1.5" strokeDasharray="2 10" />
        {[770, 450, 330].map((y) => (
          <path key={y} d={`M1120 ${y - 10}V${y + 10}`} stroke={C.marker} strokeWidth="2" />
        ))}
      </Layer>
      <Layer depth={1.4}>
        {[
          [52, 300],
          [38, 270],
          [26, 230],
          [16, 300],
          [10, 260],
        ].map(([h, w], i, all) => {
          const y = 220 + all.slice(0, i).reduce((sum, [prev]) => sum + prev + 34, 0);
          return <rect key={i} x="1210" y={y} width={w} height={h} fill={C.paper} fillOpacity={0.9 - i * 0.13} />;
        })}
      </Layer>
      <Layer depth={1.8}>
        {[C.ink, C.paper, C.marker, C.sage, C.steel, C.sand].map((fill, i) => (
          <rect key={fill} x={1210 + i * 56} y="790" width="44" height="44" fill={fill} stroke={C.paper} strokeOpacity={i === 0 ? 0.4 : 0} />
        ))}
        <Cross x={1500} y={110} />
      </Layer>
    </>
  );
}

function DashboardArt() {
  const navWidths = [120, 150, 100, 140, 110, 130, 90];
  return (
    <>
      <rect width="1600" height="1000" fill="#121517" />
      <Layer depth={0.35}>
        <Grid minor={50} major={250} opacity={0.6} />
        <rect x="120" y="110" width="1360" height="780" fill="#181c1f" stroke={C.steel} strokeOpacity="0.35" />
        <rect x="120" y="110" width="230" height="780" fill="#15191b" />
        <circle cx="166" cy="158" r="12" fill={C.marker} />
        {navWidths.map((w, i) => (
          <rect key={i} x="160" y={220 + i * 56} width={w} height="12" fill={C.paper} fillOpacity={i === 0 ? 0.85 : 0.22} />
        ))}
        <path d="M350 180H1480" stroke={C.steel} strokeOpacity="0.3" />
        <rect x="390" y="132" width="300" height="28" rx="14" fill={C.paper} fillOpacity="0.06" />
      </Layer>
      <Layer depth={0.9}>
        {[0, 1, 2].map((i) => {
          const x = 390 + i * 360;
          return (
            <g key={i}>
              <rect x={x} y="220" width="330" height="150" fill="#1d2225" stroke={C.steel} strokeOpacity="0.25" />
              <rect x={x + 28} y="252" width="90" height="10" fill={C.paper} fillOpacity="0.35" />
              <rect x={x + 28} y="284" width={[150, 120, 170][i]} height="34" fill={C.paper} fillOpacity="0.85" />
              <path
                d={`M${x + 210} 330l20-14 18 8 20-22 22 10`}
                stroke={i === 2 ? C.marker : C.steel}
                strokeWidth="2.5"
                fill="none"
              />
            </g>
          );
        })}
      </Layer>
      <Layer depth={1.35}>
        <rect x="390" y="400" width="690" height="440" fill="#1d2225" stroke={C.steel} strokeOpacity="0.25" />
        {[500, 590, 680, 770].map((y) => (
          <path key={y} d={`M430 ${y}H1040`} stroke={C.paper} strokeOpacity="0.07" />
        ))}
        <path d="M430 760C520 740 560 700 640 705S760 610 840 620S960 520 1040 500V800H430Z" fill={C.steel} fillOpacity="0.14" />
        <path d="M430 760C520 740 560 700 640 705S760 610 840 620S960 520 1040 500" stroke={C.steel} strokeWidth="3" fill="none" />
        <circle cx="960" cy="540" r="9" fill={C.marker} />
        <rect x="880" y="452" width="150" height="56" fill={C.paper} />
        <rect x="898" y="468" width="70" height="8" fill={C.ink} fillOpacity="0.5" />
        <rect x="898" y="484" width="100" height="10" fill={C.ink} />
        <rect x="1110" y="400" width="330" height="440" fill="#1d2225" stroke={C.steel} strokeOpacity="0.25" />
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <g key={i}>
            <rect x="1140" y={440 + i * 62} width="22" height="22" fill={[C.steel, C.sage, C.sand, C.steel, C.sage, C.marker][i]} fillOpacity="0.8" />
            <rect x="1180" y={446 + i * 62} width={[180, 140, 200, 120, 160, 150][i]} height="10" fill={C.paper} fillOpacity="0.35" />
          </g>
        ))}
      </Layer>
    </>
  );
}

function StorefrontArt() {
  const products = [
    { fill: "#29251d", shape: "arch", tone: C.sand },
    { fill: "#222620", shape: "circle", tone: C.sage },
    { fill: "#24221f", shape: "vase", tone: C.steel },
  ];
  return (
    <>
      <rect width="1600" height="1000" fill="#16140f" />
      <Layer depth={0.35}>
        <rect x="110" y="90" width="1380" height="820" fill="#1c1913" stroke={C.sand} strokeOpacity="0.3" />
        <rect x="150" y="130" width="140" height="18" fill={C.paper} fillOpacity="0.85" />
        {[0, 1, 2, 3].map((i) => (
          <rect key={i} x={760 + i * 120} y="134" width="80" height="10" fill={C.paper} fillOpacity="0.35" />
        ))}
        <circle cx="1440" cy="139" r="15" fill="none" stroke={C.paper} strokeOpacity="0.6" />
        <circle cx="1452" cy="128" r="6" fill={C.marker} />
        <rect x="150" y="214" width="520" height="44" fill={C.paper} fillOpacity="0.9" />
        <rect x="150" y="270" width="380" height="44" fill={C.paper} fillOpacity="0.9" />
      </Layer>
      <Layer depth={1}>
        {products.map((product, i) => {
          const x = 150 + i * 300;
          return (
            <g key={i}>
              <rect x={x} y="360" width="270" height="400" fill={product.fill} />
              {product.shape === "arch" ? (
                <path d={`M${x + 75} 640V520a60 60 0 0 1 120 0V640Z`} fill={product.tone} />
              ) : product.shape === "circle" ? (
                <circle cx={x + 135} cy="560" r="70" fill={product.tone} />
              ) : (
                <path
                  d={`M${x + 112} 460h46v30c34 18 50 52 50 90 0 50-32 70-73 70s-73-20-73-70c0-38 16-72 50-90Z`}
                  fill={product.tone}
                />
              )}
              <rect x={x} y="790" width="180" height="14" fill={C.paper} fillOpacity="0.75" />
              <rect x={x} y="816" width="90" height="10" fill={C.paper} fillOpacity="0.35" />
            </g>
          );
        })}
      </Layer>
      <Layer depth={1.6}>
        <rect x="1070" y="300" width="370" height="540" fill={C.paper} />
        <path d="M1130 352H1270" stroke={C.ink} strokeOpacity="0.3" strokeWidth="2" />
        {[1130, 1200, 1270].map((cx, i) => (
          <circle key={cx} cx={cx} cy="352" r="13" fill={i < 2 ? C.ink : C.paper} stroke={C.ink} strokeWidth="2" />
        ))}
        {[0, 1, 2].map((i) => (
          <g key={i}>
            <rect x="1110" y={410 + i * 70} width="48" height="48" fill={[C.sand, C.sage, C.steel][i]} />
            <rect x="1176" y={420 + i * 70} width="150" height="10" fill={C.ink} fillOpacity="0.6" />
            <rect x="1176" y={438 + i * 70} width="80" height="8" fill={C.ink} fillOpacity="0.3" />
          </g>
        ))}
        <path d="M1110 640H1400" stroke={C.ink} strokeOpacity="0.2" />
        <rect x="1110" y="664" width="120" height="12" fill={C.ink} fillOpacity="0.5" />
        <rect x="1300" y="660" width="100" height="18" fill={C.ink} />
        <rect x="1110" y="740" width="290" height="54" rx="27" fill={C.marker} />
      </Layer>
    </>
  );
}

const ART: Record<ArtKind, () => ReactNode> = {
  blueprint: BlueprintArt,
  portfolio: PortfolioArt,
  dashboard: DashboardArt,
  storefront: StorefrontArt,
};

export function ProjectArt({ kind }: { kind: ArtKind }) {
  const Art = ART[kind];
  return (
    <svg
      viewBox="0 0 1600 1000"
      preserveAspectRatio="xMidYMid slice"
      className="absolute inset-0 h-full w-full"
      aria-hidden="true"
      focusable="false"
    >
      <Art />
    </svg>
  );
}
