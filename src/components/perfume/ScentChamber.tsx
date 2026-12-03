import { useEffect, useId, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  OCCASIONS,
  PRICE_MODES,
  SEASONS,
  SIZE_LABEL,
  TIMES,
  availableSizes,
  brandOf,
  categoryOf,
  familyOf,
  formatPrice,
  genderOf,
  priceForSize,
  longevityLabel,
  sillageLabel,
  similarTo,
  type Perfume,
  type PriceMode,
} from "../../data";
import { SILK, useDrawIn, useTimedProgress } from "../../lib/draw";
import { cn } from "../../utils/cn";
import { Bottle } from "../art/Bottle";
import { DPath } from "../art/DPath";
import { Hummingbird } from "../art/Hummingbird";
import { CloseIcon, DiamondIcon, MoonIcon, OccasionIcon, SeasonIcon, SunIcon } from "../art/Icons";
import { DecoFrame, Divider, Niche, Sunburst } from "../art/Ornaments";
import { ALL_SCENERY_META, BackdropScenery, SCENERY_TONES } from "../art/Scenery";
import { Reveal, Whisper } from "../ui/Reveal";
import { TickMeter } from "../ui/Meter";
import { NoteEmojiMedallion, getNoteVisual } from "./NoteBadge";

/* ------------------------------------------------------------------ */

function SectionHead({ numeral, kicker, title }: { numeral: string; kicker: string; title: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const progress = useDrawIn(ref, { duration: 2 });
  return (
    <div ref={ref} className="mb-7">
      <Divider progress={progress} className="mx-0 max-w-[340px]" />
      <p className="eyebrow mt-3 text-gilt">
        {numeral} · {kicker}
      </p>
      <h2 className="mt-2 font-display text-[1.65rem] leading-tight tracking-wide text-ink sm:text-[2rem]">{title}</h2>
    </div>
  );
}

/* ---------------------------- Pirámide ------------------------------ */

const TIERS = [
  { key: "top" as const, numeral: "I", title: "Notas de Salida", lead: "La primera impresión", time: "De 0 a 15 minutos", path: "m120 8 23.6 60H96.4Z", ty: 54 },
  { key: "heart" as const, numeral: "II", title: "Notas de Corazón", lead: "El alma de la fragancia", time: "De 15 minutos a 3 horas", path: "M92.5 78h55l31.5 80H61Z", ty: 128 },
  { key: "base" as const, numeral: "III", title: "Notas de Fondo", lead: "La estela que perdura", time: "A partir de 3 horas", path: "M57.6 168h124.8l32.8 84H24.8Z", ty: 222 },
];

function Pyramid({ perfume }: { perfume: Perfume }) {
  const [active, setActive] = useState(0);
  const [auto, setAuto] = useState(true);
  const ref = useRef<HTMLDivElement>(null);
  const svgUid = useId().replace(/:/g, "");
  const progress = useDrawIn(ref, { duration: 2.4 });

  useEffect(() => {
    if (!auto) return;
    const t = setInterval(() => setActive((a) => (a + 1) % 3), 5200);
    return () => clearInterval(t);
  }, [auto]);

  const select = (i: number) => {
    setAuto(false);
    setActive(i);
  };

  return (
    <div ref={ref} className="grid items-center gap-8 sm:grid-cols-[minmax(0,240px)_1fr] sm:gap-10">
      <svg viewBox="0 0 240 262" className="mx-auto block w-full max-w-[240px]" fill="none" role="img" aria-label="Pirámide olfativa">
        <defs>
          <linearGradient id={`${svgUid}-pyr-gold`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#F0DC9A" />
            <stop offset="0.5" stopColor="#D4AF37" />
            <stop offset="1" stopColor="#A98228" />
          </linearGradient>
        </defs>
        {TIERS.map((t, i) => (
          <g key={t.key} id={`${svgUid}-pyramid-tier-${t.key}`}>
            <DPath d={t.path} progress={progress} range={[i * 0.18, i * 0.18 + 0.5]} stroke="#C5A059" strokeWidth={1.2} />
            <motion.path
              d={t.path}
              fill={`url(#${svgUid}-pyr-gold)`}
              initial={false}
              animate={{ opacity: active === i ? 0.95 : 0.0 }}
              transition={{ duration: 0.9, ease: SILK }}
              className="cursor-pointer"
              onClick={() => select(i)}
            />
            <path d={t.path} fill="transparent" className="cursor-pointer" onClick={() => select(i)} />
            <text
              x="120"
              y={t.ty}
              textAnchor="middle"
              fontFamily="Cinzel Decorative, serif"
              fontSize={i === 0 ? 15 : 19}
              fill={active === i ? "#2C2519" : "#85651F"}
              style={{ pointerEvents: "none", transition: "fill .8s" }}
            >
              {t.numeral}
            </text>
          </g>
        ))}
        <DPath d="M120 -4 V4" progress={progress} range={[0.6, 0.8]} stroke="#D4AF37" strokeWidth={1.2} />
        <DPath d="M8 258 H232" progress={progress} range={[0.5, 1]} stroke="#C5A059" strokeWidth={1} />
      </svg>

      <div className="space-y-2 sm:pl-9">
        {TIERS.map((t, i) => {
          const on = active === i;
          return (
            <button
              key={t.key}
              onClick={() => select(i)}
              aria-pressed={on}
              className={cn(
                "relative block w-full border-l-2 py-4 pl-5 pr-2 text-left transition-all duration-700 sm:pl-7",
                on ? "border-champagne bg-gradient-to-r from-champagne/10 to-transparent opacity-100" : "border-oldgold/30 opacity-55 hover:opacity-90"
              )}
            >
              {on && (
                <motion.div
                  layoutId="pyramid-guide"
                  transition={{ duration: 1.05, ease: SILK }}
                  className="pointer-events-none absolute -left-11 top-3 hidden w-10 sm:block"
                  aria-hidden
                >
                  <Hummingbird pose="hover" beat="vivid" direction="right" sparkle glow strokeWidth={1.5} className="w-full" />
                </motion.div>
              )}
              <div className="flex items-baseline gap-4">
                <span className="w-9 shrink-0 font-display text-xl text-gilt">{t.numeral}</span>
                <div>
                  <p className="eyebrow text-[0.62rem] text-gilt">{t.title}</p>
                  <p className="font-serif text-[1.05rem] italic text-bronze">
                    {t.lead} · {t.time}
                  </p>
                </div>
              </div>
              <ul className="mt-3.5 flex flex-wrap gap-2.5 pl-[3.25rem]">
                {perfume.notes[t.key].map((n) => {
                  const vis = getNoteVisual(n);
                  return (
                    <li
                      key={n}
                      className="flex items-center gap-2.5 border border-oldgold/40 bg-ivory/80 px-3 py-1.5 shadow-[0_6px_16px_-12px_rgba(44,37,25,0.35)]"
                    >
                      <NoteEmojiMedallion note={n} size="md" />
                      <div className="leading-tight">
                        <span className="block font-serif text-[1.22rem] text-ink sm:text-[1.32rem]">{n}</span>
                        <span className="eyebrow block text-[0.46rem] tracking-[0.22em] text-gilt">{vis.familyLabel}</span>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* ------------------------------ Acordes ----------------------------- */

function AccordBar({ name, level, delay }: { name: string; level: number; delay: number }) {
  return (
    <div>
      <div className="mb-2 flex items-baseline justify-between">
        <span className="font-serif text-[1.3rem] text-ink">{name}</span>
        <span className="eyebrow text-[0.56rem] text-gilt">{level * 10}</span>
      </div>
      <div className="relative h-[3px] bg-oldgold/20">
        <motion.div
          className="absolute inset-y-0 left-0 bg-gradient-to-r from-oldgold via-champagne to-goldline"
          initial={{ width: 0 }}
          whileInView={{ width: `${level * 10}%` }}
          viewport={{ once: true }}
          transition={{ duration: 1.9, ease: SILK, delay }}
        />
      </div>
    </div>
  );
}

/* --------------------------- Momento ideal -------------------------- */

function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="relative border border-oldgold/35 bg-gradient-to-b from-ivory to-alabaster/70 p-5 text-center">
      <span className="absolute -top-px left-1/2 h-px w-12 -translate-x-1/2 bg-champagne" />
      <p className="eyebrow mb-4 text-[0.6rem] text-gilt">{title}</p>
      {children}
    </div>
  );
}

function Moment({ perfume }: { perfume: Perfume }) {
  const occ = OCCASIONS[perfume.occasion];
  const dayOn = perfume.time !== "noche";
  const nightOn = perfume.time !== "dia";
  return (
    <div className="grid gap-4 sm:grid-cols-[1fr_1.5fr_1fr]">
      <Panel title="Hora del día">
        <div className="flex items-center justify-center gap-7">
          <div className={cn("flex flex-col items-center gap-2 transition-opacity", dayOn ? "text-gilt" : "text-oldgold/30")}>
            <SunIcon size={42} />
            <span className="eyebrow text-[0.52rem]">Día</span>
          </div>
          <span className="h-12 w-px bg-oldgold/30" />
          <div className={cn("flex flex-col items-center gap-2 transition-opacity", nightOn ? "text-gilt" : "text-oldgold/30")}>
            <MoonIcon size={42} />
            <span className="eyebrow text-[0.52rem]">Noche</span>
          </div>
        </div>
        <p className="mt-4 font-serif text-lg italic text-bronze">{TIMES[perfume.time]}</p>
      </Panel>

      <Panel title="Estaciones">
        <div className="grid grid-cols-4 gap-0.5">
          {SEASONS.map((s) => {
            const on = perfume.seasons.includes(s.id);
            return (
              <div key={s.id} className={cn("flex min-w-0 flex-col items-center gap-2", on ? "text-gilt" : "text-oldgold/35")}>
                <SeasonIcon id={s.id} size={34} />
                <span className="text-[0.68rem] font-medium uppercase tracking-[0.06em]">{s.label}</span>
              </div>
            );
          })}
        </div>
        <p className="mt-4 font-serif text-lg italic text-bronze">
          {perfume.seasons.length === 4 ? "Todo el año" : perfume.seasons.map((s) => SEASONS.find((x) => x.id === s)!.label.toLowerCase()).join(" · ")}
        </p>
      </Panel>

      <Panel title="Ocasión ideal">
        <div className="flex justify-center text-gilt">
          <OccasionIcon id={perfume.occasion} size={42} />
        </div>
        <p className="mt-3 font-serif text-xl text-ink">{occ.label}</p>
        <p className="mt-1 font-serif text-base italic text-bronze">{occ.hint}</p>
      </Panel>
    </div>
  );
}

function PriceMatrixView({ perfume }: { perfume: Perfume }) {
  const [mode, setMode] = useState<PriceMode>("bottle");
  const sizes = availableSizes(perfume, mode);

  return (
    <div>
      <div className="flex flex-wrap gap-2">
        {PRICE_MODES.map((m) => (
          <button
            key={m.id}
            onClick={() => setMode(m.id)}
            aria-pressed={mode === m.id}
            className={cn(
              "eyebrow min-h-11 border px-5 text-[0.55rem] transition-all duration-500",
              mode === m.id ? "border-gilt bg-gilt text-ivory" : "border-goldline/40 text-ink hover:border-gilt"
            )}
          >
            {m.label}
          </button>
        ))}
      </div>
      {sizes.length > 0 ? (
        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {sizes.map((s) => (
            <div key={s} className="border border-goldline/30 px-5 py-4">
              <p className="eyebrow text-[0.56rem] text-gilt">{SIZE_LABEL[s]}</p>
              <p className="mt-2 font-serif text-[1.4rem] italic text-ink">{formatPrice(priceForSize(perfume, mode, s))}</p>
            </div>
          ))}
        </div>
      ) : (
        <p className="mt-5 font-serif text-[1.1rem] italic text-bronze">Presentaciones disponibles bajo consulta en el salón.</p>
      )}
    </div>
  );
}

/* ------------------------------ Cuerpo ------------------------------ */

function ChamberBody({ perfume, onSelect }: { perfume: Perfume; onSelect: (p: Perfume) => void }) {
  const brand = brandOf(perfume);
  const category = categoryOf(perfume);
  const family = familyOf(perfume);
  const gender = genderOf(perfume);
  const progress = useTimedProgress(3.4, 0.45);
  const [landed, setLanded] = useState(false);
  const related = useMemo(() => similarTo(perfume, 4), [perfume]);
  const lon = longevityLabel(perfume.longevity);
  const sil = sillageLabel(perfume.sillage);
  const sceneryMeta = ALL_SCENERY_META[perfume.family];

  useEffect(() => {
    setLanded(false);
    const t = window.setTimeout(() => setLanded(true), 5100);
    return () => window.clearTimeout(t);
  }, [perfume.id]);

  return (
    <div className="relative mx-auto max-w-[1400px] px-5 pb-20 pt-4 sm:px-8 wide:grid wide:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] wide:gap-16 wide:px-12">
      {/* Columna del frasco */}
      <aside className="wide:sticky wide:top-24 wide:self-start">
        <div className="group relative mx-auto mt-16 w-full max-w-[440px] wide:mt-16 wide:w-[min(100%,calc((100svh-17rem)*0.75))] wide:max-w-none">
          {/* Ondas de néctar mientras el colibrí liba suspendido frente al cuello del frasco */}
          {!landed && (
            <div className="pointer-events-none absolute left-[49%] top-[44%] z-20" aria-hidden>
              {[0, 1, 2].map((r) => (
                <span
                  key={r}
                  className="hb-nectar-ring absolute -left-6 -top-6 block h-12 w-12 rounded-full border border-champagne/75"
                  style={{ animationDelay: `${1.6 + r * 0.42}s` }}
                />
              ))}
            </div>
          )}

          {/*
            Coreografía pausada de un colibrí real:
            entra desde la derecha → frena en el aire → se suspende en vuelo
            estacionario frente a las volutas con micro-flotación y aleteo
            visible durante ~2 s → asciende al hombro del arco y se posa.
          */}
          <div className="pointer-events-none absolute left-[80%] top-[12.2%] z-20 w-[27%] -translate-x-[55%] -translate-y-[82.3%]">
            <div className="hb-arrive drop-shadow-[0_8px_16px_rgba(4,99,7,0.24)]">
              {/* micro-flotación del hover: el sello inconfundible del colibrí */}
              <div className={landed ? "" : "hb-hover-bob"}>
                <Hummingbird
                  progress={progress}
                  pose={landed ? "perched" : "hover"}
                  beat="vivid"
                  sparkle={!landed}
                  glow={!landed}
                  flow={!landed}
                  direction="left"
                  strokeWidth={1.1}
                  className="w-full"
                  title="Colibrí esmeralda posado sobre el arco"
                />
              </div>
            </div>
          </div>
          <Niche progress={progress} wisps scenery={perfume.family}>
            <Bottle shape={perfume.bottle.shape} liquid={perfume.bottle.liquid} progress={progress} />
          </Niche>
        </div>

        <Reveal delay={0.6} className="mx-auto mt-7 max-w-[440px] text-center wide:max-w-none">
          <p className="eyebrow text-[0.55rem] text-gilt">Paisaje olfativo · {sceneryMeta.title}</p>
          <p className="mt-1 font-serif text-[0.98rem] italic text-bronze/85">{sceneryMeta.subtitle}</p>
          <p className="eyebrow mt-4 text-[0.58rem] text-gilt">Sensaciones</p>
          <p className="mt-1.5 font-serif text-xl italic leading-snug text-bronze">
            {family.sensations
              .split(" ")
              .slice(0, 4)
              .map((w) => w[0].toUpperCase() + w.slice(1))
              .join(" · ")}
          </p>
        </Reveal>
      </aside>

      {/* Columna narrativa */}
      <main className="mt-12 min-w-0 wide:mt-8">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1.3, ease: SILK, delay: 0.5 }}>
          <p className="eyebrow flex flex-wrap items-center gap-x-3 gap-y-1 text-gilt">
            <span>{brand.name}</span>
            <DiamondIcon size={6} className="text-champagne" />
            <span>{category.label}</span>
          </p>
          <h1 className="mt-4 font-serif text-[clamp(2.8rem,6.4vw,5.6rem)] font-medium leading-[0.92] tracking-tight text-ink">
            {perfume.name}
          </h1>
          <p className="gold-text mt-4 font-serif text-[clamp(1.4rem,2.6vw,2.15rem)] italic leading-snug">{perfume.tagline}</p>
          <ul className="mt-6 flex flex-wrap gap-2">
            {perfume.isNew && (
              <li className="eyebrow inline-flex items-center gap-2 bg-ink px-3 py-2 text-[0.58rem] text-goldline">
                <DiamondIcon size={7} /> Nuevo lanzamiento
              </li>
            )}
            <li className="eyebrow border border-oldgold/50 px-3 py-2 text-[0.58rem] text-bronze">{family.label}</li>
            <li className="eyebrow border border-oldgold/50 px-3 py-2 text-[0.58rem] text-bronze">{gender.label}</li>
            <li className="eyebrow border border-oldgold/50 px-3 py-2 text-[0.58rem] text-bronze">{brand.origin}</li>
            <li className="eyebrow inline-flex items-center gap-2 border border-champagne/60 px-3 py-2 text-[0.58rem] text-gilt">
              {formatPrice(perfume.price)}
            </li>
          </ul>
        </motion.div>

        {/* I. El perfume habla */}
        <section className="mt-16">
          <SectionHead numeral="I" kicker="Relato" title="El perfume habla" />
          <div className="relative pl-1">
            <span aria-hidden className="pointer-events-none absolute -left-1 -top-8 select-none font-display text-[5.5rem] leading-none text-champagne/35">
              “
            </span>
            <Whisper
              text={perfume.story}
              className="relative font-serif text-[clamp(1.4rem,2.3vw,2rem)] italic leading-[1.4] text-ink"
            />
          </div>
          <Reveal delay={0.2} className="mt-8 border-l-2 border-champagne/70 pl-5">
            <p className="eyebrow text-[0.6rem] text-gilt">Quién lo lleva</p>
            <p className="mt-2 font-serif text-[1.35rem] leading-snug text-bronze">{perfume.persona}</p>
          </Reveal>
          {perfume.extra && (
            <Reveal delay={0.2} className="mt-8">
              <DecoFrame className="bg-alabaster/60 px-7 py-6">
                <p className="eyebrow text-[0.6rem] text-gilt">Nuevo lanzamiento</p>
                <p className="mt-2 font-serif text-[1.25rem] italic leading-relaxed text-bronze">{perfume.extra}</p>
              </DecoFrame>
            </Reveal>
          )}
        </section>

        {/* II. Pirámide */}
        <section className="mt-20">
          <SectionHead numeral="II" kicker="Evolución sobre la piel" title="Pirámide olfativa" />
          <Pyramid perfume={perfume} />
        </section>

        {/* III. Acordes y carácter */}
        <section className="mt-20">
          <SectionHead numeral="III" kicker="Acordes y carácter" title="El alma de la fragancia" />
          <div className="grid gap-12 sm:grid-cols-2 sm:gap-14">
            <div className="space-y-6">
              {perfume.accords.map((a, i) => (
                <AccordBar key={a.name} name={a.name} level={a.level} delay={0.15 + i * 0.15} />
              ))}
            </div>
            <div className="space-y-9">
              <div>
                <div className="mb-3 flex items-baseline justify-between gap-3">
                  <p className="eyebrow text-[0.62rem] text-gilt">Longevidad</p>
                  <p className="font-serif text-xl italic text-ink">{lon.title}</p>
                </div>
                <TickMeter value={perfume.longevity} />
                <p className="mt-3 font-serif text-[1.05rem] italic text-bronze">{lon.detail}</p>
              </div>
              <div>
                <div className="mb-3 flex items-baseline justify-between gap-3">
                  <p className="eyebrow text-[0.62rem] text-gilt">Estela · Sillage</p>
                  <p className="font-serif text-xl italic text-ink">{sil.title}</p>
                </div>
                <TickMeter value={perfume.sillage} />
                <p className="mt-3 font-serif text-[1.05rem] italic text-bronze">{sil.detail}</p>
              </div>
            </div>
          </div>
        </section>

        {/* IV. Momento ideal */}
        <section className="mt-20">
          <SectionHead numeral="IV" kicker="Momento y clima" title="Cuándo llevarlo" />
          <Moment perfume={perfume} />
        </section>

        {/* V. Afines */}
        <section className="mt-20">
          <SectionHead numeral="V" kicker="Presentaciones" title="Precios" />
          <PriceMatrixView perfume={perfume} />
        </section>

        <section className="mt-20">
          <div className="flex items-end justify-between gap-4">
            <SectionHead numeral="VI" kicker="Sugerencias del sommelier" title="Fragancias afines" />
            <div className="mb-8 hidden w-20 sm:block" aria-hidden>
              <Hummingbird pose="perched" perch direction="left" strokeWidth={1.3} className="w-full" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {related.map((r, i) => (
              <Reveal key={r.id} delay={i * 0.1}>
                <button onClick={() => onSelect(r)} className="group block w-full text-left" aria-label={`Ver ${r.name}`}>
                  <div className="mx-auto w-[88%] transition-transform duration-700 group-hover:-translate-y-1">
                    <Niche rays={false}>
                      <Bottle shape={r.bottle.shape} liquid={r.bottle.liquid} />
                    </Niche>
                  </div>
                  <p className="eyebrow mt-3 truncate text-center text-[0.52rem] text-gilt">{brandOf(r).name}</p>
                  <p className="mt-1 text-center font-serif text-[1.15rem] leading-tight text-ink">{r.name}</p>
                </button>
              </Reveal>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}

/* ------------------------------ Cámara ------------------------------ */

export function ScentChamber({
  perfume,
  onClose,
  onSelect,
}: {
  perfume: Perfume;
  onClose: () => void;
  onSelect: (p: Perfume) => void;
}) {
  const scroller = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const select = (p: Perfume) => {
    scroller.current?.scrollTo({ top: 0 });
    onSelect(p);
  };

  return (
    <motion.div
      ref={scroller}
      data-lenis-prevent
      role="dialog"
      aria-modal="true"
      aria-label={`Cámara olfativa: ${perfume.name}`}
      className="paper-grain fixed inset-0 z-50 overflow-y-auto overscroll-contain bg-ivory-wash"
      initial={{ opacity: 0, clipPath: "circle(6% at 50% 45%)" }}
      animate={{ opacity: 1, clipPath: "circle(150% at 50% 45%)" }}
      exit={{ opacity: 0, transition: { duration: 0.8, ease: SILK } }}
      transition={{ duration: 1.3, ease: SILK }}
    >
      {/* Sol, baño de color y paisaje olfativo de fondo */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[120svh] overflow-hidden" aria-hidden>
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: SCENERY_TONES[perfume.family].wash,
            opacity: perfume.family === "oud" || perfume.family === "cuero" ? 0.55 : 0.9,
          }}
        />
        <div className="absolute left-1/2 top-[34%] w-[170vmax] max-w-none -translate-x-1/2 -translate-y-1/2 opacity-[0.2]">
          <Sunburst rays={64} className="h-auto w-full" />
        </div>
        <div className="absolute inset-0 opacity-80">
          <BackdropScenery family={perfume.family} />
        </div>
        {/* velo de atmósfera para los universos oscuros, en sintonía con el Hero */}
        <div
          className="absolute inset-0"
          style={{
            backgroundColor:
              perfume.family === "oud"
                ? "rgba(224, 218, 240, 0.60)"
                : perfume.family === "cuero"
                  ? "rgba(240, 231, 214, 0.58)"
                  : "transparent",
            opacity: perfume.family === "oud" || perfume.family === "cuero" ? 1 : 0,
          }}
        />
      </div>

      <header className="sticky top-0 z-30 flex items-center justify-between gap-4 bg-ivory/85 px-5 py-3 backdrop-blur-md sm:px-8 wide:px-12">
        <div className="flex items-center gap-3">
          <Hummingbird className="w-10" flutter={false} strokeWidth={2.4} />
          <div className="leading-tight">
            <p className="eyebrow hidden whitespace-nowrap text-[0.58rem] text-gilt sm:block">Krem Essentia</p>
            <p className="whitespace-nowrap font-serif text-lg italic text-ink">Cámara Olfativa</p>
          </div>
        </div>
        <button
          onClick={onClose}
          className="group flex min-h-12 shrink-0 items-center gap-3 whitespace-nowrap border border-oldgold/60 px-4 text-ink transition-colors duration-500 hover:bg-ink hover:text-goldline sm:px-5"
        >
          <span className="eyebrow text-[0.62rem]">
            <span className="hidden sm:inline">Volver al catálogo</span>
            <span className="sm:hidden">Volver</span>
          </span>
          <CloseIcon size={16} />
        </button>
        <span className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-champagne/60 to-transparent" />
      </header>

      <div className="relative">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={perfume.id}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5, ease: SILK }}
          >
            <ChamberBody perfume={perfume} onSelect={select} />
          </motion.div>
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
