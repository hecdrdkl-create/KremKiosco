import { useRef } from "react";
import { useScrollDraw } from "../lib/draw";
import { Divider, Seal } from "./art/Ornaments";

export function Footer({ onScreensaver }: { onScreensaver: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const progress = useScrollDraw(ref, ["start 95%", "start 45%"]);
  return (
    <footer className="paper-grain relative bg-alabaster px-6 pb-12 pt-20 text-center">
      <div ref={ref} className="mx-auto flex max-w-3xl flex-col items-center">
        <Divider progress={progress} />
        <Seal progress={progress} className="mt-8 w-40 sm:w-48" />
        <p className="mt-6 font-display text-[1.45rem] tracking-[0.2em] text-ink">KREM · ESSENTIA</p>
        <p className="eyebrow mt-2 text-[0.58rem] text-gilt">Alta perfumería · MMXXVI</p>
        <p className="mt-6 max-w-xl font-serif text-[1.25rem] italic leading-relaxed text-bronze">
          Cada fragancia es un vuelo breve. Deje que el colibrí le guíe hasta aquella que su piel ya conoce.
        </p>
        <button
          onClick={onScreensaver}
          className="eyebrow mt-8 min-h-12 border border-oldgold/60 px-7 text-[0.6rem] text-ink transition-colors duration-200 hover:bg-ink hover:text-goldline"
        >
          Activar Modo Espera
        </button>
        <p className="mt-10 max-w-md text-[0.75rem] font-light leading-relaxed text-bronze/80">
          Tras cinco minutos sin actividad, el kiosco inicia por sí mismo una galería viva con todas las fragancias del
          catálogo. Un toque en la pantalla basta para regresar.
        </p>
      </div>
    </footer>
  );
}
