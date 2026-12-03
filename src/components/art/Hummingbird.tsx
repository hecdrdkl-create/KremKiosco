import { useId, useRef } from "react";
import { gsap } from "gsap";
import type { MotionValue } from "motion/react";
import { useAtelierGsap } from "../../lib/atelier-gsap";
import { ONE } from "../../lib/draw";
import { cn } from "../../utils/cn";
import { DPath, Fade } from "./DPath";
import {
  GOLD,
  HB_AIR_TRAILS,
  HB_BEAK,
  HB_BEAK_RIDGE,
  HB_BODY,
  HB_CROWN,
  HB_EYE,
  HB_EYE_GLINT,
  HB_FAR_TIP,
  HB_FAR_WING,
  HB_FEET,
  HB_FILIGREE_BODY,
  HB_FILIGREE_FAR,
  HB_FILIGREE_NEAR,
  HB_GHOST_FAR,
  HB_GHOST_NEAR,
  HB_GORGET,
  HB_HEAD,
  HB_NEAR_TIP,
  HB_NEAR_WING,
  HB_PERCHED_FAR_WING,
  HB_PERCHED_NEAR_WING,
  HB_PERCH_BRANCH,
  HB_SPARKLES,
  HB_TAIL,
  HB_TAIL_LINES,
  HB_VIEWBOX,
  type Facet,
} from "./hummingbird-data";

export type HummingbirdPose = "hover" | "perched" | "gliding" | "seal";
export type HummingbirdBeat = "calm" | "vivid" | "frenzy";

interface Props {
  /** Progreso de dibujo 0-1. Sin él, el colibrí aparece completo. */
  progress?: MotionValue<number>;
  /** Actitud del colibrí: suspendido, posado con alas plegadas, planeando o sello. */
  pose?: HummingbirdPose;
  /** Orientación del pico. */
  direction?: "left" | "right";
  /** Destellos romboidales alrededor (para momentos de vuelo o néctar). */
  sparkle?: boolean;
  /** Muestra una filigrana dorada bajo sus garras cuando está posado por sí solo. */
  perch?: boolean;
  /** Compatibilidad: `flutter={false}` equivale a `pose="seal"` si no se pasa `pose`. */
  flutter?: boolean;
  /** Ritmo del latido de alas. */
  beat?: HummingbirdBeat;
  /** Halo esmeralda pulsante tras el ave. */
  glow?: boolean;
  /** Estelas de aire tras las alas. */
  flow?: boolean;
  /** Color de acento de la familia olfativa: tiñe el halo y la gorguera. */
  accent?: string;
  strokeWidth?: number;
  className?: string;
  title?: string;
}

const BEAT_MS: Record<HummingbirdBeat, string> = {
  calm: "1.25s",
  vivid: "0.66s",
  frenzy: "0.4s",
};

function Group({
  facets,
  window: [a, b],
  progress,
  strokeWidth,
  iridescent = false,
  indices,
}: {
  facets: Facet[];
  window: [number, number];
  progress: MotionValue<number>;
  strokeWidth: number;
  iridescent?: boolean;
  indices?: number[];
}) {
  const list = indices ? indices.map((i) => ({ f: facets[i], i })).filter((x) => x.f) : facets.map((f, i) => ({ f, i }));
  const n = facets.length;
  return (
    <>
      {list.map(({ f, i }) => {
        const span = b - a;
        const s = a + span * 0.55 * (i / n);
        const e = s + span * 0.45;
        return (
          <DPath
            key={i}
            d={f.d}
            progress={progress}
            range={[s, e]}
            fillRange={[s + (e - s) * 0.55, Math.min(1, e + 0.05)]}
            fill={f.fill}
            stroke={GOLD}
            strokeWidth={strokeWidth}
            className={iridescent && f.shimmer ? "hb-irid" : undefined}
          />
        );
      })}
    </>
  );
}

function Filigree({
  lines,
  progress,
  strokeWidth,
  range = [0.55, 0.95],
  opacity = 0.6,
}: {
  lines: string[];
  progress: MotionValue<number>;
  strokeWidth: number;
  range?: [number, number];
  opacity?: number;
}) {
  return (
    <>
      {lines.map((d, i) => (
        <DPath
          key={i}
          d={d}
          progress={progress}
          range={[range[0] + i * 0.04, range[1]]}
          stroke="#E9CE7E"
          strokeWidth={strokeWidth * 0.45}
          strokeOpacity={opacity}
        />
      ))}
    </>
  );
}

/** Colibrí esmeralda facetado — edición joya con vuelo vivo. */
export function Hummingbird({
  progress = ONE,
  pose,
  direction = "left",
  sparkle = false,
  perch = false,
  flutter = true,
  beat = "vivid",
  glow = false,
  flow = false,
  accent,
  strokeWidth = 0.8,
  className,
  title,
}: Props) {
  const uid = useId().replace(/:/g, "");
  const svgRef = useRef<SVGSVGElement>(null);
  const activePose: HummingbirdPose = pose ?? (flutter ? "hover" : "seal");
  const isPerched = activePose === "perched";
  const isAnimated = activePose !== "seal";
  const isFlying = activePose === "hover" || activePose === "gliding";
  const beatVar = activePose === "gliding" ? "1.15s" : activePose === "seal" ? "1.4s" : BEAT_MS[beat];
  const showGlow = glow || activePose === "hover";
  const showFlow = flow || activePose === "gliding";

  useAtelierGsap(
    svgRef,
    () => {
      if (!isAnimated) return;
      const q = gsap.utils.selector(svgRef);
      const near = q(`#${uid}-hummingbird-wings-near`);
      const far = q(`#${uid}-hummingbird-wings-far`);
      const tail = q(`#${uid}-hummingbird-tail`);
      gsap.to(near, { rotation: 2.4, svgOrigin: "134 102", duration: 1.9, ease: "sine.inOut", yoyo: true, repeat: -1 });
      gsap.to(far, { rotation: -2.1, svgOrigin: "120 96", duration: 2.3, ease: "sine.inOut", yoyo: true, repeat: -1 });
      if (tail.length) {
        gsap.to(tail, { rotation: 1.6, svgOrigin: "182 168", duration: 3.1, ease: "sine.inOut", yoyo: true, repeat: -1 });
      }
    },
    [uid, activePose]
  );

  const allHover = [...HB_FAR_WING, ...HB_TAIL, ...HB_BODY, ...HB_NEAR_WING, ...HB_HEAD, ...HB_CROWN];
  const allPerched = [...HB_PERCHED_FAR_WING, ...HB_TAIL, ...HB_BODY, ...HB_PERCHED_NEAR_WING, ...HB_HEAD, ...HB_CROWN];
  const silhouette = isPerched ? allPerched : allHover;

  const farWingClass =
    activePose === "gliding"
      ? "hb-wing-glide-far"
      : activePose === "hover"
        ? "hb-wing-far hb-wing-hover-react"
        : activePose === "perched"
          ? "hb-perch-wing-far"
          : "hb-seal-wing-far";

  const nearWingClass =
    activePose === "gliding"
      ? "hb-wing-glide"
      : activePose === "hover"
        ? "hb-wing-near hb-wing-hover-react"
        : activePose === "perched"
          ? "hb-perch-wing"
          : "hb-seal-wing-near";

  const nearBase = HB_NEAR_WING.map((_, i) => i).filter((i) => !HB_NEAR_TIP.includes(i));
  const farBase = HB_FAR_WING.map((_, i) => i).filter((i) => !HB_FAR_TIP.includes(i));

  const headAndBeak = (
    <g id={`${uid}-hummingbird-head`} className={isPerched ? "hb-perch-head" : isAnimated ? "hb-head-hover" : undefined}>
      <g className={isFlying ? "hb-head-peek" : undefined}>
        <Group facets={HB_HEAD} window={[0.08, 0.4]} progress={progress} strokeWidth={strokeWidth} iridescent={isAnimated} />
        <Group facets={HB_CROWN} window={[0.3, 0.55]} progress={progress} strokeWidth={strokeWidth * 0.7} iridescent={isAnimated} />
        <g id={`${uid}-hummingbird-beak`}>
          <Group facets={HB_BEAK} window={[0, 0.28]} progress={progress} strokeWidth={strokeWidth} />
          {/* arista de luz del pico */}
          <DPath d={HB_BEAK_RIDGE} progress={progress} range={[0.2, 0.5]} stroke="#FFF6D8" strokeWidth={strokeWidth * 0.5} strokeOpacity={0.85} className={isAnimated ? "hb-beak-glint" : undefined} />
        </g>
        {/* gorguera iridiscente */}
        <DPath
          id={`${uid}-hummingbird-gorget`}
          d={HB_GORGET}
          progress={progress}
          range={[0.35, 0.62]}
          fill={`url(#${uid}-gorget)`}
          fillRange={[0.5, 0.8]}
          stroke="#E9CE7E"
          strokeWidth={strokeWidth * 0.55}
          strokeOpacity={0.8}
          className={isAnimated ? "hb-gorget" : undefined}
        />
        <Fade progress={progress} range={[0.82, 1]}>
          <g className={isAnimated ? "hb-eye-blink" : undefined}>
            <circle cx={HB_EYE.cx - 0.6} cy={HB_EYE.cy + 0.7} r={HB_EYE.r + 0.9} fill="none" stroke={GOLD} strokeWidth={strokeWidth * 0.55} opacity={0.75} />
            <circle cx={HB_EYE.cx} cy={HB_EYE.cy} r={HB_EYE.r} fill="#FAF7F2" stroke={GOLD} strokeWidth={strokeWidth * 0.9} />
            <circle cx={HB_EYE.cx} cy={HB_EYE.cy} r={1.55} fill="#1c160d" />
            <circle cx={HB_EYE.cx} cy={HB_EYE.cy} r={2.15} fill="none" stroke="#0D9488" strokeWidth={0.5} opacity={0.7} />
            <circle className={isAnimated ? "hb-eye-glint" : undefined} cx={HB_EYE_GLINT.cx} cy={HB_EYE_GLINT.cy} r={HB_EYE_GLINT.r} fill="#FFFFFF" />
          </g>
        </Fade>
      </g>
    </g>
  );

  const flyingWings = (
    <>
      {/* fantasma de desenfoque del ala lejana */}
      <Fade progress={progress} range={[0.6, 0.95]}>
        <path d={HB_GHOST_FAR} fill="#0D9488" opacity={0} className={isAnimated ? "hb-ghost-far" : undefined} />
      </Fade>
      <g id={`${uid}-hummingbird-wings-far`}>
        <g className={farWingClass}>
          <g>
            <Group facets={HB_FAR_WING} indices={farBase} window={[0.6, 0.96]} progress={progress} strokeWidth={strokeWidth} iridescent={isAnimated} />
          </g>
          <g className={isAnimated ? "hb-wing-tip-far" : undefined}>
            <Group facets={HB_FAR_WING} indices={HB_FAR_TIP} window={[0.6, 0.96]} progress={progress} strokeWidth={strokeWidth} iridescent={isAnimated} />
          </g>
          <Filigree lines={HB_FILIGREE_FAR} progress={progress} strokeWidth={strokeWidth} />
        </g>
      </g>
      <g id={`${uid}-hummingbird-tail`}>
        <g className={isAnimated ? "hb-tail" : undefined}>
          <Group facets={HB_TAIL} window={[0.45, 0.72]} progress={progress} strokeWidth={strokeWidth} />
          <Filigree lines={HB_TAIL_LINES} progress={progress} strokeWidth={strokeWidth} opacity={0.5} />
        </g>
      </g>
      <g id={`${uid}-hummingbird-body`} className={isFlying ? "hb-breathe-body" : undefined}>
        <Group facets={HB_BODY} window={[0.25, 0.6]} progress={progress} strokeWidth={strokeWidth} iridescent={isAnimated} />
      </g>
      <Filigree lines={HB_FILIGREE_BODY} progress={progress} strokeWidth={strokeWidth} opacity={0.45} />
      {/* fantasma del ala cercana */}
      <Fade progress={progress} range={[0.55, 0.9]}>
        <path d={HB_GHOST_NEAR} fill="#10B981" opacity={0} className={isAnimated ? "hb-ghost-near" : undefined} />
      </Fade>
      <g id={`${uid}-hummingbird-wings-near`}>
        <g className={nearWingClass}>
          <g>
            <Group facets={HB_NEAR_WING} indices={nearBase} window={[0.5, 0.92]} progress={progress} strokeWidth={strokeWidth} iridescent={isAnimated} />
          </g>
          <g className={isAnimated ? "hb-wing-tip-near" : undefined}>
            <Group facets={HB_NEAR_WING} indices={HB_NEAR_TIP} window={[0.5, 0.92]} progress={progress} strokeWidth={strokeWidth} iridescent={isAnimated} />
          </g>
          <Filigree lines={HB_FILIGREE_NEAR} progress={progress} strokeWidth={strokeWidth} />
        </g>
      </g>
      {headAndBeak}
    </>
  );

  const perchedBody = (
    <>
      {perch &&
        HB_PERCH_BRANCH.map((d, i) => (
          <DPath
            key={i}
            d={d}
            progress={progress}
            range={[0.25 + i * 0.1, 0.72 + i * 0.08]}
            stroke={GOLD}
            strokeWidth={strokeWidth * 1.15}
            fill={i > 0 ? GOLD : "none"}
          />
        ))}
      {HB_FEET.map((d, i) => (
        <DPath key={i} d={d} progress={progress} range={[0.45, 0.85]} stroke="#B8924A" strokeWidth={strokeWidth * 1.45} />
      ))}
      <g className="hb-perch-body">
        <g id={`${uid}-hummingbird-wings-far`}>
          <g className={farWingClass}>
            <Group facets={HB_PERCHED_FAR_WING} window={[0.55, 0.92]} progress={progress} strokeWidth={strokeWidth} />
          </g>
        </g>
        <g id={`${uid}-hummingbird-tail`}>
          <g className="hb-perch-tail">
            <Group facets={HB_TAIL} window={[0.42, 0.72]} progress={progress} strokeWidth={strokeWidth} />
            <Filigree lines={HB_TAIL_LINES} progress={progress} strokeWidth={strokeWidth} opacity={0.5} />
          </g>
        </g>
        <g id={`${uid}-hummingbird-body`}>
          <Group facets={HB_BODY} window={[0.22, 0.58]} progress={progress} strokeWidth={strokeWidth} iridescent />
        </g>
        <Filigree lines={HB_FILIGREE_BODY} progress={progress} strokeWidth={strokeWidth} opacity={0.45} />
        <g id={`${uid}-hummingbird-wings-near`}>
          <g className={nearWingClass}>
            <Group facets={HB_PERCHED_NEAR_WING} window={[0.48, 0.9]} progress={progress} strokeWidth={strokeWidth} iridescent />
          </g>
        </g>
        {headAndBeak}
      </g>
    </>
  );

  return (
    <svg
      ref={svgRef}
      viewBox={HB_VIEWBOX}
      className={cn("hb-crisp block overflow-visible", className)}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      fill="none"
      style={{ ["--hb-beat" as string]: beatVar, ["--hb-accent" as string]: accent ?? "#10B981" }}
    >
      <defs>
        <radialGradient id={`${uid}-glow`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="var(--hb-accent, #10B981)" stopOpacity="0.4" />
          <stop offset="0.55" stopColor="var(--hb-accent, #0D9488)" stopOpacity="0.16" />
          <stop offset="1" stopColor="var(--hb-accent, #0D9488)" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${uid}-accent`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="var(--hb-accent, #34D399)" stopOpacity="0.5" />
          <stop offset="1" stopColor="var(--hb-accent, #34D399)" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${uid}-gorget`} cx="0.38" cy="0.32" r="0.9">
          <stop offset="0" stopColor="#D8FFF0" />
          <stop offset="0.28" stopColor="#34D399" />
          <stop offset="0.58" stopColor="#0D9488" />
          <stop offset="0.85" stopColor="#046307" />
          <stop offset="1" stopColor="#064E3B" />
        </radialGradient>
        <linearGradient id={`${uid}-toplight`} x1="0" y1="0" x2="0.55" y2="1">
          <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.5" />
          <stop offset="0.45" stopColor="#FFFFFF" stopOpacity="0.06" />
          <stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`${uid}-shade`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#02170F" stopOpacity="0" />
          <stop offset="0.6" stopColor="#02170F" stopOpacity="0.08" />
          <stop offset="1" stopColor="#02170F" stopOpacity="0.32" />
        </linearGradient>
        <linearGradient id={`${uid}-sheen`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#FFFFFF" stopOpacity="0" />
          <stop offset="0.42" stopColor="#FFF6D8" stopOpacity="0" />
          <stop offset="0.5" stopColor="#FFF6D8" stopOpacity="0.85" />
          <stop offset="0.58" stopColor="#FFFFFF" stopOpacity="0" />
          <stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
        <clipPath id={`${uid}-clip`}>
          {silhouette.map((f, i) => (
            <path key={i} d={f.d} />
          ))}
        </clipPath>
      </defs>

      <g transform={direction === "right" ? "translate(240 0) scale(-1 1)" : undefined}>
        {showGlow && (
          <Fade progress={progress} range={[0.5, 1]}>
            <ellipse cx="122" cy="112" rx="118" ry="104" fill={`url(#${uid}-glow)`} className={isAnimated ? "hb-glow-pulse" : undefined} opacity={0.4} />
          </Fade>
        )}

        {showFlow && isFlying && (
          <Fade progress={progress} range={[0.6, 1]}>
            <g stroke="#E6C770" strokeWidth={strokeWidth * 0.7} strokeLinecap="round" fill="none" opacity={0.7}>
              {HB_AIR_TRAILS.map((d, i) => (
                <path key={i} d={d} className="hb-airflow" style={{ animationDelay: `${i * -0.38}s` }} />
              ))}
            </g>
          </Fade>
        )}

        <g className={isFlying ? "hb-bob" : undefined}>
          <g className={isFlying ? (activePose === "gliding" ? "hb-pitch-fast" : "hb-pitch") : undefined}>
            {isPerched ? perchedBody : flyingWings}

            {/* luz volumétrica sobre el plumaje */}
            <Fade progress={progress} range={[0.55, 1]}>
              <g clipPath={`url(#${uid}-clip)`} pointerEvents="none">
                <rect x="0" y="0" width="240" height="226" fill={`url(#${uid}-toplight)`} />
                <rect x="0" y="0" width="240" height="226" fill={`url(#${uid}-shade)`} />
                {accent && (
                  <ellipse cx="150" cy="152" rx="96" ry="84" fill={`url(#${uid}-accent)`} opacity={0.32} className={isAnimated ? "hb-gorget" : undefined} />
                )}
                {isAnimated && (
                  <rect x="-40" y="-30" width="90" height="290" fill={`url(#${uid}-sheen)`} className="hb-sheen-sweep" />
                )}
              </g>
            </Fade>
          </g>
        </g>

        {sparkle && (
          <Fade progress={progress} range={[0.75, 1]}>
            {HB_SPARKLES.map((sp, i) => (
              <g key={i} className="hb-sparkle" style={{ animationDelay: sp.delay, animationDuration: `${3 + (i % 4) * 0.45}s` }}>
                {sp.star ? (
                  <path
                    d={`M${sp.cx} ${sp.cy - sp.s * 1.5} Q${sp.cx + sp.s * 0.18} ${sp.cy - sp.s * 0.18} ${sp.cx + sp.s * 1.5} ${sp.cy} Q${sp.cx + sp.s * 0.18} ${sp.cy + sp.s * 0.18} ${sp.cx} ${sp.cy + sp.s * 1.5} Q${sp.cx - sp.s * 0.18} ${sp.cy + sp.s * 0.18} ${sp.cx - sp.s * 1.5} ${sp.cy} Q${sp.cx - sp.s * 0.18} ${sp.cy - sp.s * 0.18} ${sp.cx} ${sp.cy - sp.s * 1.5} Z`}
                    fill="#F3DF9E"
                  />
                ) : (
                  <path
                    d={`M${sp.cx} ${sp.cy - sp.s} L${sp.cx + sp.s * 0.42} ${sp.cy - sp.s * 0.42} L${sp.cx + sp.s} ${sp.cy} L${sp.cx + sp.s * 0.42} ${sp.cy + sp.s * 0.42} L${sp.cx} ${sp.cy + sp.s} L${sp.cx - sp.s * 0.42} ${sp.cy + sp.s * 0.42} L${sp.cx - sp.s} ${sp.cy} L${sp.cx - sp.s * 0.42} ${sp.cy - sp.s * 0.42} Z`}
                    fill="#E6C770"
                  />
                )}
                <circle cx={sp.cx} cy={sp.cy} r={sp.s * 0.22} fill="#FFFBEA" />
              </g>
            ))}
          </Fade>
        )}
      </g>
    </svg>
  );
}
