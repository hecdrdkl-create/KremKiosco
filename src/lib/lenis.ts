import Lenis from "lenis";

let instance: Lenis | null = null;

/** Desplazamiento sedoso (inercia suave) para toda la página. */
export function createLenis(): () => void {
  const lenis = new Lenis({
    lerp: 0.085,
    wheelMultiplier: 0.95,
    smoothWheel: true,
    touchMultiplier: 1.2,
  });
  instance = lenis;
  let raf = 0;
  const loop = (time: number) => {
    lenis.raf(time);
    raf = requestAnimationFrame(loop);
  };
  raf = requestAnimationFrame(loop);
  return () => {
    cancelAnimationFrame(raf);
    lenis.destroy();
    if (instance === lenis) instance = null;
  };
}

export const getLenis = () => instance;

export function scrollToId(id: string, offset = -64) {
  const el = document.getElementById(id);
  if (!el) return;
  if (instance) {
    instance.scrollTo(el, {
      offset,
      duration: 2.4,
      easing: (t: number) => 1 - Math.pow(1 - t, 4),
    });
  } else {
    el.scrollIntoView({ behavior: "smooth" });
  }
}
