import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  FAMILIES,
  GENDERS,
  PERFUMES,
  brandOf,
  familyOf,
  formatPrice,
  longevityLabel,
  minPrice,
  sillageLabel,
  type FamilyId,
  type Gender,
  type Perfume,
} from "../../data";
import { SILK, useTimedProgress } from "../../lib/draw";
import { getLenis } from "../../lib/lenis";
import { cn } from "../../utils/cn";
import { Hummingbird } from "../art/Hummingbird";
import { CloseIcon, DiamondIcon, OccasionIcon, SeasonIcon, TimeIcon } from "../art/Icons";
import { DecoFrame, Divider, Sunburst } from "../art/Ornaments";
import { PerfumeCard } from "../perfume/PerfumeCard";

const PRICE_TIERS = [
  { id: "esencial", numeral: "I", label: "Esencial", hint: "Hasta L 100", min: 0, max: 100 },
  { id: "precioso", numeral: "II", label: "Precioso", hint: "L 100 - L 250", min: 100, max: 250 },
  { id: "exquisito", numeral: "III", label: "Exquisito", hint: "L 250 - L 450", min: 250, max: 450 },
  { id: "excepcional", numeral: "IV", label: "Excepcional", hint: "M?s de L 450", min: 450, max: null as number | null },
];
const PRICE_MAX = 700;
const REVEAL_STEP = 4;

/* ------------------------------ utilidades ----------------------------- */

/**
 * Afinidad 0-100: satisfacción de los tres capítulos (peso alto) matizada por la
 * categoría percibida de la composición (peso bajo), para que el orden respire.
 */
function scoreFor(p: Perfume, families: FamilyId[], gender: Gender | null, tierId: string | null): number {
  let pts = 40;
  if (families.length) {
    const rank = families.indexOf(p.family);
    pts += 19 - Math.min(9, Math.max(0, rank) * 3);
  } else {
    pts += 6;
  }
  if (gender) pts += p.gender === gender ? 11 : 5.5;
  else pts += 3;
  const tier = tierId ? PRICE_TIERS.find((t) => t.id === tierId) : null;
  if (tier) {
    const hi = tier.max ?? PRICE_MAX;
    const mid = (tier.min + hi) / 2;
    const half = (hi - tier.min) / 2 || 1;
    const pp = minPrice(p.prices) || p.price; pts += 13 - Math.min(13, (Math.abs(pp - mid) / half) * 9);
  } else {
    pts += 4;
  }
  const accordAvg = p.accords.reduce((a, b) => a + b.level, 0) / Math.max(1, p.accords.length);
  pts += accordAvg * 0.55 + (p.longevity + p.sillage) / 22;
  pts += (p.notes.top.length + p.notes.heart.length + p.notes.base.length) * 0.3;
  return Math.max(46, Math.min(97.4, pts));
}

function noteCloud(results: Perfume[]) {
  const tally = new Map<string, number>();
  for (const p of results)
    for (const n of [...p.notes.heart, ...p.notes.base, ...p.notes.top]) tally.set(n, (tally.get(n) ?? 0) + 1);
  const max = Math.max(1, ...[...tally.values()]);
  return [...tally.entries()]
    .map(([note, count]) => ({ note, count, weight: count / max }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 9);
}

/* ------------------------------- capítulos ------------------------------ */

function Chapter({
  numeral,
  title,
  lead,
  answered,
  last = false,
  children,
}: {
  numeral: string;
  title: string;
  lead: string;
  answered: boolean;
  last?: boolean;
  children: ReactNode;
}) {
  return (
    <section className="relative pl-11">
      {!last && <span aria-hidden className="absolute left-[13px] top-9 h-[calc(100%-8px)] w-px bg-oldgold/30" />}
      <motion.span
        aria-hidden
        className={cn(
          "absolute left-0 top-1 flex h-[27px] w-[27px] items-center justify-center border font-display text-[0.72rem] leading-none transition-colors duration-300",
          answered ? "border-ink bg-ink text-goldline" : "border-oldgold/50 bg-ivory text-gilt/70"
        )}
        animate={answered ? { scale: [1, 1.22, 1] } : { scale: 1 }}
        transition={{ duration: 0.35, ease: SILK }}
      >
        {numeral}
      </motion.span>
      <h3 className="font-serif text-[1.45rem] leading-tight text-ink sm:text-[1.6rem]">{title}</h3>
      <p className="mt-1.5 font-serif text-[1.02rem] italic leading-snug text-bronze/85">{lead}</p>
      <div className="mt-5">{children}</div>
    </section>
  );
}

/** Voz de respuesta del formulario: táctil, grande, con rombo de selección. */
function Answer({
  on,
  onClick,
  children,
  className,
  title,
}: {
  on: boolean;
  onClick: () => void;
  children: ReactNode;
  className?: string;
  title?: string;
}) {
  return (
    <button
      onClick={onClick}
      aria-pressed={on}
      title={title}
      className={cn(
        "eyebrow group relative inline-flex min-h-12 items-center gap-2.5 overflow-hidden border px-4 text-[0.56rem] transition-[color,background-color,border-color,opacity,transform] duration-200 active:scale-[0.985]",
        on
          ? "border-ink bg-ink text-goldline"
          : "border-oldgold/45 bg-ivory text-bronze hover:-translate-y-0.5 hover:border-champagne hover:bg-alabaster",
        className
      )}
    >
      <span
        aria-hidden
        className={cn("absolute inset-x-0 bottom-0 h-0 bg-champagne/10 transition-[color,background-color,border-color,opacity,transform] duration-200 group-hover:h-full", on && "opacity-0")}
      />
      <span className="relative flex items-center gap-2.5">
        <DiamondIcon size={5} className={on ? "text-goldline" : "text-oldgold/40 group-hover:text-champagne"} />
        {children}
      </span>
    </button>
  );
}

/* ----------------------------- regla de precio -------------------------- */

/**
 * Escala de inversión: cuatro peldaños que deslizan una banda sobre el regla de
 * precios. Las etiquetas viven en los peldaños (nunca se truncan) y la escala
 * responde como un instrumento.
 */
function PriceRuler({ value, onChange }: { value: string | null; onChange: (v: string | null) => void }) {
  const ticks = [0, 50, 100, 150, 200, 250, 300];
  const active = value ? PRICE_TIERS.find((t) => t.id === value) : null;
  const bandLeft = ((active?.min ?? 0) / PRICE_MAX) * 100;
  const bandWidth = (((active?.max ?? PRICE_MAX) - (active?.min ?? 0)) / PRICE_MAX) * 100;

  return (
    <div>
      <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
        {PRICE_TIERS.map((t) => {
          const on = value === t.id;
          return (
            <button
              key={t.id}
              onClick={() => onChange(on ? null : t.id)}
              aria-pressed={on}
              className={cn(
                "group flex min-h-[58px] flex-col items-center justify-center gap-1 border px-1 py-2 text-center transition-[color,background-color,border-color,opacity,transform] duration-200 active:scale-[0.97]",
                on ? "border-ink bg-ink text-goldline" : "border-oldgold/45 bg-ivory text-bronze hover:border-champagne hover:bg-alabaster"
              )}
            >
              <span className={cn("font-display text-[0.82rem] leading-none", on ? "text-goldline" : "text-gilt/80")}>{t.numeral}</span>
              <span className="mt-0.5 w-full truncate px-0.5 text-center text-[0.6rem] font-medium uppercase leading-none tracking-[0.08em]">{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* la escala, como instrumento de lectura */}
      <div className="relative mt-5 h-[46px] select-none">
        <span aria-hidden className="absolute inset-x-0 top-[6px] h-[9px] border-y border-oldgold/30 bg-champagne/[0.07]" />
        {PRICE_TIERS.map((t) => {
          const left = (t.min / PRICE_MAX) * 100;
          const width = (((t.max ?? PRICE_MAX) - t.min) / PRICE_MAX) * 100;
          return (
            <span
              key={t.id}
              aria-hidden
              className={cn("absolute top-[6px] h-[9px] border-r border-oldgold/25 transition-colors duration-300", active?.id === t.id && "bg-goldline/20")}
              style={{ left: `${left}%`, width: `${width}%` }}
            />
          );
        })}
        <AnimatePresence>
          {active && (
            <motion.span
              layout
              initial={{ opacity: 0, scaleY: 0.4 }}
              animate={{ opacity: 1, scaleY: 1 }}
              exit={{ opacity: 0, scaleY: 0.4 }}
              transition={{ duration: 0.3, ease: SILK }}
              style={{ left: `${bandLeft}%`, width: `${bandWidth}%` }}
              className="absolute top-[4px] h-[13px] border-y-2 border-ink bg-ink"
            >
              <span className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-goldline/70" />
              <span className="absolute -bottom-[7px] left-1/2 h-px w-6 -translate-x-1/2 bg-gilt" />
              <span className="absolute -bottom-[10px] left-1/2 h-[7px] w-px -translate-x-1/2 bg-gilt" />
            </motion.span>
          )}
        </AnimatePresence>
        {ticks.map((t) => (
          <span key={t} aria-hidden className="absolute top-[15px] flex flex-col items-center" style={{ left: `${(t / PRICE_MAX) * 100}%` }}>
            <span className="h-[5px] w-px bg-oldgold/45" />
            <span className="mt-1 font-serif text-[0.7rem] italic leading-none text-bronze/55">{t === 300 ? "300+" : t}</span>
          </span>
        ))}
      </div>

      <p className="eyebrow mt-2.5 flex flex-wrap items-center gap-x-2.5 text-[0.46rem] leading-relaxed text-gilt/85">
        {active ? (
          <>
            <span className="font-serif text-[0.95rem] italic normal-case tracking-normal text-ink">{active.label}</span>
            <span>{active.hint}</span>
            <span aria-hidden className="h-2.5 w-px bg-oldgold/40" />
            <button onClick={() => onChange(null)} className="underline decoration-oldgold/60 underline-offset-4 hover:text-ink">
              liberar
            </button>
          </>
        ) : (
          "Elija un peldaño para acotar la inversión del salón"
        )}
      </p>
    </div>
  );
}

/* ------------------------------ retrato olfativo ------------------------ */

function Portrait({
  results,
  families,
  gender,
  tierId,
  answered,
}: {
  results: Perfume[];
  families: FamilyId[];
  gender: Gender | null;
  tierId: string | null;
  answered: boolean;
}) {
  const avgLon = results.length ? results.reduce((a, p) => a + p.longevity, 0) / results.length : 0;
  const avgSil = results.length ? results.reduce((a, p) => a + p.sillage, 0) / results.length : 0;
  const lon = longevityLabel(Math.round(avgLon));
  const sil = sillageLabel(Math.round(avgSil));
  const tier = tierId ? PRICE_TIERS.find((t) => t.id === tierId) : null;
  const fams = families.map((f) => FAMILIES.find((x) => x.id === f)!.label);

  const line = answered
    ? results.length
      ? `Su retrato: un aroma ${fams.length ? `de familia ${fams.slice(0, 2).join(" y ")}` : "aún libre de familia"}${
          gender ? `, para ${GENDERS.find((g) => g.id === gender)!.label.toLowerCase()}` : ""
        }, con una estela ${sil.title.toLowerCase()} y una persistencia ${lon.title.toLowerCase()}${
          tier ? `, dentro de una inversión ${tier.label.toLowerCase()}` : ""
        }.`
      : "La ficha, tal como está, no admite concesión alguna: el salón no encuentra quien la vista."
    : "Responda a lo que dicta su memoria y el perfumista trazará su retrato olfativo.";

  return (
    <div className="border-t border-oldgold/25 px-6 pb-6 pt-5 sm:px-8">
      <div className="flex items-baseline gap-3">
        <span className="font-display text-[0.68rem] tracking-[0.3em] text-gilt">Retrato</span>
        <span className="h-px flex-1 bg-oldgold/30" />
        <span className="eyebrow text-[0.46rem] text-gilt">{answered ? "en curso" : "sin responder"}</span>
      </div>
      <p className="mt-3 font-serif text-[1.16rem] italic leading-[1.5] text-ink sm:text-[1.28rem]">{line}</p>

      <AnimatePresence initial={false}>
        {answered && results.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4, ease: SILK }}
          >
            <div className="mt-5 grid grid-cols-2 gap-5">
              {[
                { label: "Longevidad media", value: avgLon, detail: lon.title },
                { label: "Estela media", value: avgSil, detail: sil.title },
              ].map((g) => (
                <div key={g.label}>
                  <p className="eyebrow text-[0.46rem] text-gilt">{g.label}</p>
                  <p className="mt-1 font-serif text-[1.1rem] leading-none text-ink">{g.detail}</p>
                  <div className="relative mt-2.5 h-px bg-silk/70">
                    <motion.span
                      className="absolute inset-0 origin-left bg-gradient-to-r from-oldgold to-goldline"
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: g.value / 10 }}
                      transition={{ duration: 0.4, ease: SILK }}
                    />
                    <motion.span
                      className="absolute -top-[3px] h-[7px] w-[7px] rotate-45 bg-goldline"
                      style={{ left: `${g.value * 10}%` }}
                      initial={{ opacity: 0, scale: 0.4 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ duration: 0.35, ease: SILK, delay: 0.3 }}
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6">
              <p className="eyebrow text-[0.46rem] text-gilt">Nube de notas más repetidas</p>
              <div className="mt-2.5 flex flex-wrap items-baseline gap-x-3 gap-y-1">
                {noteCloud(results).map((n, i) => (
                  <motion.span
                    key={n.note}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.45, ease: SILK, delay: 0.08 + i * 0.04 }}
                    className="font-serif italic leading-tight text-goldline"
                    style={{ fontSize: `${0.95 + n.weight * 0.75}rem`, opacity: 0.5 + n.weight * 0.5 }}
                  >
                    {n.note}
                  </motion.span>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* --------------------------------- atelier ------------------------------ */

export function Atelier({ onClose, onOpen }: { onClose: () => void; onOpen: (p: Perfume) => void }) {
  const [families, setFamilies] = useState<FamilyId[]>([]);
  const [gender, setGender] = useState<Gender | null>(null);
  const [tierId, setTierId] = useState<string | null>(null);
  const [visible, setVisible] = useState(REVEAL_STEP);
  const overlayRef = useRef<HTMLDivElement>(null);
  const resultsRef = useRef<HTMLDivElement>(null);
  const frameProgress = useTimedProgress(2.6, 0.15);

  useEffect(() => {
    const lenis = getLenis();
    lenis?.stop();
    return () => lenis?.start();
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const { ranked, familyOptions } = useMemo(() => {
    const tier = tierId ? PRICE_TIERS.find((t) => t.id === tierId) : null;
    // base: todo menos el capítulo I, para poder anticipar qué aporta cada familia
    const base = PERFUMES.filter((p) => {
      if (gender && p.gender !== gender && p.gender !== "unisex") return false;
      if (tier) { const pp = minPrice(p.prices) || p.price; if (pp < tier.min || (tier.max != null && pp > tier.max)) return false; }
      return true;
    });
    const pool = families.length ? base.filter((p) => families.includes(p.family)) : base;
    const counts = new Map<FamilyId, number>();
    for (const p of base) counts.set(p.family, (counts.get(p.family) ?? 0) + 1);
    return {
      ranked: pool
        .map((p) => ({ p, score: scoreFor(p, families, gender, tierId) }))
        .sort((a, b) => b.score - a.score || (minPrice(a.p.prices)||a.p.price) - (minPrice(b.p.prices)||b.p.price) || a.p.name.localeCompare(b.p.name, "es")),
      familyOptions: counts,
    };
  }, [families, gender, tierId]);

  useEffect(() => setVisible(REVEAL_STEP), [families, gender, tierId]);

  const answered = families.length > 0 || gender !== null || tierId !== null;
  const shown = ranked.slice(0, visible);
  const ratio = ranked.length / PERFUMES.length;

  const reset = () => {
    setFamilies([]);
    setGender(null);
    setTierId(null);
  };

  const surprise = () => {
    if (!ranked.length) return;
    onOpen(ranked[Math.floor(Math.random() * Math.min(ranked.length, 8))].p);
  };

  const scrollToResults = () => {
    const container = overlayRef.current;
    const el = resultsRef.current;
    if (!el || !container) return;
    const top = el.getBoundingClientRect().top - container.getBoundingClientRect().top + container.scrollTop - 24;
    container.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
  };

  const motes = useMemo(
    () => Array.from({ length: 16 }, () => ({ l: Math.random() * 100, t: 30 + Math.random() * 65, d: Math.random() * 9, du: 8 + Math.random() * 9, s: 2 + Math.random() * 2.5 })),
    []
  );

  return (
    <motion.div
      ref={overlayRef}
      data-lenis-prevent
      role="dialog"
      aria-modal="true"
      aria-label="El Atelier de los Aromas: consulta guiada por aroma e inversión"
      className="bg-salon fixed inset-0 z-[90] overflow-y-auto overscroll-contain text-ivory"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.35, ease: SILK } }}
      transition={{ duration: 0.5, ease: SILK }}
    >
      {/* atmósfera del salón privado */}
      <div
        aria-hidden
        className="pointer-events-none fixed left-1/2 top-[38%] h-[max(130vmax,1000px)] w-[max(130vmax,1000px)] -translate-x-1/2 -translate-y-1/2 opacity-[0.22] [mask-image:radial-gradient(circle,#000_12%,transparent_56%)]"
      >
        <div className="h-full w-full">
          <Sunburst tone="dark" progress={frameProgress} rays={72} className="h-full w-full" />
        </div>
      </div>
      {motes.map((m, i) => (
        <span
          key={i}
          aria-hidden
          className="hb-dust pointer-events-none fixed rounded-full bg-goldline"
          style={{ left: `${m.l}%`, top: `${m.t}%`, width: m.s, height: m.s, opacity: 0, ["--dur" as string]: `${m.du}s`, ["--del" as string]: `${m.d}s` }}
        />
      ))}
      <DecoFrame tone="dark" progress={frameProgress} cornerSize={38} className="pointer-events-none fixed inset-2 sm:inset-5" />

      {/* cabecera */}
      <header className="relative z-20 flex items-end justify-between gap-5 border-b border-goldline/30 px-7 pb-4 pt-8 sm:px-12 sm:pt-10">
        <div className="min-w-0">
          <p className="eyebrow flex flex-wrap items-center gap-x-3 text-[0.54rem] text-goldline">
            Krem Essentia
            <DiamondIcon size={5} className="text-champagne" />
            Consulta privada
            <DiamondIcon size={5} className="text-champagne" />
            <span className="font-serif text-[0.95rem] italic tracking-normal text-silk/70">Folio n.º 07</span>
          </p>
          <h1 className="mt-2.5 flex items-end gap-4">
            <span className="whitespace-nowrap font-display text-[clamp(1.5rem,3.6vw,2.9rem)] leading-none tracking-[0.1em] text-ivory">
              EL ATELIER
            </span>
            <span aria-hidden className="mb-2 hidden h-px w-24 bg-gradient-to-r from-champagne/80 to-transparent lg:block" />
          </h1>
        </div>
        <div className="flex shrink-0 items-center gap-4">
          <div className="hidden w-14 lg:block" aria-hidden>
            <Hummingbird pose="perched" perch direction="right" strokeWidth={1.3} className="w-full" />
          </div>
          <button
            onClick={onClose}
            className="group flex min-h-12 items-center gap-3 border border-goldline/55 px-4 text-goldline transition-[color,background-color,border-color,opacity,transform] duration-200 hover:bg-goldline hover:text-ink sm:px-6"
          >
            <span className="eyebrow text-[0.56rem]">
              <span className="hidden sm:inline">Cerrar el atelier</span>
              <span className="sm:hidden">Cerrar</span>
            </span>
            <CloseIcon size={14} />
          </button>
        </div>
      </header>

      <div className="relative z-10 mx-auto grid max-w-[1560px] gap-10 px-5 pb-24 pt-10 sm:px-10 wide:grid-cols-[minmax(0,43fr)_minmax(0,57fr)] wide:gap-14">
        {/* ---------------------------- ficha de consulta ---------------------------- */}
        <motion.section
          initial={{ opacity: 0, y: 26 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: SILK, delay: 0.1 }}
          className="wide:sticky wide:top-6 wide:self-start"
        >
          <div className="atelier-paper relative bg-ivory text-ink shadow-[0_40px_90px_-40px_rgba(0,0,0,0.85)]">
            {/* perforación superior */}
            <div aria-hidden className="flex items-center gap-[7px] px-7 pt-5 sm:px-9">
              {Array.from({ length: 16 }).map((_, i) => (
                <span key={i} className="h-[5px] w-[5px] rounded-full bg-ink/12" />
              ))}
            </div>

            <div className="px-7 pb-2 pt-6 sm:px-9">
              <div className="flex items-start justify-between gap-5">
                <div>
                  <p className="eyebrow text-[0.5rem] text-gilt">Ficha de consulta olfativa</p>
                  <h2 className="mt-2.5 font-serif text-[1.95rem] leading-none text-ink sm:text-[2.15rem]">Tres preguntas</h2>
                </div>
                <p className="max-w-[9.5rem] text-right font-serif text-[0.95rem] italic leading-snug text-bronze/75">
                  Responda con sinceridad; el colibrí se ocupa del resto.
                </p>
              </div>
              <Divider className="mt-5 max-w-[260px]" />
            </div>

            <div className="space-y-9 px-7 pb-7 pt-4 sm:px-9">
              <Chapter
                numeral="I"
                title="¿Qué aromas le envuelven?"
                lead="Marque las familias que le hacen respirar hondo. Puede marcar varias."
                answered={families.length > 0}
              >
                <div className="flex flex-wrap gap-2">
                  {FAMILIES.map((f) => {
                    const on = families.includes(f.id);
                    const extra = familyOptions.get(f.id) ?? 0;
                    return (
                      <Answer
                        key={f.id}
                        on={on}
                        className={cn(!on && extra === 0 && "pointer-events-none opacity-30")}
                        onClick={() => setFamilies((prev) => (prev.includes(f.id) ? prev.filter((x) => x !== f.id) : [...prev, f.id]))}
                        title={on ? `${f.sensations.split(" ").slice(0, 3).join(", ")}` : undefined}
                      >
                        {f.label}
                        {!on &&
                          (extra > 0 ? (
                            <span className="font-serif text-[0.82rem] italic tracking-normal text-gilt/70">{extra}</span>
                          ) : (
                            <span className="font-serif text-[0.78rem] italic tracking-normal text-oldgold/50">0</span>
                          ))}
                      </Answer>
                    );
                  })}
                </div>
              </Chapter>

              <Chapter
                numeral="II"
                title="¿Para quién es la fragancia?"
                lead="El destinatario afina la familia de acordes recomendada."
                answered={gender !== null}
              >
                <div className="grid grid-cols-3 gap-2.5">
                  {GENDERS.map((g) => {
                    const on = gender === g.id;
                    return (
                      <button
                        key={g.id}
                        onClick={() => setGender(on ? null : g.id)}
                        aria-pressed={on}
                        className={cn(
                          "group relative flex min-h-[92px] flex-col items-center justify-center gap-2 border px-2 py-4 transition-[color,background-color,border-color,opacity,transform] duration-200 active:scale-[0.98]",
                          on ? "border-ink bg-ink text-goldline" : "border-oldgold/45 bg-ivory text-bronze hover:-translate-y-0.5 hover:border-champagne hover:bg-alabaster"
                        )}
                      >
                        <svg viewBox="0 0 32 32" width={26} height={26} fill="none" stroke="currentColor" strokeWidth={1.1} aria-hidden className="transition-transform duration-200 group-hover:scale-110">
                          {g.id === "masculino" && <path d="M16 3 L27 9 V20 L16 29 L5 20 V9 Z M16 10 V22 M11 15 L16 10 L21 15" />}
                          {g.id === "femenino" && <path d="M16 3 C21 8 23 12 23 16 C23 23 20 29 16 29 C12 29 9 23 9 16 C9 12 11 8 16 3 Z M12 15 H20 M16 15 V29" />}
                          {g.id === "unisex" && (
                            <>
                              <circle cx="12.5" cy="16" r="8" />
                              <circle cx="19.5" cy="16" r="8" />
                              <path d="M16 8.6 L16 23.4" strokeDasharray="2 2" />
                            </>
                          )}
                        </svg>
                        <span className="font-serif text-[1.05rem] italic leading-none">{g.short}</span>
                        <span className="eyebrow text-[0.44rem] opacity-80">{g.label}</span>
                        {on && <span className="absolute inset-x-4 bottom-2 h-px bg-goldline/70" />}
                      </button>
                    );
                  })}
                </div>
              </Chapter>

              <Chapter
                numeral="III"
                title="¿Qué inversión contempla?"
                lead="Una escala, no un juicio: del descubrimiento a la pieza de autor."
                answered={tierId !== null}
                last
              >
                <PriceRuler value={tierId} onChange={setTierId} />
              </Chapter>
            </div>

            <Portrait results={ranked.map((r) => r.p)} families={families} gender={gender} tierId={tierId} answered={answered} />

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-oldgold/25 bg-alabaster/60 px-7 py-4 sm:px-9">
              <button onClick={reset} className="eyebrow min-h-11 text-[0.52rem] text-bronze underline decoration-oldgold/60 underline-offset-4 transition-colors hover:text-ink">
                Reiniciar la ficha
              </button>
              <div className="flex items-center gap-3">
                <button
                  onClick={surprise}
                  disabled={!ranked.length}
                  className={cn(
                    "eyebrow inline-flex min-h-11 items-center gap-2 border px-4 text-[0.52rem] transition-[color,background-color,border-color,opacity,transform] duration-200",
                    ranked.length ? "border-oldgold/50 text-ink hover:bg-ink hover:text-goldline" : "border-oldgold/25 text-oldgold/40"
                  )}
                >
                  <DiamondIcon size={5} />
                  Que elija el colibrí
                </button>
                <button
                  onClick={scrollToResults}
                  className="eyebrow min-h-11 border border-ink bg-ink px-4 text-[0.52rem] text-goldline transition-colors duration-200 hover:bg-umber"
                >
                  Ver su selección
                </button>
              </div>
            </div>
          </div>
        </motion.section>

        {/* ------------------------------- vitrina ------------------------------- */}
        <section ref={resultsRef} className="min-w-0 scroll-mt-6">
          <div className="border-b border-goldline/30 pb-5">
            <div className="flex flex-wrap items-end gap-x-6 gap-y-2">
              <p className="eyebrow w-full text-[0.5rem] text-goldline">Su vitrina</p>
              <p className="flex items-baseline gap-3">
                <span className="font-serif text-[clamp(2.8rem,6vw,4.6rem)] font-medium leading-none text-ivory">{ranked.length}</span>
                <span className="font-serif text-[1.2rem] italic leading-tight text-silk/85">
                  de {PERFUMES.length} fragancias
                  <br className="hidden sm:block" />
                  {answered ? "coinciden con su ficha" : "a su entera disposición"}
                </span>
              </p>
              <p className="eyebrow ml-auto pb-2 text-right text-[0.46rem] leading-relaxed text-goldline/75">
                {answered ? `Afinidad del ${Math.round(ratio * 100)} % del salón` : "Sin respuestas aún: el salón al completo"}
              </p>
            </div>
            <div className="relative mt-4 h-px bg-goldline/25">
              <motion.span
                className="absolute inset-0 origin-left bg-gradient-to-r from-oldgold via-champagne to-goldline"
                initial={{ scaleX: 0 }}
                animate={{ scaleX: ratio }}
                transition={{ duration: 0.4, ease: SILK }}
              />
            </div>
            {answered && (
              <p className="eyebrow mt-2.5 text-[0.44rem] text-goldline/60">Ordenado por afinidad, de mayor a menor</p>
            )}
          </div>

          {ranked.length === 0 ? (
            <div className="mt-14 flex flex-col items-center border border-goldline/25 bg-ink/25 px-8 py-16 text-center">
              <Hummingbird pose="hover" beat="calm" sparkle glow className="w-36" strokeWidth={0.95} />
              <h3 className="mt-7 font-serif text-[2rem] leading-tight text-ivory">El salón guarda silencio</h3>
              <p className="mt-3 max-w-md font-serif text-[1.2rem] italic leading-relaxed text-silk/80">
                Ninguna pieza reúne a la vez esas familias, ese destinatario y esa inversión. Retire un capítulo de su ficha
                y las puertas volverán a abrirse.
              </p>
              <div className="mt-8 flex flex-wrap justify-center gap-3">
                {families.length > 0 && (
                  <button onClick={() => setFamilies([])} className="eyebrow min-h-12 border border-goldline/50 px-5 text-[0.52rem] text-goldline transition-colors hover:bg-goldline hover:text-ink">
                    Soltar los aromas
                  </button>
                )}
                {gender && (
                  <button onClick={() => setGender(null)} className="eyebrow min-h-12 border border-goldline/50 px-5 text-[0.52rem] text-goldline transition-colors hover:bg-goldline hover:text-ink">
                    Soltar el destinatario
                  </button>
                )}
                {tierId && (
                  <button onClick={() => setTierId(null)} className="eyebrow min-h-12 border border-goldline/50 px-5 text-[0.52rem] text-goldline transition-colors hover:bg-goldline hover:text-ink">
                    Soltar la inversión
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="mt-8 grid gap-x-8 gap-y-11 sm:grid-cols-2">
              <AnimatePresence mode="popLayout" initial={false}>
                {shown.map(({ p, score }, i) => (
                  <motion.div
                    key={p.id}
                    layout
                    initial={{ opacity: 0, y: 22 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -14 }}
                    transition={{ duration: 0.45, ease: SILK, delay: (i % REVEAL_STEP) * 0.06 }}
                  >
                    <div className="mb-2.5 flex items-baseline gap-3">
                      <span className="font-display text-[0.72rem] tracking-[0.2em] text-goldline">{String(i + 1).padStart(2, "0")}</span>
                      <span className="h-px flex-1 bg-goldline/25" />
                      {answered ? (
                        <>
                          <span className="eyebrow text-[0.46rem] text-goldline/85">Afinidad {Math.round(score)} %</span>
                          <span className="relative h-[3px] w-14 bg-goldline/20">
                            <motion.span className="absolute inset-0 origin-left bg-champagne" initial={{ scaleX: 0 }} animate={{ scaleX: score / 100 }} transition={{ duration: 0.5, ease: SILK, delay: 0.1 }} />
                          </span>
                        </>
                      ) : (
                        <span className="eyebrow flex items-center gap-2 text-[0.44rem] text-goldline/60">
                          <DiamondIcon size={5} className="text-champagne/70" />
                          Sugerencia de la casa
                        </span>
                      )}
                    </div>
                    <PerfumeCard perfume={p} index={i} onOpen={onOpen} />
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-x-5 gap-y-2 border-t border-goldline/20 pt-2.5 text-goldline/70">
                      <span className="eyebrow text-[0.44rem]">
                        {brandOf(p).name} · {familyOf(p).label}
                      </span>
                      <span className="flex items-center gap-3">
                        <TimeIcon id={p.time} size={15} />
                        {p.seasons.slice(0, 2).map((s) => (
                          <SeasonIcon key={s} id={s} size={15} />
                        ))}
                        <OccasionIcon id={p.occasion} size={15} />
                        <span className="font-serif text-[1rem] italic text-goldline">{formatPrice(minPrice(p.prices) || p.price)}</span>
                      </span>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}

          {visible < ranked.length && (
            <div className="mt-12 flex flex-col items-center gap-3">
              <button
                onClick={() => setVisible((v) => v + REVEAL_STEP)}
                className="eyebrow min-h-14 border border-goldline/60 px-9 text-[0.58rem] text-goldline transition-[color,background-color,border-color,opacity,transform] duration-200 hover:bg-goldline hover:text-ink"
              >
                Revelar {Math.min(REVEAL_STEP, ranked.length - visible)} fragancias más
              </button>
              <p className="font-serif text-[1.02rem] italic text-silk/60">
                {ranked.length - visible} quedan en reserva
              </p>
            </div>
          )}
        </section>
      </div>
    </motion.div>
  );
}
