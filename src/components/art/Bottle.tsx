import { useId } from "react";
import type { MotionValue } from "motion/react";
import type { BottleShape, LiquidId } from "../../data/types";
import { ONE } from "../../lib/draw";
import { cn } from "../../utils/cn";
import { DPath, Fade } from "./DPath";
import { T } from "../../lib/tokens";

/** Paletas de cristal y licor: luz, medio, profundo. */
const LIQUIDS: Record<LiquidId, [string, string, string]> = {
  ambar: ["#F2C879", "#D79A3B", "#8F5A1B"],
  miel: ["#F6DE9B", "#E0B24F", "#A9772A"],
  rosa: ["#FBE2DC", "#EBA9A0", "#B96B6B"],
  rubi: ["#E58A8A", "#B3324B", "#6B1530"],
  noche: ["#7A6F5F", "#3B3226", "#1B160F"],
  cielo: ["#E3F0F4", "#8FB8CC", "#44718F"],
  lila: ["#EDE2F5", "#B79BD0", "#7A5A9E"],
  perla: ["#FFFDF6", "#EFE6CF", "#CDBF9C"],
  cobre: ["#EDB892", "#BE7144", "#7A3F20"],
  melocoton: ["#FFE6CC", "#F7A872", "#D0703A"],
};

interface Spec {
  body: string;
  neck?: string;
  cap: string[];
  bbox: [number, number, number, number];
  label: [number, number, number, number];
  extras?: string[];
}

/** Siluetas de frasco (viewBox 200 × 300), todas planas y geométricas. */
const SPECS: Record<BottleShape, Spec> = {
  torre: {
    body: "M48 292V150h14v-18h14v-18h48v18h14v18h14v142Z",
    cap: ["M80 114V92h40v22Z", "M86 92V68h28v24Z"],
    bbox: [48, 114, 152, 292],
    label: [66, 190, 68, 62],
  },
  rect: {
    body: "M44 292 V138 L52 130 H148 L156 138 V292 Z",
    cap: ["M74 130 V96 H126 V130 Z", "M70 96 V84 H130 V96 Z"],
    bbox: [44, 130, 156, 292],
    label: [62, 176, 76, 76],
  },
  esfera: {
    body: "M100 128a82 82 0 0 1 0 164 82 82 0 0 1 0-164",
    neck: "M88 132 V110 H112 V132",
    cap: ["M80 110 V92 Q100 70 120 92 V110 Z"],
    bbox: [18, 128, 182, 292],
    label: [72, 184, 56, 56],
  },
  octo: {
    body: "M72 134h56l30 30v98l-30 30H72l-30-30v-98Z",
    neck: "M88 136 V116 H112 V136",
    cap: ["M80 116 V96 H120 V116 Z", "M86 96 V76 H114 V96 Z"],
    bbox: [42, 134, 158, 292],
    label: [68, 186, 64, 60],
  },
  gota: {
    body: "M100 134c38 0 62 56 58 110-2 32-24 48-58 48s-56-16-58-48c-4-54 20-110 58-110",
    neck: "M88 136 V114 H112 V136",
    cap: ["M82 114 V98 Q100 66 118 98 V114 Z"],
    bbox: [42, 134, 158, 292],
    label: [72, 200, 56, 52],
  },
  cilindro: {
    body: "M62 292 V116 Q62 110 68 110 H132 Q138 110 138 116 V292 Z",
    cap: ["M68 110 V58 H132 V110 Z", "M72 58 V50 H128 V58 Z"],
    bbox: [62, 110, 138, 292],
    label: [74, 168, 52, 86],
  },
  faceta: {
    body: "M100 132 L156 176 V256 L100 292 L44 256 V176 Z",
    neck: "M86 140 V112 H114 V140",
    cap: ["M80 112 V88 H120 V112 Z", "M88 88 V68 H112 V88 Z"],
    bbox: [44, 132, 156, 292],
    label: [78, 196, 44, 46],
    extras: ["M100 132 V292", "M44 176 L100 214 L156 176", "M44 256 L100 214 L156 256"],
  },
  suave: {
    body: "M100 148 C140 148 152 176 152 214 V262 Q152 292 122 292 H78 Q48 292 48 262 V214 C48 176 60 148 100 148 Z",
    neck: "M88 152 V132 H112 V152",
    cap: ["M100 86 A24 24 0 0 1 100 134 A24 24 0 0 1 100 86 Z"],
    bbox: [48, 148, 152, 292],
    label: [72, 204, 56, 56],
  },
  arco: {
    body: "M46 292 V196 A54 54 0 0 1 154 196 V292 Z",
    neck: "M90 146 V124 H110 V146",
    cap: ["M82 124 V100 H118 V124 Z", "M90 100 V80 H110 V100 Z"],
    bbox: [46, 142, 154, 292],
    label: [70, 204, 60, 60],
  },
};

const GOLD = T.champagne;
const GOLD_DARK = T.goldDark;

export function Bottle({
  shape,
  liquid,
  progress = ONE,
  className,
}: {
  shape: BottleShape;
  liquid: LiquidId;
  progress?: MotionValue<number>;
  className?: string;
}) {
  const uid = useId().replace(/:/g, "");
  const spec = SPECS[shape];
  const [l1, l2, l3] = LIQUIDS[liquid];
  const [x0, y0, x1, y1] = spec.bbox;
  const cx = (x0 + x1) / 2;
  const cy = (y0 + y1) / 2;
  const [lx, ly, lw, lh] = spec.label;
  const liq = `url(#${uid}-liq)`;
  const gold = `url(#${uid}-gold)`;

  return (
    <svg viewBox="0 0 200 300" className={cn("block h-full w-auto overflow-visible", className)} fill="none" aria-hidden>
      <defs>
        <linearGradient id={`${uid}-liq`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={l1} />
          <stop offset="0.55" stopColor={l2} />
          <stop offset="1" stopColor={l3} />
        </linearGradient>
        <linearGradient id={`${uid}-gls`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#fff" stopOpacity="0.4" />
          <stop offset="0.3" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.62" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.2" />
        </linearGradient>
        <linearGradient id={`${uid}-gold`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#F6E3A1" />
          <stop offset="0.45" stopColor={T.champagne} />
          <stop offset="1" stopColor={T.goldDark} />
        </linearGradient>
        <clipPath id={`${uid}-clip`}>
          <path d={spec.body} />
        </clipPath>
      </defs>

      <ellipse cx="100" cy="294" rx="66" ry="4" fill={T.ink} opacity="0.16" />

      <g id={`${uid}-bottle-neck`}>
        {spec.neck && (
          <DPath d={spec.neck} progress={progress} range={[0, 0.3]} fill={liq} fillRange={[0.2, 0.6]} stroke={GOLD} strokeWidth={1} />
        )}
      </g>
      <g id={`${uid}-bottle-body`}>
        <DPath d={spec.body} progress={progress} range={[0, 0.5]} fill={liq} fillRange={[0.25, 0.7]} stroke={GOLD} strokeWidth={1.35} />

        <Fade progress={progress} range={[0.45, 0.9]}>
          <path d={spec.body} fill={`url(#${uid}-gls)`} />
          <g clipPath={`url(#${uid}-clip)`}>
            <rect x={x0 + 12} y={y0 + 12} width="7" height={y1 - y0 - 34} rx="3.5" fill="#fff" opacity="0.32" />
            <rect x={x0 + 24} y={y0 + 24} width="2.4" height={y1 - y0 - 58} rx="1.2" fill="#fff" opacity="0.28" />
          </g>
        </Fade>

        <DPath
          d={spec.body}
          progress={progress}
          range={[0.12, 0.62]}
          stroke={T.ivory}
          strokeWidth={0.65}
          strokeOpacity={0.55}
          transform={`translate(${(0.1 * cx).toFixed(1)} ${(0.1 * cy).toFixed(1)}) scale(0.9)`}
        />
        {spec.extras?.map((d, i) => (
          <DPath key={i} d={d} progress={progress} range={[0.45, 0.85]} stroke={T.ivory} strokeWidth={0.6} strokeOpacity={0.5} />
        ))}
      </g>

      {/* Placa del frasco */}
      <g id={`${uid}-bottle-label`}>
        <DPath
          d={`M${lx} ${ly} h${lw} v${lh} h${-lw} Z`}
          progress={progress}
          range={[0.55, 0.88]}
          fill="#FBF6E9"
          fillRange={[0.8, 1]}
          stroke={GOLD}
          strokeWidth={0.9}
        />
        <DPath d={`M${lx + 9} ${ly + lh * 0.3} H${lx + lw - 9}`} progress={progress} range={[0.7, 0.95]} stroke={GOLD_DARK} strokeWidth={0.7} />
        <DPath
          d={`M${lx + lw / 2} ${ly + lh * 0.46} l5 5 l-5 5 l-5 -5 Z`}
          progress={progress}
          range={[0.75, 1]}
          stroke={GOLD_DARK}
          strokeWidth={0.7}
          fill={GOLD}
          fillRange={[0.95, 1]}
        />
        <DPath d={`M${lx + 9} ${ly + lh * 0.78} H${lx + lw - 9}`} progress={progress} range={[0.7, 0.95]} stroke={GOLD_DARK} strokeWidth={0.7} />
      </g>

      {/* Tapón dorado */}
      <g id={`${uid}-bottle-cap`}>
        {spec.cap.map((d, i) => (
          <DPath
            key={i}
            d={d}
            progress={progress}
            range={[0.38 + i * 0.06, 0.72 + i * 0.05]}
            fill={gold}
            fillRange={[0.7, 1]}
            stroke={GOLD_DARK}
            strokeWidth={0.95}
          />
        ))}
      </g>
    </svg>
  );
}
