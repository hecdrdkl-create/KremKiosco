import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { SILK, useTimedProgress } from "../lib/draw";
import { cn } from "../utils/cn";
import { Hummingbird } from "./art/Hummingbird";
import { ChevronIcon, FamilyIcon } from "./art/Icons";
import { Divider, Niche, Sunburst } from "./art/Ornaments";
import { BackdropScenery, HERO_SCENERY_THEMES, SCENERY_TONES } from "./art/Scenery";

const WORD = "ESSENTIA".split("");

export function Hero({ onExplore, onNews, onAtelier }: { onExplore: () => void; onNews: () => void; onAtelier: () => void }) {
  const ref = useRef<HTMLElement>(null);
  const progress = useTimedProgress(2.4, 0.15);
  const reduceMotion = useReducedMotion();
  const [sceneIdx, setSceneIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const contentY = useTransform(scrollYProgress, [0, 1], [0, 110]);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.8], [1, 0]);
  const raysScale = useTransform(scrollYProgress, [0, 1], [1, 1.35]);

  useEffect(() => {
    if (paused || reduceMotion) return;
    const t = window.setInterval(() => {
      setSceneIdx((i) => (i + 1) % HERO_SCENERY_THEMES.length);
    }, 15000);
    return () => window.clearInterval(t);
  }, [paused, reduceMotion]);

  const currentScene = HERO_SCENERY_THEMES[sceneIdx];

  return (
    <section
      id="inicio"
      ref={ref}
      className="paper-grain relative isolate flex min-h-[100svh] flex-col items-center justify-center overflow-hidden bg-ivory-wash px-6 pb-24 pt-20 text-center"
    >
      {/* Sol Art Deco de fondo */}
      <motion.div
        style={{ scale: raysScale }}
        className="pointer-events-none absolute left-1/2 top-[44%] -z-10 h-[max(125vmax,1100px)] w-[max(125vmax,1100px)] -translate-x-1/2 -translate-y-1/2 opacity-[0.32] [mask-image:radial-gradient(circle,#000_16%,transparent_60%)]"
        aria-hidden
      >
        <div className="h-full w-full">
          <Sunburst progress={progress} rays={72} className="h-full w-full" />
        </div>
      </motion.div>

      {/* Baño de color real + fresco panorámico del universo olfativo.
          Fundido simultáneo (sin mode="wait"): la escena anterior salía mientras
          entraba la nueva, así el relevo completo baja de ~3.4 s a ~1.2 s. */}
      <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden" aria-hidden>
        <AnimatePresence>
          <motion.div
            key={`wash-${currentScene.family}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduceMotion ? 0 : 1.2, ease: SILK }}
            className="h-full w-full"
            style={{ backgroundImage: SCENERY_TONES[currentScene.family].wash }}
          />
        </AnimatePresence>
        <AnimatePresence>
          <motion.div
            key={currentScene.family}
            initial={{ opacity: 0, scale: reduceMotion ? 1 : 1.03 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduceMotion ? 0 : 1.2, ease: SILK }}
            className="absolute inset-0 h-full w-full opacity-85"
          >
            <BackdropScenery family={currentScene.family} />
          </motion.div>
        </AnimatePresence>
        {/* velo de atmósfera para las familias oscuras: tinte lavanda/arena que conserva su carácter */}
        <div
          className="absolute inset-0 transition-opacity duration-[900ms]"
          style={{
            backgroundColor:
              currentScene.family === "oud"
                ? "rgba(224, 218, 240, 0.60)"
                : currentScene.family === "cuero"
                  ? "rgba(240, 231, 214, 0.58)"
                  : "transparent",
            opacity: currentScene.family === "oud" || currentScene.family === "cuero" ? 1 : 0,
          }}
        />
        {/* barrido de luz coreografiado al cambiar de universo olfativo */}
        {!reduceMotion && (
          <motion.div
            key={`sweep-${currentScene.family}`}
            aria-hidden
            className="pointer-events-none absolute inset-y-0 -left-1/3 w-1/3 skew-x-12 bg-gradient-to-r from-transparent via-[rgba(255,248,220,0.5)] to-transparent"
            initial={{ x: "-30vw", opacity: 0 }}
            animate={{ x: "150vw", opacity: [0, 1, 0] }}
            transition={{ duration: 1.5, ease: SILK }}
          />
        )}
      </div>

      {/* Degradado inferior: separa la escena de la invitación a deslizar */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 h-48 bg-[linear-gradient(to_top,#faf7f2_0%,rgba(250,247,242,0.92)_26%,rgba(250,247,242,0.45)_58%,transparent_100%)]"
      />

      <motion.div style={{ y: contentY, opacity: contentOpacity }} className="relative flex w-full flex-col items-center">
        <motion.p
          className="eyebrow mb-4 text-[0.62rem] text-gilt"
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: SILK, delay: 0.1 }}
        >
          Kiosco digital · Alta perfumería
        </motion.p>

        {/* Arco imperial con el colibrí en grande y escenografía olfativa */}
        <div
          className="hb-interactive relative"
          style={{ width: "min(calc(33svh * 0.75), 68vw)" }}
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
        >
          {/* Polvo de oro ambiental alrededor del emblema */}
          <span aria-hidden className="pointer-events-none absolute -left-[18%] top-[30%] h-1.5 w-1.5 rotate-45 bg-goldline/70 hb-sparkle" />
          <span aria-hidden className="pointer-events-none absolute -right-[14%] top-[22%] h-1 w-1 rotate-45 bg-champagne/80 hb-sparkle" style={{ animationDelay: "1.2s" }} />
          <span aria-hidden className="pointer-events-none absolute -right-[20%] top-[58%] h-2 w-2 rotate-45 bg-goldline/50 hb-sparkle" style={{ animationDelay: "2.1s" }} />
          <span aria-hidden className="pointer-events-none absolute -left-[12%] top-[66%] h-1 w-1 rotate-45 bg-champagne/60 hb-sparkle" style={{ animationDelay: "0.6s" }} />

          <Niche progress={progress} scenery={currentScene.family}>
            <div className="mb-[17%] w-[122%] shrink-0">
              <Hummingbird
                progress={progress}
                pose="hover"
                beat="vivid"
                direction={sceneIdx % 2 === 0 ? "left" : "right"}
                sparkle
                glow
                accent={SCENERY_TONES[currentScene.family].accent}
                className="w-full"
                strokeWidth={0.8}
                title="Colibrí esmeralda, emblema de Krem Essentia"
              />
            </div>
          </Niche>
        </div>

        {/* Selector de paisajes olfativos alrededor del colibrí */}
        <motion.div
          className="mt-4 flex flex-col items-center gap-2"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, ease: SILK, delay: 0.5 }}
        >
          <div className="flex flex-wrap items-center justify-center gap-1.5 px-2" role="tablist" aria-label="Paisajes olfativos del colibrí">
            {HERO_SCENERY_THEMES.map((sc, i) => {
              const active = i === sceneIdx;
              return (
                <button
                  key={sc.family}
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setSceneIdx(i);
                    setPaused(true);
                  }}
                  className={cn(
                    "group relative inline-flex min-h-8 items-center gap-2 overflow-hidden border px-3 py-1.5 transition-colors duration-200",
                    active
                      ? "border-ink bg-ink text-goldline shadow-[0_8px_20px_-12px_rgba(44,37,25,0.75)]"
                      : "border-oldgold/45 bg-ivory/75 text-bronze hover:border-champagne hover:bg-alabaster hover:text-ink"
                  )}
                >
                  <FamilyIcon
                    id={sc.family}
                    size={13}
                    className={cn("transition-opacity duration-200", active ? "opacity-95" : "opacity-55 group-hover:opacity-90")}
                  />
                  <span className="eyebrow text-[0.52rem] tracking-[0.22em]">{sc.short}</span>
                  {active && !paused && !reduceMotion && (
                    <span aria-hidden className="absolute inset-x-0 bottom-0 h-[2px] bg-goldline/25">
                      <span key={`prog-${sceneIdx}`} className="hb-selector-progress block h-full bg-goldline" />
                    </span>
                  )}
                  {active && (paused || reduceMotion) && (
                    <span aria-hidden className="absolute inset-x-0 bottom-0 h-[2px] bg-goldline/70" />
                  )}
                </button>
              );
            })}
          </div>
          <AnimatePresence mode="wait">
            <motion.p
              key={currentScene.family}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.4, ease: SILK }}
              className="font-serif text-[0.95rem] italic text-gilt"
            >
              {currentScene.title} — <span className="text-bronze/85">{currentScene.subtitle}</span>
            </motion.p>
          </AnimatePresence>
        </motion.div>

        {/* Nombre de la boutique */}
        <div className="mt-5">
          <motion.p
            className="flex items-center justify-center gap-5"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, ease: SILK, delay: 0.65 }}
            aria-hidden
          >
            <span className="h-px w-12 bg-oldgold/50 sm:w-20" />
            <span className="eyebrow text-[clamp(0.72rem,1.7vmin,1.05rem)] tracking-[0.62em] text-gilt">Krem</span>
            <span className="h-px w-12 bg-oldgold/50 sm:w-20" />
          </motion.p>
          <h1
            aria-label="Krem Essentia"
            className="mt-2.5 pl-[0.12em] font-display text-[clamp(2.4rem,8.2vmin,6rem)] leading-none tracking-[0.12em] text-ink"
          >
            {WORD.map((ch, i) => (
              <motion.span
                key={i}
                aria-hidden
                className="inline-block"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, ease: SILK, delay: 0.8 + i * 0.05 }}
              >
                {ch}
              </motion.span>
            ))}
          </h1>
        </div>

        <motion.p
          className="mt-2.5 font-serif text-[clamp(1.12rem,2.5vmin,1.65rem)] italic text-bronze"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, ease: SILK, delay: 1.3 }}
        >
          El aroma es un vuelo breve que la memoria hace eterno
        </motion.p>

        <div className="mt-3.5 w-full max-w-[520px]">
          <Divider progress={progress} />
        </div>

        <motion.div
          className="mt-4 flex flex-wrap items-center justify-center gap-4"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: SILK, delay: 1.5 }}
        >
          <button
            onClick={onExplore}
            className="eyebrow min-h-14 border border-ink bg-ink px-9 text-[0.64rem] text-goldline transition-colors duration-200 hover:bg-umber"
          >
            Explorar fragancias
          </button>
          <button
            onClick={onNews}
            className="eyebrow min-h-14 border border-oldgold/70 bg-ivory/50 px-9 text-[0.64rem] text-ink transition-colors duration-200 hover:border-champagne hover:bg-alabaster"
          >
            Nuevos lanzamientos
          </button>
        </motion.div>

        <motion.button
          onClick={onAtelier}
          className="group mt-5 inline-flex items-center gap-2.5"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, ease: SILK, delay: 1.7 }}
        >
          <span className="h-px w-8 bg-oldgold/40 transition-colors group-hover:bg-champagne" />
          <span className="eyebrow text-[0.56rem] text-umber/85 underline decoration-oldgold/40 underline-offset-4 transition-colors group-hover:text-ink">
            o descubra su aroma en el Atelier
          </span>
          <span className="h-px w-8 bg-oldgold/40 transition-colors group-hover:bg-champagne" />
        </motion.button>
      </motion.div>

      {/* Invitación a deslizar */}
      <motion.button
        onClick={onNews}
        aria-label="Deslice para explorar"
        className="absolute bottom-3 left-1/2 flex -translate-x-1/2 flex-col items-center gap-1.5"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.6, delay: 1.9 }}
      >
        <span className="eyebrow whitespace-nowrap text-[0.54rem] text-umber/90">
          <span className="hidden sm:inline">Deslice para descubrir el universo olfativo</span>
          <span className="sm:hidden">Deslice para descubrir</span>
        </span>
        <span className="relative block h-6 w-px bg-oldgold/40 sm:h-7">
          <span className="hint-drip absolute inset-0 bg-champagne" />
        </span>
        <ChevronIcon size={16} className="breathe text-gilt" />
      </motion.button>
    </section>
  );
}
