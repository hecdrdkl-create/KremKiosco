import { useLayoutEffect, type RefObject } from "react";

/**
 * Aplica variables CSS (paleta de familia) a un elemento sin interpolar.
 * Antes se hacía con un tween de GSAP; el cambio ocurre siempre durante un
 * fundido de escena, así que el ajuste instantáneo es invisible y evita
 * arrastrar una librería de animación solo para esto.
 */
export function usePaletteVars<T extends Element & { style: CSSStyleDeclaration }>(
  root: RefObject<T | null>,
  vars: Record<string, string>,
  deps: readonly unknown[]
) {
  useLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    for (const [key, value] of Object.entries(vars)) el.style.setProperty(key, value);
  }, deps);
}

/** `true` cuando el usuario pidió movimiento reducido. */
export function prefersReducedMotion(): boolean {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}