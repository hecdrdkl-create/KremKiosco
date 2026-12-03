import { useEffect, useState } from "react";
import { cn } from "../utils/cn";
import { Hummingbird } from "./art/Hummingbird";

export function Header({
  onNavigate,
  onScreensaver,
  onAtelier,
}: {
  onNavigate: (id: "inicio" | "nuevos" | "explorar") => void;
  onScreensaver: () => void;
  onAtelier: () => void;
}) {
  const [solid, setSolid] = useState(false);

  useEffect(() => {
    const on = () => setSolid(window.scrollY > 40);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-40 transition-[color,background-color,border-color,opacity,transform] duration-300 ease-out",
        solid ? "bg-ivory/95 py-2 shadow-[0_10px_30px_-22px_rgba(44,37,25,0.5)]" : "py-4"
      )}
    >
      <div className="mx-auto flex max-w-[1560px] items-center justify-between gap-4 px-5 sm:px-8">
        <button onClick={() => onNavigate("inicio")} className="group flex min-w-0 items-center gap-2.5 text-left sm:gap-3" aria-label="Krem Essentia, inicio">
          <Hummingbird className="w-10 shrink-0 sm:w-12" pose="seal" strokeWidth={3.2} />
          <span className="min-w-0 leading-tight">
            <span className="flex items-center gap-1 font-display text-[0.78rem] tracking-[0.05em] text-ink sm:gap-1.5 sm:text-[1.05rem] sm:tracking-[0.1em]">
              KREM
              <svg viewBox="0 0 8 8" width="7" height="7" aria-hidden className="translate-y-px text-champagne">
                <path d="M4 0 L8 4 L4 8 L0 4 Z" fill="currentColor" />
              </svg>
              ESSENTIA
            </span>
            <span className="eyebrow block whitespace-nowrap text-[0.5rem] text-gilt">Alta perfumería</span>
          </span>
        </button>

        <nav className="hidden items-center gap-8 sm:flex" aria-label="Secciones">
          {(
            [
              ["nuevos", "Nuevos lanzamientos"],
              ["explorar", "Explorar fragancias"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              onClick={() => onNavigate(id)}
              className="eyebrow group relative min-h-11 text-[0.6rem] text-bronze transition-colors hover:text-ink"
            >
              {label}
              <span className="absolute inset-x-0 bottom-2 h-px origin-left scale-x-0 bg-champagne transition-transform duration-300 group-hover:scale-x-100" />
            </button>
          ))}
          <button
            onClick={onAtelier}
            className="eyebrow group relative min-h-11 whitespace-nowrap text-[0.6rem] text-gilt transition-colors hover:text-ink"
          >
            El Atelier
            <span className="absolute inset-x-0 bottom-2 h-px origin-left scale-x-0 bg-champagne transition-transform duration-300 group-hover:scale-x-100" />
          </button>
        </nav>

        <button
          onClick={onScreensaver}
          title="Modo Espera: previsualizar la pantalla de espera"
          aria-label="Modo Espera: previsualizar la pantalla de espera"
          className="group flex min-h-11 shrink-0 items-center gap-2.5 whitespace-nowrap border border-oldgold/50 bg-ivory/50 px-3 text-bronze transition-[color,background-color,border-color,opacity,transform] duration-200 hover:border-champagne hover:bg-ink hover:text-goldline sm:px-3.5"
        >
          <Hummingbird className="w-6" pose="perched" strokeWidth={4} />
          <span className="eyebrow hidden text-[0.56rem] tracking-[0.34em] sm:block">Modo Espera</span>
        </button>
      </div>
      <span
        className={cn(
          "absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-champagne/70 to-transparent transition-opacity duration-300",
          solid ? "opacity-100" : "opacity-0"
        )}
      />
    </header>
  );
}
