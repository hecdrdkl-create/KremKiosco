import type { ReactNode } from "react";
import { motion, useTransform, type MotionValue } from "motion/react";

export type Range = [number, number];

interface Base {
  id?: string;
  progress: MotionValue<number>;
  /** Tramo del progreso global (0-1) en el que se traza el contorno. */
  range?: Range;
  stroke?: string;
  strokeWidth?: number;
  strokeOpacity?: number;
  fill?: string;
  /** Tramo en el que aparece el relleno (por defecto, justo tras el trazo). */
  fillRange?: Range;
  linecap?: "butt" | "round" | "square";
  className?: string;
  transform?: string;
}

/** Valores para trazos sin relleno: 2 motion values en vez de 3. */
function useStrokeValues(progress: MotionValue<number>, range: Range) {
  const [a, b] = range;
  const length = useTransform(progress, [a, b], [0, 1], { clamp: true });
  const visible = useTransform(progress, (v) => (v > a ? 1 : 0));
  return { length, visible };
}

/** Valores completos: trazo + visibilidad + opacidad de relleno. */
function useFillValues(progress: MotionValue<number>, range: Range, fillRange?: Range) {
  const stroke = useStrokeValues(progress, range);
  const b = range[1];
  const fr: Range = fillRange ?? [b, Math.min(1, b + 0.12)];
  const fillOpacity = useTransform(progress, [fr[0], Math.max(fr[1], fr[0] + 0.001)], [0, 1], { clamp: true });
  return { ...stroke, fillOpacity };
}

/**
 * Trazo SVG que se dibuja progresivamente con pathLength.
 * Se divide en dos variantes internas para que los cientos de paths de
 * ornamento sin relleno (rayos, filigranas, contornos) no suscriban una
 * motion value de relleno que nunca usan.
 */
export function DPath({ fill = "none", ...rest }: Base & { d: string }) {
  if (fill === "none" && !rest.fillRange) return <DPathStroke {...(rest as Base & { d: string })} fill="none" />;
  return <DPathFilled {...(rest as Base & { d: string })} fill={fill} />;
}

function DPathStroke({
  id,
  d,
  progress,
  range = [0, 1],
  stroke = "currentColor",
  strokeWidth = 1,
  strokeOpacity = 1,
  linecap = "round",
  className,
  transform,
}: Base & { d: string }) {
  const { length, visible } = useStrokeValues(progress, range);
  return (
    <motion.path
      id={id}
      d={d}
      className={className}
      transform={transform}
      stroke={stroke}
      strokeWidth={strokeWidth}
      strokeOpacity={strokeOpacity}
      strokeLinecap={linecap}
      strokeLinejoin="round"
      fill="none"
      style={{ pathLength: length, opacity: visible }}
    />
  );
}

function DPathFilled({
  id,
  d,
  progress,
  range = [0, 1],
  stroke = "currentColor",
  strokeWidth = 1,
  strokeOpacity = 1,
  fill = "none",
  fillRange,
  linecap = "round",
  className,
  transform,
}: Base & { d: string }) {
  const { length, visible, fillOpacity } = useFillValues(progress, range, fillRange);
  return (
    <motion.path
      id={id}
      d={d}
      className={className}
      transform={transform}
      stroke={stroke}
      strokeWidth={strokeWidth}
      strokeOpacity={strokeOpacity}
      strokeLinecap={linecap}
      strokeLinejoin="round"
      fill={fill}
      style={{ pathLength: length, opacity: visible, fillOpacity }}
    />
  );
}

/** Rectángulo que se dibuja con pathLength (admite dimensiones en %). */
export function DRect({
  progress,
  range = [0, 1],
  stroke = "currentColor",
  strokeWidth = 1,
  strokeOpacity = 1,
  x = 0,
  y = 0,
  width = "100%",
  height = "100%",
  className,
}: Base & { x?: number | string; y?: number | string; width?: number | string; height?: number | string }) {
  const { length, visible } = useStrokeValues(progress, range);
  return (
    <motion.rect
      x={x}
      y={y}
      width={width}
      height={height}
      className={className}
      stroke={stroke}
      strokeWidth={strokeWidth}
      strokeOpacity={strokeOpacity}
      fill="none"
      style={{ pathLength: length, opacity: visible }}
    />
  );
}

/** Grupo que aparece (opacidad) en un tramo del progreso. */
export function Fade({
  progress,
  range = [0.5, 1],
  children,
  className,
}: {
  progress: MotionValue<number>;
  range?: Range;
  children: ReactNode;
  className?: string;
}) {
  const opacity = useTransform(progress, [range[0], Math.max(range[1], range[0] + 0.001)], [0, 1], { clamp: true });
  return (
    <motion.g className={className} style={{ opacity }}>
      {children}
    </motion.g>
  );
}