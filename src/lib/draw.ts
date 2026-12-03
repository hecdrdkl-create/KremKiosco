import { useEffect, type RefObject } from "react";
import {
  animate,
  motionValue,
  useInView,
  useMotionValue,
  useScroll,
  useSpring,
  type UseScrollOptions,
} from "motion/react";

/** Curva sedosa: arranque suave y frenado muy prolongado. */
export const SILK: [number, number, number, number] = [0.22, 0.61, 0.36, 1];

/** Progreso constante (todo dibujado): para ornamentos estáticos. */
export const ONE = motionValue(1);

/** Dibuja (0→1) la primera vez que el elemento entra en el campo visual. */
export function useDrawIn(
  ref: RefObject<Element | null>,
  { duration = 2.2, delay = 0, amount = 0.2 }: { duration?: number; delay?: number; amount?: number } = {}
) {
  const progress = useMotionValue(0);
  const inView = useInView(ref, { once: true, amount });
  useEffect(() => {
    if (!inView) return;
    const controls = animate(progress, 1, { duration, delay, ease: SILK });
    return () => controls.stop();
  }, [inView, progress, duration, delay]);
  return progress;
}

/** Dibujo ligado al scroll: el trazo avanza con el desplazamiento del usuario. */
export function useScrollDraw(
  ref: RefObject<HTMLElement | null>,
  offset: UseScrollOptions["offset"] = ["start 92%", "start 38%"]
) {
  const { scrollYProgress } = useScroll({ target: ref, offset });
  return useSpring(scrollYProgress, { stiffness: 70, damping: 24, mass: 0.7, restDelta: 0.0005 });
}

/** Dibuja (0→1) al montar el componente (portada, salvapantallas). */
export function useTimedProgress(duration = 2.6, delay = 0) {
  const progress = useMotionValue(0);
  useEffect(() => {
    const controls = animate(progress, 1, { duration, delay, ease: SILK });
    return () => controls.stop();
  }, [progress, duration, delay]);
  return progress;
}
