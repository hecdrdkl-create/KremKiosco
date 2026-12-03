import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { PERFUMES, brandOf, categoryOf, familyOf, shuffle, type Perfume } from "../data";
import { SILK, useTimedProgress } from "../lib/draw";
import { Bottle } from "./art/Bottle";
import { Hummingbird } from "./art/Hummingbird";
import { DiamondIcon } from "./art/Icons";
import { DecoFrame, Niche, Sunburst } from "./art/Ornaments";

const SLIDE_MS = 11000;
const GRACE_MS = 900;

function Slide({ perfume, step }: { perfume: Perfume; step: number }) {
  const progress = useTimedProgress(3.8, 0.35);
  const brand = brandOf(perfume);
  const category = categoryOf(perfume);
  const family = familyOf(perfume);
  const showPerched = step % 2 === 0;
  const fade = (delay: number) => ({
    initial: { opacity: 0, y: 14 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 1.5, ease: SILK, delay },
  });

  return (
    <motion.div
      className="absolute inset-0 flex flex-col items-center justify-center gap-[3vh] px-[7vw] pb-[10vh] pt-[16vh] wide:flex-row wide:gap-[6vw] wide:px-[9vw] wide:pt-[13vh]"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, filter: "blur(8px)" }}
      transition={{ duration: 1.5, ease: SILK }}
    >
      <div className="relative w-[min(58vw,calc(34svh*0.75))] shrink-0 wide:w-[min(32vw,calc(66svh*0.75))]">
        {showPerched && (
          <div
            className="pointer-events-none absolute left-[80%] top-[12.2%] z-20 w-[25%] drop-shadow-[0_8px_16px_rgba(0,0,0,0.45)]"
            style={{ transform: "translate(-55%, -82.3%) rotate(14deg)" }}
          >
            <Hummingbird progress={progress} pose="perched" direction="left" strokeWidth={1.15} className="w-full" />
          </div>
        )}
        <Niche tone="dark" progress={progress} wisps scenery={perfume.family}>
          <Bottle shape={perfume.bottle.shape} liquid={perfume.bottle.liquid} progress={progress} />
        </Niche>
      </div>

      <div className="max-w-[46rem] text-center wide:text-left">
        <motion.p {...fade(0.9)} className="eyebrow flex flex-wrap items-center justify-center gap-x-3 text-[clamp(0.6rem,1.4vmin,0.85rem)] text-goldline wide:justify-start">
          <span>{brand.name}</span>
          <DiamondIcon size={6} className="text-champagne" />
          <span>{category.label}</span>
          {perfume.isNew && (
            <span className="ml-1 bg-goldline px-2.5 py-1 text-[0.58rem] text-ink">Nuevo</span>
          )}
        </motion.p>
        <motion.h2
          {...fade(1.2)}
          className="mt-[1.4vh] font-serif text-[clamp(2.4rem,7vmin,6rem)] font-medium leading-[0.95] tracking-tight text-ivory"
        >
          {perfume.name}
        </motion.h2>
        <motion.p {...fade(1.6)} className="gold-text-light mt-[1.4vh] font-serif text-[clamp(1.2rem,3vmin,2.2rem)] italic leading-snug">
          {perfume.tagline}
        </motion.p>
        <motion.p
          {...fade(2.1)}
          className="mt-[2.4vh] font-serif text-[clamp(1.05rem,2.3vmin,1.7rem)] italic leading-[1.45] text-silk/90"
        >
          {perfume.story}
        </motion.p>

        <motion.div {...fade(2.7)} className="mt-[3vh] grid grid-cols-3 gap-4 border-y border-goldline/25 py-[2vh] text-left">
          {(
            [
              ["Salida", perfume.notes.top],
              ["Corazón", perfume.notes.heart],
              ["Fondo", perfume.notes.base],
            ] as const
          ).map(([label, notes]) => (
            <div key={label}>
              <p className="eyebrow text-[clamp(0.5rem,1.1vmin,0.7rem)] text-goldline">{label}</p>
              <p className="mt-1 font-serif text-[clamp(0.95rem,2vmin,1.4rem)] leading-snug text-ivory">{notes.slice(0, 3).join(", ")}</p>
            </div>
          ))}
        </motion.div>

        <motion.ul {...fade(3.1)} className="mt-[2.2vh] flex flex-wrap justify-center gap-2 wide:justify-start">
          <li className="eyebrow border border-goldline bg-goldline px-3 py-1.5 text-[clamp(0.5rem,1.1vmin,0.68rem)] text-ink">{family.label}</li>
          {perfume.accords.slice(0, 3).map((a) => (
            <li key={a.name} className="eyebrow border border-goldline/40 px-3 py-1.5 text-[clamp(0.5rem,1.1vmin,0.68rem)] text-silk">
              {a.name}
            </li>
          ))}
        </motion.ul>
      </div>
    </motion.div>
  );
}

/**
 * Pantalla de espera: galería viva con todas las fragancias del catálogo en orden
 * aleatorio (sin repetir hasta completar el ciclo).
 */
export function Screensaver({ onExit }: { onExit: () => void }) {
  const [idx, setIdx] = useState(0);
  const orders = useRef<Perfume[][]>([]);
  const frameProgress = useTimedProgress(5.5, 0.2);
  const n = PERFUMES.length;

  const cycle = Math.floor(idx / n);
  if (!orders.current[cycle]) orders.current[cycle] = shuffle(PERFUMES);
  const perfume = orders.current[cycle][idx % n];

  useEffect(() => {
    const t = setInterval(() => setIdx((i) => i + 1), SLIDE_MS);
    return () => clearInterval(t);
  }, []);

  // Cualquier toque, tecla, rueda o movimiento notable del puntero disipa la pantalla.
  useEffect(() => {
    const start = Date.now();
    let last: { x: number; y: number } | null = null;
    let travelled = 0;
    let done = false;

    const leave = () => {
      if (done) return;
      done = true;
      // Evita que el toque que despierta al kiosco active algo que hay debajo.
      const swallow = (e: Event) => {
        e.stopPropagation();
        e.preventDefault();
      };
      window.addEventListener("click", swallow, true);
      window.setTimeout(() => window.removeEventListener("click", swallow, true), 600);
      onExit();
    };
    const hard = () => {
      if (Date.now() - start > GRACE_MS) leave();
    };
    const move = (e: PointerEvent) => {
      if (Date.now() - start < GRACE_MS) {
        last = { x: e.clientX, y: e.clientY };
        return;
      }
      if (last) travelled += Math.hypot(e.clientX - last.x, e.clientY - last.y);
      last = { x: e.clientX, y: e.clientY };
      if (travelled > 28) leave();
    };

    window.addEventListener("pointerdown", hard, true);
    window.addEventListener("touchstart", hard, { capture: true, passive: true });
    window.addEventListener("keydown", hard, true);
    window.addEventListener("wheel", hard, { capture: true, passive: true });
    window.addEventListener("pointermove", move, true);
    return () => {
      window.removeEventListener("pointerdown", hard, true);
      window.removeEventListener("touchstart", hard, true);
      window.removeEventListener("keydown", hard, true);
      window.removeEventListener("wheel", hard, true);
      window.removeEventListener("pointermove", move, true);
    };
  }, [onExit]);

  const dust = useMemo(
    () =>
      Array.from({ length: 22 }, () => ({
        left: Math.random() * 100,
        top: 35 + Math.random() * 60,
        delay: Math.random() * 9,
        dur: 7 + Math.random() * 9,
        size: 2 + Math.random() * 3,
      })),
    []
  );

  return (
    <motion.div
      className="bg-salon fixed inset-0 z-[100] cursor-none select-none overflow-hidden text-ivory"
      role="dialog"
      aria-label="Pantalla de espera. Toque la pantalla para continuar."
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.04, filter: "blur(12px)", pointerEvents: "none" }}
      transition={{ duration: 1.6, ease: SILK }}
    >
      {/* Sol lento */}
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-[max(140vmax,1100px)] w-[max(140vmax,1100px)] -translate-x-1/2 -translate-y-1/2 opacity-[0.2] [mask-image:radial-gradient(circle,#000_14%,transparent_55%)]">
        <div className="h-full w-full">
          <Sunburst tone="dark" progress={frameProgress} rays={72} className="h-full w-full" />
        </div>
      </div>

      {/* Polvo dorado */}
      {dust.map((d, i) => (
        <span
          key={i}
          aria-hidden
          className="pointer-events-none absolute rounded-full bg-goldline"
          style={{
            left: `${d.left}%`,
            top: `${d.top}%`,
            width: d.size,
            height: d.size,
            opacity: 0,
            animation: `dust ${d.dur}s ease-in-out ${d.delay}s infinite`,
          }}
        />
      ))}

      {/* Marco imperial persistente */}
      <DecoFrame tone="dark" progress={frameProgress} cornerSize={44} className="pointer-events-none absolute inset-3 sm:inset-6" />

      {/* Emblema */}
      <div className="absolute left-1/2 top-[3.5vh] z-10 flex -translate-x-1/2 flex-col items-center">
        <div className="w-[clamp(56px,9vmin,112px)]">
          <Hummingbird progress={frameProgress} pose="hover" beat="calm" sparkle glow className="w-full" strokeWidth={1.05} />
        </div>
        <p className="eyebrow mt-1 text-[clamp(0.5rem,1.2vmin,0.75rem)] text-goldline">Krem Essentia</p>
      </div>

      <AnimatePresence mode="wait">
        <Slide key={`${cycle}-${perfume.id}`} perfume={perfume} step={idx} />
      </AnimatePresence>

      {/* Invitación y progreso */}
      <div className="absolute inset-x-0 bottom-[3.2vh] z-10 flex flex-col items-center gap-3">
        <p className="eyebrow breathe text-[clamp(0.5rem,1.2vmin,0.72rem)] text-goldline">Toque la pantalla para continuar</p>
        <div className="h-px w-[min(280px,50vw)] bg-goldline/20">
          <motion.div
            key={idx}
            className="h-full bg-champagne"
            initial={{ width: 0 }}
            animate={{ width: "100%" }}
            transition={{ duration: SLIDE_MS / 1000, ease: "linear" }}
          />
        </div>
      </div>
    </motion.div>
  );
}
