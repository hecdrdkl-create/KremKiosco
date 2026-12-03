import { memo, useRef, useState, type KeyboardEvent } from "react";
import { motion } from "motion/react";
import { brandOf, categoryOf, familyOf, formatPrice, genderOf, type Perfume } from "../../data";
import { SILK, useDrawIn } from "../../lib/draw";
import { Bottle } from "../art/Bottle";
import { Hummingbird } from "../art/Hummingbird";
import { ArrowIcon, DiamondIcon } from "../art/Icons";
import { DecoFrame, Glyph, Niche } from "../art/Ornaments";
import { Meter } from "../ui/Meter";
import { MomentStrip } from "./MomentStrip";
import { NoteEmojiMedallion } from "./NoteBadge";
import { getCardBird, type CardBirdPlacement } from "./bird-placement";

const TIERS: { key: "top" | "heart" | "base"; label: string }[] = [
  { key: "top", label: "Salida" },
  { key: "heart", label: "Corazón" },
  { key: "base", label: "Fondo" },
];

function CardBird({
  placement,
  progress,
}: {
  placement: CardBirdPlacement;
  progress: ReturnType<typeof useDrawIn>;
}) {
  switch (placement) {
    case "arch-right":
      return (
        <div
          className="pointer-events-none absolute left-[80%] top-[12.2%] z-20 w-[28%]"
          style={{ transform: "translate(-55%, -82.3%) rotate(14deg)" }}
        >
          <Hummingbird progress={progress} pose="perched" direction="left" strokeWidth={1.35} className="w-full" />
        </div>
      );
    case "arch-left":
      return (
        <div
          className="pointer-events-none absolute left-[20%] top-[12.2%] z-20 w-[28%]"
          style={{ transform: "translate(-45%, -82.3%) rotate(-14deg)" }}
        >
          <Hummingbird progress={progress} pose="perched" direction="right" strokeWidth={1.35} className="w-full" />
        </div>
      );
    case "pedestal":
      return (
        <div
          className="pointer-events-none absolute left-[92%] top-[98.5%] z-20 w-[27%]"
          style={{ transform: "translate(-55%, -82.3%)" }}
        >
          <Hummingbird progress={progress} pose="perched" direction="left" strokeWidth={1.35} className="w-full" />
        </div>
      );
    case "sipping":
      return (
        <div
          className="pointer-events-none absolute left-[82%] top-[28%] z-20 w-[27%]"
          style={{ transform: "translate(-50%, -50%) rotate(-10deg)" }}
        >
          <Hummingbird progress={progress} pose="hover" beat="vivid" direction="left" sparkle glow strokeWidth={1.25} className="w-full" />
        </div>
      );
  }
}

function PerfumeCardBase({ perfume, index, onOpen }: { perfume: Perfume; index: number; onOpen: (p: Perfume) => void }) {
  const ref = useRef<HTMLElement>(null);
  const col = index % 4;
  const progress = useDrawIn(ref, { duration: 1.2, delay: col * 0.08 });
  const brand = brandOf(perfume);
  const category = categoryOf(perfume);
  const family = familyOf(perfume);
  const gender = genderOf(perfume);
  const bird = getCardBird(perfume);
  const [imageFailed, setImageFailed] = useState(false);

  const onKey = (e: KeyboardEvent) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onOpen(perfume);
    }
  };

  return (
    <motion.article
      ref={ref}
      role="button"
      tabIndex={0}
      aria-label={`${perfume.name}, ${brand.name}. Abrir cámara olfativa`}
      onClick={() => onOpen(perfume)}
      onKeyDown={onKey}
      initial={{ opacity: 0, y: 26 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.08 }}
      transition={{ duration: 0.5, ease: SILK, delay: col * 0.07 }}
      className="cv-card group relative flex cursor-pointer flex-col transition-transform duration-200 ease-out hover:-translate-y-1.5"
    >
      {/* Sombra de hover pre-renderizada: solo se funde la opacidad (el
          box-shadow animado repinta en cada fotograma). */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-0 shadow-[0_26px_60px_-28px_rgba(133,101,31,0.6)] transition-opacity duration-200 group-hover:opacity-100"
      />
      <DecoFrame
        progress={progress}
        className="relative flex h-full flex-col bg-gradient-to-b from-ivory via-ivory to-alabaster/80 p-6 shadow-[0_1px_0_rgba(212,175,55,0.2)] xl:p-8"
      >
        {/* Encabezado */}
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="eyebrow truncate text-[0.6rem] text-gilt">{brand.name}</p>
            <p className="mt-1.5 text-[0.7rem] tracking-[0.08em] text-bronze/80">{category.label}</p>
          </div>
          <div className="flex shrink-0 flex-col items-end gap-1.5">
            <span className="eyebrow border border-oldgold/40 px-2 py-1 text-[0.54rem] text-bronze">{gender.label}</span>
            <span className="font-serif text-[1.02rem] italic leading-none text-gilt">{formatPrice(perfume.price)}</span>
          </div>
        </div>

        <Glyph progress={progress} className="mt-5" />

        {/* Hornacina con el frasco */}
        <div className="relative mx-auto mt-7 w-[70%]">
          {perfume.isNew && (
            <span className="eyebrow absolute -left-[16%] top-[14%] z-10 inline-flex items-center gap-1.5 bg-ink px-2.5 py-1.5 text-[0.54rem] text-goldline shadow-[0_8px_18px_-8px_rgba(44,37,25,0.7)]">
              <DiamondIcon size={6} /> Nuevo
            </span>
          )}
          {bird && <CardBird placement={bird} progress={progress} />}
          <Niche progress={progress} scenery={perfume.family}>
            {perfume.image && !imageFailed ? (
              <img
                src={perfume.image}
                alt={perfume.name}
                loading="lazy"
                onError={() => setImageFailed(true)}
                className="mx-auto h-full w-auto max-h-[220px] object-contain drop-shadow-[0_18px_30px_rgba(44,37,25,0.22)]"
              />
            ) : (
              <Bottle shape={perfume.bottle.shape} liquid={perfume.bottle.liquid} progress={progress} />
            )}
          </Niche>
        </div>

        {/* Nombre y lema */}
        <h3 className="mt-6 font-serif text-[2.1rem] font-medium leading-[0.96] tracking-tight text-ink">{perfume.name}</h3>
        <p className="mt-3 font-serif text-[1.1rem] italic leading-snug text-gilt">{perfume.tagline}</p>

        <Glyph progress={progress} width={88} className="mt-5 opacity-80" />

        {/* Relato */}
        <p className="mt-5 line-clamp-4 text-[0.9rem] font-light leading-[1.65] text-bronze">{perfume.story}</p>

        {/* Acordes */}
        <ul className="mt-5 flex flex-wrap gap-1.5">
          <li className="eyebrow border border-ink bg-ink px-2.5 py-1 text-[0.54rem] text-goldline">{family.label}</li>
          {perfume.accords.slice(0, 3).map((a) => (
            <li key={a.name} className="eyebrow border border-oldgold/45 px-2.5 py-1 text-[0.54rem] text-bronze">
              {a.name}
            </li>
          ))}
        </ul>

        {/* Pirámide en miniatura con iconos/emojis olfativos */}
        <div className="mt-6 grid grid-cols-3 divide-x divide-oldgold/30 border-y border-oldgold/30 py-4">
          {TIERS.map((t) => (
            <div key={t.key} className="px-2 first:pl-0 last:pr-0">
              <p className="eyebrow text-[0.5rem] text-gilt">{t.label}</p>
              <ul className="mt-2 space-y-1.5">
                {perfume.notes[t.key].slice(0, 2).map((n) => (
                  <li key={n} className="flex items-center gap-1.5 font-serif text-[0.94rem] leading-tight text-ink">
                    <NoteEmojiMedallion note={n} size="sm" />
                    <span className="truncate">{n}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Longevidad y estela */}
        <div className="mt-6 grid grid-cols-2 gap-6">
          <Meter label="Longevidad" value={perfume.longevity} />
          <Meter label="Estela" value={perfume.sillage} />
        </div>

        {/* Momento ideal */}
        <div className="mt-6 border-t border-oldgold/30 pt-5">
          <MomentStrip perfume={perfume} size={20} />
        </div>

        <div className="mt-auto flex items-center justify-between pt-6">
          <span className="eyebrow text-[0.6rem] text-ink">Entrar en la cámara olfativa</span>
          <span className="flex h-9 w-9 items-center justify-center border border-oldgold/60 text-gilt transition-[color,background-color,border-color,opacity,transform] duration-200 group-hover:bg-ink group-hover:text-goldline">
            <ArrowIcon size={18} />
          </span>
        </div>
      </DecoFrame>
    </motion.article>
  );
}

export const PerfumeCard = memo(PerfumeCardBase);
