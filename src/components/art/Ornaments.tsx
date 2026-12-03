import { useId, useMemo, useRef, type ReactNode } from "react";
import { gsap } from "gsap";
import type { MotionValue } from "motion/react";
import type { FamilyId } from "../../data";
import { useAtelierGsap } from "../../lib/atelier-gsap";
import { ONE } from "../../lib/draw";
import { cn } from "../../utils/cn";
import { DPath, DRect, Fade } from "./DPath";
import { Hummingbird } from "./Hummingbird";
import { NicheScenery, SCENERY_TONES } from "./Scenery";

export type Tone = "light" | "dark";

export const toneColors: Record<Tone, { line: string; bright: string; soft: string }> = {
  light: { line: "#C5A059", bright: "#D4AF37", soft: "#D9BC6A" },
  dark: { line: "#D4AF37", bright: "#E6C770", soft: "#C5A059" },
};

/** Degradado dorado metálico y sereno para trazos principales (filigrana de joyería). */
export function GoldStrokeDefs({ id, tone }: { id: string; tone: Tone }) {
  return (
    <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
      {tone === "light" ? (
        <>
          <stop offset="0" stopColor="#A98228" />
          <stop offset="0.45" stopColor="#E6C770" />
          <stop offset="0.7" stopColor="#C5A059" />
          <stop offset="1" stopColor="#A98228" />
        </>
      ) : (
        <>
          <stop offset="0" stopColor="#F0DC9A" />
          <stop offset="0.5" stopColor="#D4AF37" />
          <stop offset="1" stopColor="#B08A2E" />
        </>
      )}
    </linearGradient>
  );
}

/* ------------------------------------------------------------------ */
/* Micro-divisor editorial: línea — rombo — línea                      */
/* ------------------------------------------------------------------ */
export function Glyph({
  progress = ONE,
  tone = "light",
  className,
  width = 132,
}: {
  progress?: MotionValue<number>;
  tone?: Tone;
  className?: string;
  width?: number;
}) {
  const c = toneColors[tone];
  return (
    <svg viewBox="0 0 132 12" width={width} className={cn("block h-auto", className)} fill="none" aria-hidden>
      <DPath d="M0 6 H52" progress={progress} range={[0, 0.55]} stroke={c.line} strokeWidth={0.7} />
      <DPath d="M80 6 H132" progress={progress} range={[0, 0.55]} stroke={c.line} strokeWidth={0.7} />
      <DPath d="M56 6 l3 3 l-3 3 l-3 -3 Z" progress={progress} range={[0.35, 0.75]} stroke={c.soft} strokeWidth={0.5} />
      <DPath d="M76 6 l3 3 l-3 3 l-3 -3 Z" progress={progress} range={[0.35, 0.75]} stroke={c.soft} strokeWidth={0.5} />
      <DPath d="M66 1 L71 6 L66 11 L61 6 Z" progress={progress} range={[0.4, 0.9]} stroke={c.bright} strokeWidth={0.8} fill={c.bright} />
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* Divisor ornamental simétrico                                         */
/* ------------------------------------------------------------------ */
export function Divider({
  progress = ONE,
  tone = "light",
  className,
}: {
  progress?: MotionValue<number>;
  tone?: Tone;
  className?: string;
}) {
  const c = toneColors[tone];
  return (
    <svg
      viewBox="0 0 560 44"
      className={cn("mx-auto block h-auto w-full max-w-[560px]", className)}
      style={{ aspectRatio: "560 / 44" }}
      fill="none"
      aria-hidden
    >
      <DPath d="M280 6 L298 22 L280 38 L262 22 Z" progress={progress} range={[0, 0.4]} stroke={c.bright} strokeWidth={1} />
      <DPath d="M280 14 L290 22 L280 30 L270 22 Z" progress={progress} range={[0.1, 0.5]} stroke={c.line} strokeWidth={0.8} fill={c.bright} />
      <DPath d="M252 22 H40" progress={progress} range={[0.2, 0.95]} stroke={c.line} strokeWidth={0.8} />
      <DPath d="M308 22 H520" progress={progress} range={[0.2, 0.95]} stroke={c.line} strokeWidth={0.8} />
      <DPath d="M244 14 H132" progress={progress} range={[0.3, 0.95]} stroke={c.soft} strokeWidth={0.55} />
      <DPath d="M244 30 H132" progress={progress} range={[0.3, 0.95]} stroke={c.soft} strokeWidth={0.55} />
      <DPath d="M316 14 H428" progress={progress} range={[0.3, 0.95]} stroke={c.soft} strokeWidth={0.55} />
      <DPath d="M316 30 H428" progress={progress} range={[0.3, 0.95]} stroke={c.soft} strokeWidth={0.55} />
      <DPath d="M236 22 L226 12 M236 22 L226 32" progress={progress} range={[0.5, 0.8]} stroke={c.bright} strokeWidth={0.8} />
      <DPath d="M324 22 L334 12 M324 22 L334 32" progress={progress} range={[0.5, 0.8]} stroke={c.bright} strokeWidth={0.8} />
      <Fade progress={progress} range={[0.8, 1]}>
        <path d="M26 17 L31 22 L26 27 L21 22 Z" fill={c.bright} />
        <path d="M534 17 L539 22 L534 27 L529 22 Z" fill={c.bright} />
      </Fade>
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* Abanico solar                                                        */
/* ------------------------------------------------------------------ */
export function Rays({
  cx,
  cy,
  r1,
  r2,
  a0 = 0,
  a1 = 360,
  count,
  full = false,
  progress,
  stroke,
  strokeWidth = 0.8,
  strokeOpacity = 1,
  range = [0, 1],
  longEvery = 2,
  shortFactor = 0.78,
}: {
  cx: number;
  cy: number;
  r1: number;
  r2: number;
  a0?: number;
  a1?: number;
  count: number;
  full?: boolean;
  progress: MotionValue<number>;
  stroke: string;
  strokeWidth?: number;
  strokeOpacity?: number;
  range?: [number, number];
  longEvery?: number;
  shortFactor?: number;
}) {
  const lines = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => {
        const t = full ? i / count : count === 1 ? 0.5 : i / (count - 1);
        const a = ((a0 + (a1 - a0) * t) * Math.PI) / 180;
        const out = i % longEvery === 0 ? r2 : r1 + (r2 - r1) * shortFactor;
        const f = (n: number) => n.toFixed(1);
        return `M${f(cx + r1 * Math.cos(a))} ${f(cy + r1 * Math.sin(a))} L${f(cx + out * Math.cos(a))} ${f(cy + out * Math.sin(a))}`;
      }),
    [count, full, a0, a1, cx, cy, r1, r2, longEvery, shortFactor]
  );
  const span = range[1] - range[0];
  return (
    <>
      {lines.map((d, i) => {
        const s = range[0] + span * 0.5 * (i / count);
        return (
          <DPath
            key={i}
            d={d}
            progress={progress}
            range={[s, s + span * 0.5]}
            stroke={stroke}
            strokeWidth={strokeWidth}
            strokeOpacity={strokeOpacity}
          />
        );
      })}
    </>
  );
}

const SUNBURST_ACCENT = Array.from({ length: 12 }, (_, i) => {
  const a1 = ((i * 30 + 7) * Math.PI) / 180;
  const a2 = ((i * 30 + 21) * Math.PI) / 180;
  const r = 132;
  const pt = (a: number) => `${(r * Math.cos(a)).toFixed(1)} ${(r * Math.sin(a)).toFixed(1)}`;
  return `M${pt(a1)} A${r} ${r} 0 0 1 ${pt(a2)}`;
});

/** Gran sol Art Deco para fondos (portada, salón de novedades, salvapantallas). */
export function Sunburst({
  progress = ONE,
  tone = "light",
  className,
  rays = 56,
}: {
  progress?: MotionValue<number>;
  tone?: Tone;
  className?: string;
  rays?: number;
}) {
  const c = toneColors[tone];
  const uid = useId().replace(/:/g, "");
  const svgRef = useRef<SVGSVGElement>(null);

  useAtelierGsap(
    svgRef,
    () => {
      const q = gsap.utils.selector(svgRef);
      gsap.to(q(`#${uid}-sunburst-rays`), { rotation: 360, svgOrigin: "0 0", duration: 320, ease: "none", repeat: -1 });
      gsap.to(q(`#${uid}-sunburst-accent`), { rotation: -360, svgOrigin: "0 0", duration: 240, ease: "none", repeat: -1 });
      q(".hb-sunburst-accent-ray").forEach((path, i) => {
        const len = path instanceof SVGPathElement ? path.getTotalLength() : 0;
        gsap.fromTo(
          path,
          { strokeDasharray: len, strokeDashoffset: len },
          { strokeDashoffset: 0, duration: 1.4, delay: 0.15 + i * 0.09, ease: "power1.inOut", repeat: -1, repeatDelay: 1.6 }
        );
      });
    },
    [uid, rays]
  );

  return (
    <svg ref={svgRef} viewBox="-300 -300 600 600" className={cn("block", className)} fill="none" aria-hidden>
      <g id={`${uid}-sunburst-rays`}>
        <Rays cx={0} cy={0} r1={96} r2={290} count={rays} full progress={progress} stroke={c.line} strokeWidth={0.65} strokeOpacity={0.9} range={[0.05, 0.9]} longEvery={2} shortFactor={0.72} />
      </g>
      <g id={`${uid}-sunburst-rings`}>
        <DPath id={`${uid}-sunburst-ring-outer`} d="M0 -90 A90 90 0 1 1 0 90 A90 90 0 1 1 0 -90 Z" progress={progress} range={[0, 0.6]} stroke={c.bright} strokeWidth={0.9} />
        <DPath id={`${uid}-sunburst-ring-inner`} d="M0 -80 A80 80 0 1 1 0 80 A80 80 0 1 1 0 -80 Z" progress={progress} range={[0.1, 0.7]} stroke={c.soft} strokeWidth={0.5} />
        <DPath id={`${uid}-sunburst-ring-frame`} d="M0 -294 A294 294 0 1 1 0 294 A294 294 0 1 1 0 -294 Z" progress={progress} range={[0.3, 1]} stroke={c.soft} strokeWidth={0.5} strokeOpacity={0.7} />
      </g>
      <g
        id={`${uid}-sunburst-accent`}
        stroke={c.bright}
        strokeWidth={0.45}
        strokeOpacity={0.55}
        strokeLinecap="round"
      >
        {SUNBURST_ACCENT.map((d, i) => (
          <path key={i} className="hb-sunburst-accent-ray" d={d} />
        ))}
      </g>
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* Hornacina en arco escalonado                                         */
/* ------------------------------------------------------------------ */
const WISPS = [
  "M150 128 C132 104 170 90 150 64 S134 38 150 20",
  "M146 130 C120 110 156 84 128 60 S140 36 124 22",
  "M156 130 C180 108 142 86 172 62 S160 36 178 22",
];

export function Niche({
  progress = ONE,
  tone = "light",
  wisps = false,
  rays = true,
  scenery,
  className,
  children,
}: {
  progress?: MotionValue<number>;
  tone?: Tone;
  wisps?: boolean;
  rays?: boolean;
  scenery?: FamilyId;
  className?: string;
  children?: ReactNode;
}) {
  const c = toneColors[tone];
  const uid = useId().replace(/:/g, "");
  const rootRef = useRef<HTMLDivElement>(null);
  const accent = scenery ? SCENERY_TONES[scenery].accent : c.soft;

  useAtelierGsap(
    rootRef,
    () => {
      gsap.utils.selector(rootRef)(".hb-wisp").forEach((path, i) => {
        gsap.fromTo(
          path,
          { strokeDashoffset: 1, opacity: 0 },
          { strokeDashoffset: -1, opacity: 0.85, duration: 3.4, delay: i * 2.3, ease: "sine.inOut", repeat: -1, repeatDelay: 3.6 }
        );
      });
    },
    [uid, wisps]
  );

  return (
    <div ref={rootRef} className={cn("relative aspect-[3/4] w-full", className)}>
      <svg viewBox="0 0 300 400" className="absolute inset-0 h-full w-full" fill="none" aria-hidden>
        <defs>
          <clipPath id={`${uid}-c`}>
            <path d="M36 372 V150 A114 114 0 0 1 264 150 V372 Z" />
          </clipPath>
          <GoldStrokeDefs id={`${uid}-sg`} tone={tone} />
          <linearGradient id={`${uid}-g`} x1="0" y1="0" x2="0" y2="1">
            {tone === "light" ? (
              <>
                <stop offset="0" stopColor="#F3EFE6" stopOpacity="0.95" />
                <stop offset="1" stopColor="#EAE3D2" stopOpacity="0.75" />
              </>
            ) : (
              <>
                <stop offset="0" stopColor="#D4AF37" stopOpacity="0.10" />
                <stop offset="1" stopColor="#D4AF37" stopOpacity="0.02" />
              </>
            )}
          </linearGradient>
          <radialGradient id={`${uid}-aura`} cx="0.5" cy="0.44" r="0.62">
            <stop offset="0" stopColor={accent} stopOpacity="0.5" />
            <stop offset="0.62" stopColor={accent} stopOpacity="0.16" />
            <stop offset="1" stopColor={accent} stopOpacity="0" />
          </radialGradient>
        </defs>
        <Fade progress={progress} range={[0.4, 1]}>
          <path d="M24 380 V150 A126 126 0 0 1 276 150 V380 Z" fill={`url(#${uid}-g)`} />
        </Fade>
        {rays && (
          <g id={`${uid}-niche-rays`} clipPath={`url(#${uid}-c)`}>
            <Rays cx={150} cy={340} r1={64} r2={330} a0={-170} a1={-10} count={17} progress={progress} stroke={c.soft} strokeWidth={0.6} strokeOpacity={0.5} range={[0.35, 1]} shortFactor={0.7} />
          </g>
        )}
        {scenery && (
          <Fade progress={progress} range={[0.1, 0.7]}>
            <ellipse cx="150" cy="208" rx="128" ry="152" fill={`url(#${uid}-aura)`} />
          </Fade>
        )}
        {scenery && (
          <g clipPath={`url(#${uid}-c)`}>
            <NicheScenery family={scenery} tone={tone} progress={progress} />
          </g>
        )}
        <g id={`${uid}-niche-arches`}>
          <DPath d="M12 392 V150 A138 138 0 0 1 288 150 V392" progress={progress} range={[0, 0.55]} stroke={`url(#${uid}-sg)`} strokeWidth={1.1} />
          <DPath d="M24 380 V150 A126 126 0 0 1 276 150 V380" progress={progress} range={[0.1, 0.65]} stroke={c.line} strokeWidth={0.75} />
          <DPath d="M36 372 V150 A114 114 0 0 1 264 150 V372" progress={progress} range={[0.2, 0.75]} stroke={c.soft} strokeWidth={0.5} />
        </g>
        <DPath d="M150 0 L160 12 L150 24 L140 12 Z" progress={progress} range={[0.5, 0.75]} stroke={c.bright} strokeWidth={0.9} fill={c.bright} />
        <DPath d="M2 394 H298" progress={progress} range={[0.3, 0.8]} stroke={`url(#${uid}-sg)`} strokeWidth={1.1} />
        <DPath d="M12 386 H288" progress={progress} range={[0.4, 0.85]} stroke={c.line} strokeWidth={0.6} />
        <DPath d="M24 380 H276" progress={progress} range={[0.45, 0.9]} stroke={c.soft} strokeWidth={0.45} />
      </svg>
      {wisps && (
        <svg viewBox="0 0 300 400" className="pointer-events-none absolute inset-0 h-full w-full" fill="none" aria-hidden>
          {WISPS.map((w, i) => (
            <path
              key={i}
              className="hb-wisp"
              pathLength={1}
              d={w}
              stroke={c.bright}
              strokeWidth={1}
              strokeLinecap="round"
            />
          ))}
        </svg>
      )}
      <div className="absolute inset-x-[15%] bottom-[7%] top-[16%] flex items-end justify-center">{children}</div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Marco ornamental con esquineros                                      */
/* ------------------------------------------------------------------ */
function Corner({
  progress,
  color,
  flipX,
  flipY,
  size,
}: {
  progress: MotionValue<number>;
  color: string;
  flipX?: boolean;
  flipY?: boolean;
  size: number;
}) {
  const pos = cn("absolute", flipX ? "right-px" : "left-px", flipY ? "bottom-px" : "top-px");
  return (
    <svg
      viewBox="0 0 32 32"
      width={size}
      height={size}
      className={pos}
      style={{ transform: `scale(${flipX ? -1 : 1}, ${flipY ? -1 : 1})` }}
      fill="none"
      aria-hidden
    >
      <DPath d="M0 28 V0 H28" progress={progress} range={[0.35, 0.7]} stroke={color} strokeWidth={1.5} linecap="square" />
      <DPath d="M6 22 V6 H22" progress={progress} range={[0.45, 0.8]} stroke={color} strokeWidth={0.85} />
      <DPath d="M0 0 L6 6" progress={progress} range={[0.5, 0.85]} stroke={color} strokeWidth={0.85} />
      <Fade progress={progress} range={[0.78, 1]}>
        <path d="M13 10 L16 13 L13 16 L10 13 Z" fill={color} />
      </Fade>
    </svg>
  );
}

export function DecoFrame({
  progress = ONE,
  tone = "light",
  className,
  children,
  inner = true,
  corners = true,
  cornerSize = 30,
}: {
  progress?: MotionValue<number>;
  tone?: Tone;
  className?: string;
  children?: ReactNode;
  inner?: boolean;
  corners?: boolean;
  cornerSize?: number;
}) {
  const c = toneColors[tone];
  const uid = useId().replace(/:/g, "");
  return (
    <div className={cn("relative", className)}>
      {children}
      <svg
        className="pointer-events-none absolute inset-[1px] h-[calc(100%-2px)] w-[calc(100%-2px)] overflow-visible"
        aria-hidden
      >
        <defs>
          <GoldStrokeDefs id={`${uid}-fg`} tone={tone} />
        </defs>
        <DRect progress={progress} range={[0, 0.65]} stroke={`url(#${uid}-fg)`} strokeWidth={1} />
      </svg>
      {inner && (
        <svg
          className="pointer-events-none absolute inset-[7px] h-[calc(100%-14px)] w-[calc(100%-14px)] overflow-visible"
          aria-hidden
        >
          <DRect progress={progress} range={[0.15, 0.8]} stroke={c.soft} strokeWidth={0.5} strokeOpacity={0.75} />
        </svg>
      )}
      {corners && (
        <div className="pointer-events-none absolute inset-0" aria-hidden>
          <Corner progress={progress} color={c.bright} size={cornerSize} />
          <Corner progress={progress} color={c.bright} size={cornerSize} flipX />
          <Corner progress={progress} color={c.bright} size={cornerSize} flipY />
          <Corner progress={progress} color={c.bright} size={cornerSize} flipX flipY />
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Sello de la casa                                                     */
/* ------------------------------------------------------------------ */
export function Seal({
  progress = ONE,
  tone = "light",
  className,
}: {
  progress?: MotionValue<number>;
  tone?: Tone;
  className?: string;
}) {
  const c = toneColors[tone];
  return (
    <div className={cn("relative aspect-square", className)}>
      <svg viewBox="-100 -100 200 200" className="absolute inset-0 h-full w-full" fill="none" aria-hidden>
        <DPath d="M0 -96 A96 96 0 1 1 0 96 A96 96 0 1 1 0 -96 Z" progress={progress} range={[0, 0.6]} stroke={c.bright} strokeWidth={1} />
        <DPath d="M0 -88 A88 88 0 1 1 0 88 A88 88 0 1 1 0 -88 Z" progress={progress} range={[0.1, 0.7]} stroke={c.line} strokeWidth={0.6} />
        <Rays cx={0} cy={0} r1={72} r2={84} count={48} full progress={progress} stroke={c.soft} strokeWidth={0.5} range={[0.3, 1]} longEvery={2} shortFactor={0.6} />
        <DPath d="M0 -66 A66 66 0 1 1 0 66 A66 66 0 1 1 0 -66 Z" progress={progress} range={[0.2, 0.8]} stroke={c.line} strokeWidth={0.7} />
      </svg>
      <div className="hb-interactive absolute inset-[22%] flex items-center justify-center">
        <Hummingbird progress={progress} pose="hover" beat="calm" sparkle glow className="h-full w-full" strokeWidth={1.1} />
      </div>
    </div>
  );
}
