import { useLayoutEffect, useRef, type RefObject } from "react";
import { gsap } from "gsap";

type Cleanup = () => void;

export function useAtelierGsap(
  root: RefObject<Element | null>,
  setup: () => void | Cleanup,
  deps: readonly unknown[]
) {
  useLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      let cleanup: void | Cleanup;
      const ctx = gsap.context(() => {
        cleanup = setup();
      }, el);
      return () => {
        if (typeof cleanup === "function") cleanup();
        ctx.revert();
      };
    });
    return () => mm.revert();
  }, deps);
}

export function useAtelierPalette<T extends Element>(
  root: RefObject<T | null>,
  vars: Record<string, string>,
  deps: readonly unknown[]
) {
  const first = useRef(true);
  useLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    if (first.current || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      first.current = false;
      gsap.set(el, vars);
      return;
    }
    const tween = gsap.to(el, { ...vars, duration: 0.9, ease: "sine.inOut", overwrite: "auto" });
    return () => {
      tween.kill();
    };
  }, deps);
}
