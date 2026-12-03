import { useMemo } from "react";
import type { FamilyId } from "../../data";
import { T } from "../../lib/tokens";

/**
 * Partículas ambientales vivas por universo olfativo.
 * Se renderizan dentro del SVG de la escenografía (heredan su viewBox y clip),
 * con animaciones CSS definidas en index.css (hb-rise / hb-fall / hb-twinkle /
 * hb-smoke / hb-sway / hb-shimmer). Todo se desactiva con prefers-reduced-motion.
 */

type Kind = "rise" | "fall" | "twinkle" | "bubble" | "smoke";

interface Particle {
  kind: Kind;
  x: number;
  y: number;
  s: number;
  color: string;
  dur: number;
  del: number;
  mx: number;
  rise: number;
  rot: number;
  mo: number;
  shape: "circle" | "diamond" | "star" | "petal" | "leaf" | "ring";
}

/** PRNG determinista (mulberry32) para que la lluvia no cambie en cada render. */
function makeRng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface FamilyPalette {
  /** Colores de partículas (ciclo). */
  colors: string[];
  /** Tipos dominantes y acentos. */
  rise: Kind;
  accent: Kind;
  shapes: Particle["shape"][];
  accentShapes: Particle["shape"][];
  count: number;
  accentCount: number;
}

const PALETTES: Record<FamilyId, FamilyPalette> = {
  floral: {
    colors: ["#E7A0B4", "#F2B7C6", "#F5E5D2", "#D97394"],
    rise: "rise",
    accent: "fall",
    shapes: ["circle"],
    accentShapes: ["petal"],
    count: 9,
    accentCount: 7,
  },
  amaderada: {
    colors: ["#C5A059", "#A8803F", "#7A5A34", "#E4C98A"],
    rise: "rise",
    accent: "fall",
    shapes: ["circle"],
    accentShapes: ["leaf"],
    count: 10,
    accentCount: 5,
  },
  fresca: {
    colors: ["#FFFFFF", "#D9F1F6", "#8CC9DD", "#EAF8FA"],
    rise: "bubble",
    accent: "twinkle",
    shapes: ["ring"],
    accentShapes: ["star", "diamond"],
    count: 11,
    accentCount: 6,
  },
  ambar: {
    colors: ["#FFF0BE", "#F7CE70", "#D99538", "#E9AE5C"],
    rise: "rise",
    accent: "twinkle",
    shapes: ["circle"],
    accentShapes: ["star", "diamond"],
    count: 10,
    accentCount: 7,
  },
  citrica: {
    colors: ["#FFF6CF", "#FFE9A3", "#F2B93B", "#FFF3C4"],
    rise: "rise",
    accent: "twinkle",
    shapes: ["circle"],
    accentShapes: ["diamond", "star"],
    count: 9,
    accentCount: 6,
  },
  oud: {
    colors: ["#B49AD0", "#D9B9E8", "#A77A45", "#E0B45C"],
    rise: "smoke",
    accent: "rise",
    shapes: ["circle"],
    accentShapes: ["circle"],
    count: 6,
    accentCount: 7,
  },
  gourmand: {
    colors: ["#F3DF9E", "#E7B85C", "#FFF6D8", "#D8A960"],
    rise: "rise",
    accent: "twinkle",
    shapes: ["circle"],
    accentShapes: ["diamond", "star"],
    count: 9,
    accentCount: 6,
  },
  especiada: {
    colors: ["#D97A2B", "#F2C45A", "#B35422", "#E8B173"],
    rise: "rise",
    accent: "twinkle",
    shapes: ["circle"],
    accentShapes: ["diamond"],
    count: 10,
    accentCount: 5,
  },
  almizclada: {
    colors: ["#FFFFFF", "#D6CFE6", "#B7AECB", "#EDECF5"],
    rise: "rise",
    accent: "twinkle",
    shapes: ["circle"],
    accentShapes: ["star"],
    count: 8,
    accentCount: 5,
  },
  cuero: {
    colors: ["#B99A70", "#98704A", "#D9C7A5", "#7A5230"],
    rise: "smoke",
    accent: "rise",
    shapes: ["circle"],
    accentShapes: ["circle"],
    count: 6,
    accentCount: 6,
  },
};

function buildParticles(family: FamilyId, width: number, height: number, seed: number): Particle[] {
  const p = PALETTES[family];
  const rnd = makeRng(seed * 2654435761 + family.length * 97 + 1);
  const out: Particle[] = [];
  const pick = <T,>(arr: T[]) => arr[Math.floor(rnd() * arr.length)];

  const push = (kind: Kind, shape: Particle["shape"], i: number) => {
    const color = p.colors[i % p.colors.length];
    const base: Particle = {
      kind,
      shape,
      x: rnd() * width,
      y: height * (0.35 + rnd() * 0.6),
      s: 0,
      color,
      dur: 0,
      del: -rnd() * 12,
      mx: (rnd() - 0.5) * 26,
      rise: 0,
      rot: (rnd() - 0.5) * 260,
      mo: 0.5 + rnd() * 0.4,
    };

    switch (kind) {
      case "fall":
        base.s = 2.4 + rnd() * 2.6;
        base.dur = 8 + rnd() * 7;
        base.rise = height * (0.5 + rnd() * 0.4);
        base.y = height * (0.05 + rnd() * 0.3);
        break;
      case "bubble":
        base.s = 1.6 + rnd() * 3.2;
        base.dur = 6 + rnd() * 6;
        base.rise = height * (0.4 + rnd() * 0.45);
        base.y = height * (0.55 + rnd() * 0.4);
        break;
      case "smoke":
        base.s = 6 + rnd() * 9;
        base.dur = 9 + rnd() * 7;
        base.rise = height * (0.5 + rnd() * 0.4);
        base.y = height * (0.6 + rnd() * 0.35);
        base.mo = 0.28 + rnd() * 0.22;
        break;
      case "twinkle":
        base.s = 2 + rnd() * 3;
        base.dur = 2.8 + rnd() * 3.4;
        base.y = height * (0.12 + rnd() * 0.6);
        break;
      default: // rise
        base.s = 1.2 + rnd() * 2.4;
        base.dur = 6 + rnd() * 6;
        base.rise = height * (0.35 + rnd() * 0.4);
        base.y = height * (0.5 + rnd() * 0.45);
        break;
    }
    out.push(base);
  };

  // Densidad recortada ~35 %: bastaba con ~16 partículas por escena para leer
  // la atmósfera; cada una es un SVG animado en bucle dentro del panorama.
  const nMain = Math.max(4, Math.round(p.count * 0.65));
  const nAccent = Math.max(3, Math.round(p.accentCount * 0.65));
  for (let i = 0; i < nMain; i++) push(p.rise, pick(p.shapes), i);
  for (let i = 0; i < nAccent; i++) push(p.accent, pick(p.accentShapes), i + nMain);
  return out;
}

function renderShape(pt: Particle, i: number) {
  const { shape, s, color } = pt;
  const common = { fill: color };
  switch (shape) {
    case "diamond":
      return <path key={i} d={`M0 ${-s} L${s * 0.7} 0 L0 ${s} L${-s * 0.7} 0 Z`} {...common} />;
    case "star":
      return (
        <path
          key={i}
          d={`M0 ${-s * 1.6} Q${s * 0.22} ${-s * 0.22} ${s * 1.6} 0 Q${s * 0.22} ${s * 0.22} 0 ${s * 1.6} Q${-s * 0.22} ${s * 0.22} ${-s * 1.6} 0 Q${-s * 0.22} ${-s * 0.22} 0 ${-s * 1.6} Z`}
          {...common}
        />
      );
    case "petal":
      return <path key={i} d={`M0 0 C${-s} ${-s} ${-s} ${-s * 2.4} 0 ${-s * 3} C${s} ${-s * 2.4} ${s} ${-s} 0 0 Z`} {...common} />;
    case "leaf":
      return (
        <g key={i}>
          <path d={`M0 0 C${-s} ${-s * 0.6} ${-s} ${-s * 2} 0 ${-s * 2.6} C${s} ${-s * 2} ${s} ${-s * 0.6} 0 0 Z`} {...common} />
          <path d={`M0 ${-s * 0.2} V${-s * 2.2}`} stroke={T.lightPale} strokeWidth={0.4} strokeOpacity={0.6} fill="none" />
        </g>
      );
    case "ring":
      return <circle key={i} r={s} fill="none" stroke={color} strokeWidth={0.9} strokeOpacity={0.85} />;
    default:
      return <circle key={i} r={s} {...common} />;
  }
}

export function AmbientParticles({
  family,
  width,
  height,
  seed = 1,
  density = 1,
}: {
  family: FamilyId;
  width: number;
  height: number;
  seed?: number;
  /** Multiplicador de cantidad (1 = normal). */
  density?: number;
}) {
  const particles = useMemo(() => {
    const all = buildParticles(family, width, height, seed);
    if (density === 1) return all;
    const keep = Math.max(4, Math.round(all.length * density));
    return all.slice(0, keep);
  }, [family, width, height, seed, density]);

  return (
    <g className="hb-ambient" aria-hidden pointerEvents="none">
      {particles.map((pt, i) => {
        const style = {
          ["--dur" as string]: `${pt.dur.toFixed(2)}s`,
          ["--del" as string]: `${pt.del.toFixed(2)}s`,
          ["--mx" as string]: `${pt.mx.toFixed(1)}px`,
          ["--rise" as string]: `${pt.rise.toFixed(1)}px`,
          ["--rot" as string]: `${pt.rot.toFixed(0)}deg`,
          ["--mo" as string]: pt.mo.toFixed(2),
        } as React.CSSProperties;
        const cls =
          pt.kind === "fall"
            ? "hb-fall"
            : pt.kind === "bubble"
              ? "hb-rise hb-bubble"
              : pt.kind === "smoke"
                ? "hb-smoke"
                : pt.kind === "twinkle"
                  ? "hb-twinkle"
                  : "hb-rise";
        return (
          <g key={i} transform={`translate(${pt.x.toFixed(1)} ${pt.y.toFixed(1)})`}>
            <g className={cls} style={style}>
              {renderShape(pt, i)}
            </g>
          </g>
        );
      })}
    </g>
  );
}