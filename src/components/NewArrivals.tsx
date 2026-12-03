import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { NEW_PERFUMES, brandOf, categoryOf, familyOf, type Perfume } from "../data";
import { SILK, useScrollDraw, useTimedProgress } from "../lib/draw";
import { cn } from "../utils/cn";
import { Bottle } from "./art/Bottle";
import { Hummingbird } from "./art/Hummingbird";
import { ArrowIcon, DiamondIcon } from "./art/Icons";
import { DecoFrame, Divider, Glyph, Niche, Sunburst } from "./art/Ornaments";
import { MomentStrip } from "./perfume/MomentStrip";
import { NoteEmojiMedallion } from "./perfume/NoteBadge";
import { Meter } from "./ui/Meter";

const AUTOPLAY_MS = 16000;

function Spotlight({
  perfume,
  index,
  total,
  onOpen,
}: {
  perfume: Perfume;
  index: number;
  total: number;
  onOpen: (p: Perfume) => void;
}) {
  const progress = useTimedProgress(3.4, 0.15);
  const brand = brandOf(perfume);
  const category = categoryOf(perfume);
  const family = familyOf(perfume);

  return (
    <div className="grid items-center gap-10 wide:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] wide:gap-14">
      <div className="group relative mx-auto mt-10 w-full max-w-[400px] wide:w-[min(100%,max(300px,calc((100svh-19rem)*0.75)))] wide:max-w-none">
        {index % 3 === 0 ? (
          <div
            className="pointer-events-none absolute left-[80%] top-[12.2%] z-20 w-[25%] drop-shadow-[0_8px_16px_rgba(0,0,0,0.45)]"
            style={{ transform: "translate(-55%, -82.3%) rotate(14deg)" }}
          >
            <Hummingbird progress={progress} pose="perched" direction="left" strokeWidth={1.15} className="w-full" />
          </div>
        ) : index % 3 === 1 ? (
          <div className="pointer-events-none absolute -top-[3.4rem] left-1/2 z-20 w-20 -translate-x-1/2 sm:w-24">
            <Hummingbird progress={progress} pose="hover" beat="vivid" sparkle glow strokeWidth={1.05} className="w-full" />
          </div>
        ) : (
          <div
            className="pointer-events-none absolute left-[20%] top-[12.2%] z-20 w-[25%] drop-shadow-[0_8px_16px_rgba(0,0,0,0.45)]"
            style={{ transform: "translate(-45%, -82.3%) rotate(-14deg)" }}
          >
            <Hummingbird progress={progress} pose="perched" direction="right" strokeWidth={1.15} className="w-full" />
          </div>
        )}
        <Niche tone="dark" progress={progress} wisps scenery={perfume.family}>
          <Bottle shape={perfume.bottle.shape} liquid={perfume.bottle.liquid} progress={progress} />
        </Niche>
      </div>

      <div className="min-w-0 text-left">
        <p className="eyebrow flex flex-wrap items-center gap-x-3 gap-y-1 text-[0.6rem] text-goldline">
          <span className="inline-flex items-center gap-2 bg-goldline px-3 py-1.5 text-ink">
            <DiamondIcon size={6} /> Nuevo
          </span>
          <span>
            {String(index + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
          </span>
        </p>
        <p className="eyebrow mt-5 flex flex-wrap items-center gap-x-3 text-[0.62rem] text-oldgold">
          <span>{brand.name}</span>
          <DiamondIcon size={5} className="text-champagne" />
          <span>{category.label}</span>
        </p>
        <Glyph progress={progress} tone="dark" className="mt-6" width={150} />
        <h3 className="mt-5 font-serif text-[clamp(2.6rem,5.4vw,4.8rem)] font-medium leading-[0.94] tracking-tight text-ivory">
          {perfume.name}
        </h3>
        <p className="gold-text-light mt-3 font-serif text-[clamp(1.3rem,2.2vw,1.9rem)] italic leading-snug">{perfume.tagline}</p>

        <p className="mt-6 font-serif text-[clamp(1.2rem,1.8vw,1.55rem)] italic leading-[1.45] text-silk">{perfume.story}</p>
        <p className="mt-4 border-l-2 border-champagne/70 pl-4 font-serif text-[1.15rem] leading-snug text-silk/75">{perfume.persona}</p>

        {perfume.extra && (
          <div className="mt-6 border border-goldline/25 bg-goldline/[0.05] px-5 py-4">
            <p className="font-serif text-[1.08rem] italic leading-relaxed text-silk/90">{perfume.extra}</p>
          </div>
        )}

        <div className="mt-7 grid gap-5 border-y border-goldline/25 py-5 sm:grid-cols-3">
          {(
            [
              ["Salida", perfume.notes.top],
              ["Corazón", perfume.notes.heart],
              ["Fondo", perfume.notes.base],
            ] as const
          ).map(([label, notes]) => (
            <div key={label}>
              <p className="eyebrow text-[0.56rem] text-goldline">{label}</p>
              <ul className="mt-2 flex flex-wrap gap-2">
                {notes.map((n) => (
                  <li key={n} className="inline-flex items-center gap-1.5 font-serif text-[1.08rem] leading-snug text-ivory">
                    <NoteEmojiMedallion note={n} size="sm" />
                    <span>{n}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <ul className="mt-5 flex flex-wrap gap-2">
          <li className="eyebrow border border-goldline bg-goldline px-3 py-1.5 text-[0.54rem] text-ink">{family.label}</li>
          {perfume.accords.slice(0, 4).map((a) => (
            <li key={a.name} className="eyebrow border border-goldline/40 px-3 py-1.5 text-[0.54rem] text-silk">
              {a.name}
            </li>
          ))}
        </ul>

        <div className="mt-6 grid max-w-md grid-cols-2 gap-6">
          <Meter light label="Longevidad" value={perfume.longevity} />
          <Meter light label="Estela" value={perfume.sillage} />
        </div>
        <div className="mt-6 max-w-lg">
          <MomentStrip perfume={perfume} light size={22} />
        </div>

        <button
          onClick={() => onOpen(perfume)}
          className="group mt-8 inline-flex min-h-14 items-center gap-4 border border-goldline bg-goldline/10 px-7 text-goldline transition-all duration-500 hover:bg-goldline hover:text-ink"
        >
          <span className="eyebrow text-[0.64rem]">Entrar en la cámara olfativa</span>
          <ArrowIcon size={20} />
        </button>
      </div>
    </div>
  );
}

export function NewArrivals({ onOpen }: { onOpen: (p: Perfume) => void }) {
  const list = NEW_PERFUMES;
  const [i, setI] = useState(0);
  const sectionRef = useRef<HTMLElement>(null);
  const headRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const sunProgress = useScrollDraw(sectionRef, ["start 85%", "center 40%"]);
  const headProgress = useScrollDraw(headRef, ["start 90%", "start 45%"]);
  const frameProgress = useScrollDraw(stageRef, ["start 92%", "start 30%"]);

  useEffect(() => {
    if (list.length < 2) return;
    const t = setTimeout(() => setI((x) => (x + 1) % list.length), AUTOPLAY_MS);
    return () => clearTimeout(t);
  }, [i, list.length]);

  const current = list[i] ?? list[0];
  if (!current) return null;

  return (
    <section id="nuevos" ref={sectionRef} className="bg-salon relative isolate overflow-hidden px-5 pb-24 pt-28 text-ivory sm:px-8 wide:px-12">
      <div
        className="pointer-events-none absolute left-1/2 top-[24%] -z-10 h-[max(120vmax,1000px)] w-[max(120vmax,1000px)] -translate-x-1/2 -translate-y-1/2 opacity-[0.22] [mask-image:radial-gradient(circle,#000_14%,transparent_58%)]"
        aria-hidden
      >
        <div className="h-full w-full">
          <Sunburst tone="dark" progress={sunProgress} rays={72} className="h-full w-full" />
        </div>
      </div>

      <div className="mx-auto max-w-[1400px]">
        <div ref={headRef} className="text-center">
          <Divider tone="dark" progress={headProgress} />
          <p className="eyebrow gold-text-light mt-5">Nouveautés</p>
          <h2 className="mt-4 font-display text-[clamp(2rem,5vw,3.8rem)] leading-tight tracking-wide text-ivory">Nuevos Lanzamientos</h2>
          <p className="mx-auto mt-5 max-w-2xl font-serif text-[1.3rem] italic leading-relaxed text-silk/80">
            Las últimas llegadas al salón, presentadas con su relato completo: aromas que acaban de abrir sus alas y todavía
            guardan la emoción del primer vuelo.
          </p>
        </div>

        <div ref={stageRef} className="mt-16">
          <DecoFrame tone="dark" progress={frameProgress} cornerSize={40} className="px-5 pb-12 pt-8 sm:px-10 wide:px-14">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={current.id}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.9, ease: SILK }}
              >
                <Spotlight perfume={current} index={i} total={list.length} onOpen={onOpen} />
              </motion.div>
            </AnimatePresence>

            {/* Selector de lanzamientos */}
            <div className="no-scrollbar mt-12 flex justify-start gap-4 overflow-x-auto px-1 pb-3 pt-2 sm:justify-center">
              {list.map((p, k) => (
                <button
                  key={p.id}
                  onClick={() => setI(k)}
                  aria-label={`Ver ${p.name}`}
                  aria-current={k === i}
                  className="relative w-[84px] shrink-0 text-center sm:w-[104px]"
                >
                  <div
                    className={cn(
                      "relative aspect-[3/4] overflow-hidden rounded-t-full border transition-all duration-700",
                      k === i ? "-translate-y-1 border-champagne bg-champagne/10" : "border-goldline/25 opacity-55 hover:opacity-100"
                    )}
                  >
                    <div className="absolute inset-x-[20%] bottom-[8%] top-[24%]">
                      <Bottle shape={p.bottle.shape} liquid={p.bottle.liquid} />
                    </div>
                  </div>
                  <p className={cn("mt-2.5 truncate font-serif text-[0.98rem]", k === i ? "text-goldline" : "text-silk/70")}>{p.name}</p>
                  {k === i && (
                    <motion.span
                      key={`bar-${i}`}
                      className="absolute -bottom-2 left-0 h-[2px] bg-champagne"
                      initial={{ width: 0 }}
                      animate={{ width: "100%" }}
                      transition={{ duration: AUTOPLAY_MS / 1000, ease: "linear" }}
                    />
                  )}
                </button>
              ))}
            </div>
          </DecoFrame>
        </div>
      </div>
    </section>
  );
}
