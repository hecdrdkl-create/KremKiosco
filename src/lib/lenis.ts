import Lenis from "lenis";

let instance: Lenis | null = null;

/** Desplazamiento sedoso (inercia suave) para toda la página.
 *  lerp 0.12: la inercia anterior (0.085) se percibía como "freno" al hacer
 *  scroll; 0.12 conserva la suavidad sin retrasar la respuesta al dedo. */
export function createLenis(): () => void {
  const lenis = new Lenis({
    lerp: 0.12,
    wheelMultiplier: 1,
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
    // 1.25 s en vez de 2.4 s: un salto de sección debe sentirse decidido,
    // no un viaje de tráiler.
    instance.scrollTo(el, {
      offset,
      duration: 1.25,
      easing: (t: number) => 1 - Math.pow(1 - t, 4),
    });
  } else {
    el.scrollIntoView({ behavior: "smooth" });
  }
}
