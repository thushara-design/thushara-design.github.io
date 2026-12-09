import { useId, type CSSProperties, type ReactElement, type ReactNode } from "react";
import { JOURNEY_VIEW, type JourneyStop } from "../data/journey";

/*
 * The /journey map, drawn as line art: a ribbon road through the twelve stops,
 * a small drawing under each stop, and a few mushrooms, ferns and trees in the
 * gaps. Every line is `currentColor` at a 1.5px hairline (non-scaling), so the
 * map takes the page's ink in either theme and stays crisp at any width.
 *
 * It's decoration as far as assistive tech is concerned: the checkpoints are
 * real buttons laid over it by the page, and they carry the meaning.
 */

type Point = [number, number];

/** The cubic Béziers of a smooth curve through every point (Catmull-Rom):
 *  for each pair of neighbours, its start, two control points and end. */
function segments(pts: Point[]): [Point, Point, Point, Point][] {
  return pts.slice(0, -1).map((p1, i) => {
    const p0 = pts[i - 1] ?? p1;
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] ?? p2;
    const c1: Point = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2: Point = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    return [p1, c1, c2, p2];
  });
}

/** That curve as a path. */
function smoothPath(pts: Point[]): string {
  let d = `M${pts[0][0]} ${pts[0][1]}`;
  for (const [, c1, c2, p2] of segments(pts)) {
    d += ` C${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${c2[0].toFixed(1)} ${c2[1].toFixed(1)} ${p2[0]} ${p2[1]}`;
  }
  return d;
}

/** A Bézier segment's length, near enough, from 24 straight steps along it. */
function segmentLength([a, b, c, d]: [Point, Point, Point, Point]): number {
  let length = 0;
  let prev = a;
  for (let i = 1; i <= 24; i++) {
    const t = i / 24;
    const u = 1 - t;
    const pt: Point = [
      u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0],
      u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1],
    ];
    length += Math.hypot(pt[0] - prev[0], pt[1] - prev[1]);
    prev = pt;
  }
  return length;
}

/* ── The entrance ──────────────────────────────────────────────────────────
 * The page plays it (Journey.tsx, index.css): the road draws itself from its
 * start, one stroke on the hero ring's curve, and each stop, its drawing and
 * the scenery around it turn up as the road reaches them, so the map is
 * drawn in the order it's read. Times are in ms from the start of the draw.
 */

/** When the road starts drawing, and how long it takes. */
export const ROAD_DRAW = { at: 250, dur: 1800 };

// The hero ring's curve (index.css), as cubic-bezier(x1, y1, x2, y2).
const ROAD_EASE = [0.33, 0, 0.2, 1] as const;

const bezier = (p1: number, p2: number, t: number) =>
  3 * (1 - t) * (1 - t) * t * p1 + 3 * (1 - t) * t * t * p2 + t * t * t;

/** When, in ms, the drawing road has covered a share `f` of its length. */
function drawnAt(f: number): number {
  const [x1, y1, x2, y2] = ROAD_EASE;
  let lo = 0;
  let hi = 1;
  for (let i = 0; i < 24; i++) {
    const mid = (lo + hi) / 2;
    if (bezier(y1, y2, mid) < f) lo = mid;
    else hi = mid;
  }
  return Math.round(ROAD_DRAW.at + bezier(x1, x2, (lo + hi) / 2) * ROAD_DRAW.dur);
}

/** For each stop, when the drawing road reaches it, in ms. */
export function stopTimes(stops: JourneyStop[]): number[] {
  const pts = roadPoints(stops);
  const lengths = segments(pts).map(segmentLength);
  const total = lengths.reduce((a, b) => a + b, 0);
  return stops.map((stop) => {
    const j = pts.findIndex(([x, y]) => x === stop.x && y === stop.y);
    const upTo = lengths.slice(0, j).reduce((a, b) => a + b, 0);
    return drawnAt(upTo / total);
  });
}

/** Scenery turns up as the road comes down the map past it. */
const sceneryAt = (y: number) => drawnAt(Math.min(1, y / JOURNEY_VIEW.height));

const at = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties;

/** The road: from the left edge, through the stops, turning at the edges. */
function roadPoints(stops: JourneyStop[]): Point[] {
  const at = (i: number): Point => [stops[i].x, stops[i].y];
  return [
    [18, 112],
    at(0), at(1), at(2),
    [968, 290],
    at(3), at(4), at(5),
    [32, 575],
    at(6), at(7), at(8),
    [968, 875],
    at(9), at(10), at(11),
  ];
}

/* ── The drawings under each stop, in a 160 × 130 box ───────────────────── */

const Watercolour = () => (
  <>
    <path d="M20 70 C20 45 60 35 90 42 C115 47 128 60 120 78 C113 92 95 84 85 92 C75 100 80 112 60 112 C35 112 20 95 20 70 Z" />
    <circle cx="44" cy="62" r="7" />
    <circle cx="65" cy="53" r="7" />
    <circle cx="88" cy="57" r="6" />
    <circle cx="42" cy="88" r="7" />
    <path d="M150 10 L119 64" />
    <path d="M119 64 L112 76 L119 80 L126 68 Z" />
    <path d="M112 76 Q104 90 107 97 Q116 93 119 80" />
    <path d="M128 98 L132 124 L152 124 L156 98" />
    <path d="M130 108 Q136 104 142 108 T155 108" />
  </>
);

const School = () => (
  <>
    <path d="M20 120 V62 L55 32 L90 62 V120 Z" />
    <path d="M47 120 V96 H63 V120" />
    <circle cx="55" cy="64" r="7" />
    <path d="M55 32 V12 L72 17 L55 22" />
    {/* Two quilled coils, wound loosely enough to stay open at phone size. */}
    <path d="M124 88 a4 4 0 0 1 8 0 a8 8 0 0 1 -16 0 a12 12 0 0 1 24 0 a16 16 0 0 1 -32 0" />
    <path d="M136 118 a3 3 0 0 1 6 0 a6 6 0 0 1 -12 0 a9 9 0 0 1 18 0" />
    <path d="M8 120 H102" />
  </>
);

const Crossroads = () => (
  <>
    <path d="M80 124 V16" />
    <path d="M80 26 H126 L136 34 L126 42 H80" />
    <path d="M80 52 H36 L26 60 L36 68 H80" />
    <path d="M80 78 H118 L128 86 L118 94 H80" />
    <path d="M47 56 V64 M43 60 H51" />
    <path d="M46 124 H114" />
    <path d="M58 124 l3 -7 l3 7 M100 124 l3 -6 l3 6" />
  </>
);

const Numbers = () => (
  <>
    <path d="M14 104 H146" />
    <path d="M20 104 C52 104 58 34 80 34 C102 34 108 104 140 104" />
    <path d="M80 34 V104" strokeDasharray="3 5" />
    <path d="M40 104 V100 M60 104 V100 M100 104 V100 M120 104 V100" />
    <path d="M112 16 q6 -6 12 0 q6 -6 12 0" />
    <path d="M6 122 q10 -6 20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0" />
  </>
);

const FullMoon = () => (
  <>
    <circle cx="56" cy="58" r="38" />
    <circle cx="42" cy="48" r="6" />
    <circle cx="68" cy="72" r="8" />
    <circle cx="62" cy="38" r="3.5" />
    <path d="M136 26 C130 18 120 22 121 34 L125 100 C126 112 116 116 111 108" />
    <Sparkle x={118} y={8} s={0.8} />
    <Sparkle x={150} y={70} s={0.6} />
    <Sparkle x={14} y={112} s={0.6} />
  </>
);

const Home = () => (
  <>
    <path d="M24 120 V70 L68 36 L112 70 V120 Z" />
    <path d="M93 55 V38 H103 V63" />
    <path d="M98 32 q-6 -6 0 -12 q6 -6 0 -12" />
    <path d="M40 78 H64 V102 H40 Z M52 78 V102 M40 90 H64" />
    <path d="M80 120 V92 H98 V120" />
    <path d="M138 120 V98" />
    <circle cx="138" cy="84" r="15" />
    <path d="M130 84 q8 -9 16 0" />
    <path d="M8 120 H156" />
  </>
);

const Easel = () => (
  <>
    <path d="M58 124 L76 30 L94 124 M76 30 V124" />
    <path d="M38 40 H114 V92 H38 Z" />
    <path d="M32 96 H120" />
    <path d="M44 86 L64 62 L78 76 L90 64 L108 86" />
    <circle cx="97" cy="53" r="6" />
    <path d="M138 16 V30" />
    <path d="M128 30 H148 V56 L138 64 L128 56 Z" />
    <circle cx="138" cy="38" r="2.5" />
  </>
);

const Website = () => (
  <>
    <path d="M12 28 H122 V104 H12 Z" />
    <path d="M12 42 H122" />
    <circle cx="21" cy="35" r="2.5" />
    <circle cx="29" cy="35" r="2.5" />
    <circle cx="37" cy="35" r="2.5" />
    <path d="M22 52 H66 V92 H22 Z" />
    <path d="M32 86 Q44 60 58 62 Q54 80 32 86 M38 82 Q46 72 52 68" />
    <path d="M76 56 H112 M76 66 H108 M76 76 H100" />
    <path d="M76 84 H100 V94 H76 Z" />
    <path d="M140 58 L154 90 L147 110 L140 120 L133 110 L126 90 Z" />
    <path d="M140 120 V94" />
    <circle cx="140" cy="90" r="3" />
  </>
);

const Graduation = () => (
  <>
    <path d="M28 46 L80 26 L132 46 L80 66 Z" />
    <path d="M50 55 V78 Q80 92 110 78 V55" />
    <path d="M122 50 V82 M117 82 l5 11 l5 -11" />
    <circle cx="28" cy="114" r="3" />
    <circle cx="38" cy="114" r="3" />
    <circle cx="48" cy="114" r="3" />
    <circle cx="76" cy="114" r="3" />
    <circle cx="86" cy="114" r="3" />
    <circle cx="96" cy="114" r="3" />
    <circle cx="128" cy="114" r="3" />
  </>
);

const Dashboard = () => (
  <>
    <path d="M10 24 H130 V112 H10 Z" />
    <path d="M10 38 H130" />
    <path d="M20 66 h7 l4 -14 l5 28 l5 -36 l5 44 l5 -30 l5 16 l4 -8 h7" />
    <path d="M90 100 V82 M100 100 V68 M110 100 V76 M120 100 V58" />
    <circle cx="34" cy="94" r="9" />
    <path d="M29 94 l4 4 l7 -8" />
    <Sparkle x={146} y={18} s={1.1} />
  </>
);

const MakingThings = () => (
  <>
    <path d="M14 104 Q44 92 74 104 Q104 92 134 104 V54 Q104 42 74 54 Q44 42 14 54 Z" />
    <path d="M74 54 V104" />
    <circle cx="40" cy="70" r="6" />
    <path d="M26 92 Q36 80 46 88 T62 86" />
    <path d="M86 64 H122 M86 74 H118 M86 84 H112" />
    <path d="M106 6 H150 V40 H106 Z" />
    <text x="128" y="31" textAnchor="middle" className="journey-art-type">Aa</text>
  </>
);

const PaperPlane = () => (
  <>
    <path d="M18 74 L140 26 L102 112 L80 86 Z" />
    <path d="M140 26 L80 86 L84 108 L94 96" />
    <Sparkle x={150} y={92} s={0.7} />
  </>
);

const ART = [
  Watercolour,
  School,
  Crossroads,
  Numbers,
  FullMoon,
  Home,
  Easel,
  Website,
  Graduation,
  Dashboard,
  MakingThings,
  PaperPlane,
];

/* ── Scenery ─────────────────────────────────────────────────────────────── */

function Sparkle({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <path
      transform={`translate(${x} ${y}) scale(${s})`}
      d="M0 -8 Q1 -1 8 0 Q1 1 0 8 Q-1 1 -8 0 Q-1 -1 0 -8 Z"
    />
  );
}

function Mushrooms({ x, y, flip = false }: { x: number; y: number; flip?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -1 : 1} 1)`}>
      <path d="M-18 0 C-18 -20 18 -20 18 0 Z" />
      <path d="M-5 0 L-6 18 Q0 21 6 18 L5 0" />
      <circle cx="-7" cy="-8" r="2" />
      <circle cx="6" cy="-11" r="2.5" />
      <circle cx="2" cy="-3" r="1.5" />
      <path d="M14 12 C14 2 30 2 30 12 Z" />
      <path d="M20 12 L19 22 Q22 24 25 22 L24 12" />
      <path d="M-26 20 H36" />
    </g>
  );
}

function Fern({ x, y, flip = false }: { x: number; y: number; flip?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -1 : 1} 1)`}>
      <path d="M0 0 Q5 -32 -2 -66" />
      <path d="M1 -10 q-13 -3 -17 -12 M2 -22 q-12 -3 -16 -12 M2 -34 q-11 -3 -14 -11 M0 -46 q-9 -3 -11 -10 M-1 -57 q-6 -2 -8 -8" />
      <path d="M1 -14 q12 -5 14 -14 M2 -26 q11 -5 13 -13 M1 -38 q10 -4 11 -12 M0 -50 q8 -4 9 -10" />
    </g>
  );
}

function Tree({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M0 0 V-18" />
      <circle cx="0" cy="-34" r="16" />
      <path d="M-7 -32 q7 -9 14 0" />
      <path d="M-20 0 H20" />
    </g>
  );
}

/** The scenery in the gaps, each placed by its own x and y. */
const SCENERY: ReactElement<{ y: number }>[] = [
  <Sparkle x={320} y={64} s={0.9} />,
  <Sparkle x={640} y={52} />,
  <Sparkle x={930} y={44} s={0.7} />,
  <Fern x={330} y={360} />,
  <Fern x={648} y={352} flip />,
  <Tree x={622} y={650} />,
  <Mushrooms x={926} y={598} flip />,
  <Mushrooms x={336} y={928} />,
  <Fern x={656} y={946} />,
  <Tree x={616} y={1262} />,
  <Mushrooms x={924} y={1236} flip />,
];

export function JourneyArt({ stops }: { stops: JourneyStop[] }): ReactNode {
  const road = smoothPath(roadPoints(stops));
  const last = stops[stops.length - 1];
  const planeX = last.x + (last.artDx ?? 0) - 80;
  const planeY = last.y + 95;
  const times = stopTimes(stops);
  const end = times[times.length - 1];
  // An id the road's reveal mask can be referred to by, one per map.
  const mask = `journey-road-${useId().replace(/[^\w-]/g, "")}`;

  return (
    <svg
      viewBox={`0 0 ${JOURNEY_VIEW.width} ${JOURNEY_VIEW.height}`}
      aria-hidden="true"
      focusable="false"
      className="journey-art"
    >
      {/* The road draws itself through this mask: one wide stroke along
          it, dashed to its length (pathLength 1), when the page plays the
          entrance. Otherwise it shows the whole road. */}
      <mask id={mask} maskUnits="userSpaceOnUse" x="0" y="0" width={JOURNEY_VIEW.width} height={JOURNEY_VIEW.height}>
        <path d={road} pathLength={1} className="journey-road-reveal" />
      </mask>
      {/* The road: a wide ink stroke under a slightly narrower paper one
          leaves two edge lines, and a dashed centre line runs between them. */}
      <g mask={`url(#${mask})`}>
        <path d={road} className="journey-road-edge" />
        <path d={road} className="journey-road-fill" />
        <path d={road} className="journey-road-dash" />
      </g>
      {/* The road ends at the last stop; a dotted flight path carries on
          from there to the paper plane. */}
      <path
        d={`M${last.x} ${last.y} C${last.x - 50} ${last.y + 90} ${planeX - 30} ${planeY + 110} ${planeX + 18} ${planeY + 74}`}
        className="journey-trail journey-grow"
        style={at(end + 150)}
      />

      <g className="journey-scenery journey-line">
        {SCENERY.map((item, i) => (
          <g key={i} className="journey-grow" style={at(sceneryAt(item.props.y))}>
            {item}
          </g>
        ))}
      </g>

      <g className="journey-line">
        {stops.map((stop, i) => {
          const Art = ART[i];
          if (!Art) return null;
          const x = stop.x + (stop.artDx ?? 0) - 80;
          // Each drawing just after its stop; the plane once its flight
          // path is out.
          return (
            <g key={stop.title} transform={`translate(${x} ${stop.y + 95})`}>
              <g className="journey-grow" style={at(times[i] + (i === stops.length - 1 ? 350 : 100))}>
                <Art />
              </g>
            </g>
          );
        })}
      </g>
    </svg>
  );
}
