import type { Project } from "@/content/profile";

/*
  Vintage poster backgrounds for the project cards, drawn as SVG so they stay
  sharp and weigh nothing. A grain filter and a soft vignette give the
  printed-paper look.
*/

const W = 400;
const H = 260;
const CREAM = "#EFE3C8";

const PALETTES: Record<Project["art"], string[]> = {
  swirl: ["#E9A23B", "#5FA8A3", "#B8653F", "#E9A23B", "#7FB7A9", "#C77A45"],
  sunburst: ["#2E6E9E", "#4AA39A", "#E6B33C", "#E07A2F", "#C8432F", "#6B4E8C", "#8A9A3B"],
  rings: ["#C8432F", "#E6B33C", "#2E6E9E", "#4AA39A", "#E07A2F"],
  waves: ["#5FA8A3", "#E6B33C", "#C8432F", "#2E6E9E", "#E07A2F", "#8A9A3B"],
};

const f = (n: number) => n.toFixed(1);

/** Wedge-shaped arms around (cx, cy). twist > 0 bends them into a swirl. */
function arms(cx: number, cy: number, n: number, twist: number, colors: string[]) {
  const R = 520;
  const w = (Math.PI * 2) / n / 2; // arm width = gap width
  return Array.from({ length: n }, (_, i) => {
    const a = (i * Math.PI * 2) / n;
    const out: string[] = [];
    const back: string[] = [];
    for (let r = 0; r <= R; r += 12) {
      const t = r * twist;
      out.push(`${f(cx + r * Math.cos(a + t))},${f(cy + r * Math.sin(a + t))}`);
      back.unshift(`${f(cx + r * Math.cos(a + w + t))},${f(cy + r * Math.sin(a + w + t))}`);
    }
    return <polygon key={i} points={[...out, ...back].join(" ")} fill={colors[i % colors.length]} />;
  });
}

function shapes(kind: Project["art"]) {
  const c = PALETTES[kind];
  switch (kind) {
    case "swirl":
      return arms(W / 2, H * 0.62, 12, 0.006, c);
    case "sunburst":
      return arms(W / 2, H * 0.92, 28, 0, c);
    case "rings":
      return Array.from({ length: 14 }, (_, i) => (
        <circle key={i} cx={W / 2} cy={H * 0.95} r={(14 - i) * 26} fill={i % 2 ? CREAM : c[(i / 2) % c.length | 0]} />
      ));
    case "waves":
      return Array.from({ length: 11 }, (_, i) => {
        const y0 = i * 26 - 10;
        let d = `M -10 ${H + 10} L -10 ${y0}`;
        for (let x = -10; x <= W + 10; x += 10) d += ` L ${x} ${f(y0 + Math.sin(x / 38 + i * 0.7) * 9)}`;
        d += ` L ${W + 10} ${H + 10} Z`;
        return <path key={i} d={d} fill={i % 2 ? CREAM : c[(i / 2) % c.length | 0]} />;
      });
  }
}

export function ArtBg({ kind, id }: { kind: Project["art"]; id: string }) {
  return (
    <svg className="part" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <filter id={`grain-${id}`} x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={id.length} />
          <feColorMatrix values="0 0 0 0 0.12  0 0 0 0 0.09  0 0 0 0 0.06  0 0 0 0.55 0" />
          <feComposite in2="SourceGraphic" operator="in" />
        </filter>
        <radialGradient id={`vig-${id}`} cx="50%" cy="45%" r="75%">
          <stop offset="60%" stopColor="#2a1d12" stopOpacity="0" />
          <stop offset="100%" stopColor="#2a1d12" stopOpacity="0.45" />
        </radialGradient>
      </defs>
      <rect width={W} height={H} fill={CREAM} />
      <g>{shapes(kind)}</g>
      <rect width={W} height={H} filter={`url(#grain-${id})`} opacity="0.7" />
      <rect width={W} height={H} fill={`url(#vig-${id})`} />
    </svg>
  );
}
