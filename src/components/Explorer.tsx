import { useDeferredValue, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  BRANDS,
  BRAND_MAP,
  CATEGORIES,
  EMPTY_FILTERS,
  FAMILIES,
  GENDERS,
  PERFUMES,
  applyFilters,
  facetCounts,
  type Brand,
  type Filters,
  type Perfume,
  type SortId,
} from "../data";
import { SILK, useDrawIn, useScrollDraw } from "../lib/draw";
import { getLenis } from "../lib/lenis";
import { cn } from "../utils/cn";
import { Hummingbird } from "./art/Hummingbird";
import { ChevronIcon, DiamondIcon, FlaskIcon, GridIcon, HousesIcon } from "./art/Icons";
import { Divider, Glyph } from "./art/Ornaments";
import { PerfumeCard } from "./perfume/PerfumeCard";
import { Paginator } from "./explorer/Paginator";
import { SearchField } from "./explorer/SearchField";

type Mode = "galeria" | "casas";

const SORTS: { id: SortId; label: string }[] = [
  { id: "relevancia", label: "Selección de la casa" },
  { id: "az", label: "Nombre, de la A a la Z" },
  { id: "precioAsc", label: "Precio, de menor a mayor" },
  { id: "precioDesc", label: "Precio, de mayor a menor" },
  { id: "longevidad", label: "Mayor longevidad" },
  { id: "estela", label: "Mayor estela" },
];

/** Fragancias por vitrina según columnas de pantalla: 1→4, 2→8, 3→9, 4→8. */
function usePerPage(): number {
  const [pp, setPp] = useState(() => perPageFor(typeof window === "undefined" ? 1440 : window.innerWidth));
  useEffect(() => {
    const compute = () => setPp(perPageFor(window.innerWidth));
    window.addEventListener("resize", compute);
    return () => window.removeEventListener("resize", compute);
  }, []);
  return pp;
}
function perPageFor(w: number): number {
  if (w < 640) return 4;
  if (w < 1024) return 8;
  if (w < 1536) return 9;
  return 8;
}

function Chip({
  active,
  count,
  onClick,
  children,
}: {
  active: boolean;
  count?: number;
  onClick: () => void;
  children: ReactNode;
}) {
  const empty = count === 0 && !active;
  return (
    <button
      onClick={onClick}
      aria-pressed={active}
      disabled={empty}
      className={cn(
        "eyebrow chip-focus group inline-flex min-h-10 shrink-0 items-center gap-2 whitespace-nowrap border px-3.5 text-[0.56rem] transition-[color,background-color,border-color,opacity,transform] duration-200",
        active
          ? "border-ink bg-ink text-goldline shadow-[0_8px_20px_-10px_rgba(44,37,25,0.6)]"
          : "border-oldgold/45 bg-ivory/60 text-bronze hover:border-champagne hover:bg-alabaster",
        empty && "cursor-not-allowed opacity-35 hover:border-oldgold/45 hover:bg-ivory/60"
      )}
    >
      {active && <DiamondIcon size={5} />}
      {children}
      {count !== undefined && (
        <span className={cn("font-serif text-[0.85rem] normal-case italic tracking-normal", active ? "text-goldline/80" : "text-gilt")}>
          {count}
        </span>
      )}
    </button>
  );
}

const ChipSep = () => <span aria-hidden className="mx-1.5 h-5 w-px shrink-0 bg-oldgold/35" />;

function BrandHeader({ brand, total }: { brand: Brand; total: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const progress = useDrawIn(ref, { duration: 1.2 });
  const cat = CATEGORIES.find((c) => c.id === brand.category)!;
  return (
    <div ref={ref} className="group flex items-start justify-between gap-6">
      <div className="min-w-0">
        <p className="eyebrow text-[0.6rem] text-gilt">
          {cat.label} · {brand.origin}
        </p>
        <h3 className="mt-3 font-serif text-[clamp(2.4rem,4.5vw,3.9rem)] font-medium leading-none tracking-tight text-ink">{brand.name}</h3>
        <Glyph progress={progress} className="mt-6" width={150} />
        <p className="mt-5 max-w-2xl font-serif text-[1.3rem] italic leading-[1.55] text-bronze">{brand.blurb}</p>
        <p className="eyebrow mt-5 text-[0.56rem] text-gilt">
          {total} {total === 1 ? "creación" : "creaciones"} de esta casa en la selección
        </p>
      </div>
      <div className="mt-2 hidden w-20 shrink-0 sm:block" aria-hidden>
        <Hummingbird progress={progress} pose="perched" perch direction="left" strokeWidth={1.3} className="w-full" />
      </div>
    </div>
  );
}

export function Explorer({ onOpen, onOpenAtelier }: { onOpen: (p: Perfume) => void; onOpenAtelier: () => void }) {
  const [filters, setFilters] = useState<Filters>(EMPTY_FILTERS);
  const [mode, setMode] = useState<Mode>("galeria");
  const [page, setPage] = useState(1);
  const [brandId, setBrandId] = useState<string | null>(null);
  const [indexOpen, setIndexOpen] = useState(false);
  const perPage = usePerPage();
  const deferredQuery = useDeferredValue(filters.query);
  const effective = useMemo(() => ({ ...filters, query: deferredQuery }), [filters, deferredQuery]);

  const results = useMemo(() => applyFilters(effective), [effective]);
  const counts = useMemo(() => facetCounts(effective), [effective]);
  const countsAll = useMemo(() => facetCounts({ ...effective, category: null }), [effective]);

  const headRef = useRef<HTMLDivElement>(null);
  const vitrineRef = useRef<HTMLDivElement>(null);
  const popRef = useRef<HTMLDivElement>(null);
  const headProgress = useScrollDraw(headRef, ["start 88%", "start 32%"]);

  const signature = useMemo(
    () => [effective.category, effective.gender, effective.brand, effective.family, deferredQuery, effective.sort].join("|"),
    [effective, deferredQuery]
  );

  const pages = Math.max(1, Math.ceil(results.length / perPage));
  const safePage = Math.min(page, pages);

  useEffect(() => {
    setPage(1);
  }, [signature, perPage, mode]);

  // Si la casa elegida queda fuera del ámbito (cambio de categoría), se elige la primera.
  useEffect(() => {
    if (mode !== "casas") return;
    const scope = BRANDS.filter((b) => !filters.category || b.category === filters.category);
    if (scope.length && !scope.some((b) => b.id === brandId)) setBrandId(scope[0].id);
  }, [mode, filters.category, brandId]);

  // Cierre del índice al tocar fuera
  useEffect(() => {
    if (!indexOpen) return;
    const close = (e: PointerEvent) => {
      if (!popRef.current?.contains(e.target as Node)) setIndexOpen(false);
    };
    window.addEventListener("pointerdown", close);
    return () => window.removeEventListener("pointerdown", close);
  }, [indexOpen]);

  const scrollToVitrine = () => {
    const el = vitrineRef.current;
    if (!el) return;
    const y = Math.max(0, el.getBoundingClientRect().top + window.scrollY - 168);
    const lenis = getLenis();
    if (lenis) lenis.scrollTo(y, { duration: 1.0, easing: (t: number) => 1 - Math.pow(1 - t, 4) });
    else window.scrollTo({ top: y, behavior: "smooth" });
  };
  const scrollToVitrineIfNeeded = () => {
    const el = vitrineRef.current;
    if (el && el.getBoundingClientRect().top < 0) scrollToVitrine();
  };

  const set = <K extends keyof Filters>(key: K, value: Filters[K]) => {
    setFilters((f) => {
      const next = { ...f, [key]: value };
      if (key === "category" && next.brand && value && BRAND_MAP[next.brand].category !== value) next.brand = null;
      return next;
    });
    scrollToVitrineIfNeeded();
  };
  const toggle = <K extends "category" | "gender" | "brand" | "family">(key: K, value: Filters[K]) =>
    set(key, filters[key] === value ? (null as Filters[K]) : value);

  const goToPage = (p: number) => {
    if (p === safePage || p < 1 || p > pages) return;
    setPage(p);
    setTimeout(scrollToVitrine, 80);
  };

  const jumpToBrand = (b: Brand) => {
    setFilters((f) => ({ ...f, category: b.category, brand: b.id }));
    setBrandId(b.id);
    setMode("casas");
    setIndexOpen(false);
    setTimeout(scrollToVitrine, 120);
  };

  const active = Boolean(filters.category || filters.gender || filters.brand || filters.family || filters.query);

  const scopeBrands = useMemo(() => BRANDS.filter((b) => !filters.category || b.category === filters.category), [filters.category]);
  const salonBrand = brandId ? BRAND_MAP[brandId] : null;
  const salonPerfumes = useMemo(
    () => (brandId ? applyFilters({ ...effective, brand: brandId }) : []),
    [effective, brandId]
  );

  const from = results.length === 0 ? 0 : (safePage - 1) * perPage + 1;
  const to = Math.min(results.length, safePage * perPage);
  const gridKey = mode === "galeria" ? `gal|${signature}|${safePage}|${perPage}` : `salon|${brandId}|${signature}`;

  return (
    <section id="explorar" className="relative bg-ivory-wash px-5 pb-28 pt-28 sm:px-8 wide:px-12">
      <div className="mx-auto max-w-[1500px]">
        {/* Encabezado */}
        <div ref={headRef} className="text-center">
          <Divider progress={headProgress} />
          <p className="eyebrow mt-5 text-gilt">Le Catalogue · {PERFUMES.length} fragancias en esta selección</p>
          <h2 className="mt-4 font-display text-[clamp(2rem,5vw,3.8rem)] leading-tight tracking-wide text-ink">
            Explorador de Fragancias
          </h2>
          <p className="mx-auto mt-5 max-w-2xl font-serif text-[1.3rem] italic leading-relaxed text-bronze">
            Busque por nombre, casa, nota olfativa o sensación. Hojee la galería salón a salón, o elija una casa perfumista
            para contemplar únicamente sus creaciones.
          </p>
          <button
            onClick={onOpenAtelier}
            className="group mt-7 inline-flex min-h-14 items-center gap-3.5 border border-oldgold/60 bg-ivory/60 px-7 text-ink transition-[color,background-color,border-color,opacity,transform] duration-200 hover:border-champagne hover:bg-ink hover:text-goldline"
          >
            <FlaskIcon size={20} />
            <span className="eyebrow text-[0.6rem]">
              ¿No sabe por dónde empezar? Visite el Atelier de los Aromas
            </span>
          </button>
        </div>

        {/* Barra de control persistente */}
        <div className="z-30 mt-12 sm:sticky sm:top-16">
          <div className="border-y border-goldline/45 bg-ivory/95 shadow-[0_18px_44px_-32px_rgba(44,37,25,0.55)]">
            <div className="mx-auto flex max-w-[1500px] flex-wrap items-center gap-x-4 gap-y-3 px-4 py-3 sm:px-6">
              {/* Buscador con sugerencias vivas */}
              <SearchField
                query={filters.query}
                onQueryChange={(q) => set("query", q)}
                onOpenPerfume={onOpen}
                onSelectBrand={(id) => set("brand", id)}
              />

              {/* Conmutador de exploración */}
              <div className="flex h-12 shrink-0 border border-oldgold/50 bg-ivory/70" role="tablist" aria-label="Modo de exploración">
                <button
                  role="tab"
                  aria-selected={mode === "galeria"}
                  onClick={() => setMode("galeria")}
                  className={cn(
                    "eyebrow flex items-center gap-2.5 px-4 text-[0.56rem] transition-colors duration-200",
                    mode === "galeria" ? "bg-ink text-goldline" : "text-bronze hover:text-ink"
                  )}
                >
                  <GridIcon size={16} /> Galería
                </button>
                <button
                  role="tab"
                  aria-selected={mode === "casas"}
                  onClick={() => setMode("casas")}
                  className={cn(
                    "eyebrow flex items-center gap-2.5 px-4 text-[0.56rem] transition-colors duration-200",
                    mode === "casas" ? "bg-ink text-goldline" : "text-bronze hover:text-ink"
                  )}
                >
                  <HousesIcon size={16} /> Casas
                </button>
              </div>

              {/* Orden */}
              <select
                value={filters.sort}
                onChange={(e) => set("sort", e.target.value as SortId)}
                aria-label="Ordenar fragancias"
                className="h-12 shrink-0 border border-oldgold/50 bg-ivory/70 px-3 font-serif text-base text-ink"
              >
                {SORTS.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.label}
                  </option>
                ))}
              </select>

              {/* Índice rápido de casas */}
              <div className="relative shrink-0" ref={popRef}>
                <button
                  onClick={() => setIndexOpen((v) => !v)}
                  aria-expanded={indexOpen}
                  className={cn(
                    "eyebrow flex h-12 items-center gap-2.5 border px-4 text-[0.56rem] transition-[color,background-color,border-color,opacity,transform] duration-200",
                    indexOpen ? "border-ink bg-ink text-goldline" : "border-oldgold/50 bg-ivory/70 text-bronze hover:border-champagne"
                  )}
                >
                  <DiamondIcon size={6} className="text-champagne" />
                  Índice de casas
                  <ChevronIcon size={13} className={cn("transition-transform duration-200", indexOpen && "rotate-180")} />
                </button>
                <AnimatePresence>
                  {indexOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: -8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.45, ease: SILK }}
                      className="absolute right-0 top-[calc(100%+10px)] z-50 max-h-[58svh] w-[min(88vw,360px)] overflow-y-auto border border-oldgold/55 bg-ivory p-2 shadow-[0_30px_70px_-30px_rgba(44,37,25,0.7)]"
                    >
                      <p className="px-3 pb-1 pt-2 font-serif text-lg italic text-bronze">Saltar directamente a una casa</p>
                      {CATEGORIES.map((cat) => (
                        <div key={cat.id} className="mt-1.5">
                          <p className="eyebrow flex items-center gap-3 px-3 pt-3 text-[0.5rem] text-gilt">
                            {cat.label}
                            <span className="h-px flex-1 bg-oldgold/30" />
                          </p>
                          {BRANDS.filter((b) => b.category === cat.id).map((b) => (
                            <button
                              key={b.id}
                              onClick={() => jumpToBrand(b)}
                              className="flex w-full items-baseline justify-between gap-3 px-3 py-2 text-left transition-colors duration-300 hover:bg-alabaster"
                            >
                              <span className="font-serif text-[1.15rem] leading-tight text-ink">{b.name}</span>
                              <span className="font-serif text-sm italic text-gilt">{countsAll.brand[b.id] ?? 0}</span>
                            </button>
                          ))}
                        </div>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* Facetas */}
            <div className="border-t border-goldline/25">
              <div className="no-scrollbar fade-x mx-auto flex max-w-[1500px] items-center gap-2 overflow-x-auto px-4 py-2.5 sm:px-6">
                {CATEGORIES.map((c) => (
                  <Chip key={c.id} active={filters.category === c.id} count={counts.category[c.id] ?? 0} onClick={() => toggle("category", c.id)}>
                    {c.label}
                  </Chip>
                ))}
                <ChipSep />
                {GENDERS.map((g) => (
                  <Chip key={g.id} active={filters.gender === g.id} count={counts.gender[g.id] ?? 0} onClick={() => toggle("gender", g.id)}>
                    {g.label}
                  </Chip>
                ))}
                <ChipSep />
                {FAMILIES.map((f) => (
                  <Chip key={f.id} active={filters.family === f.id} count={counts.family[f.id] ?? 0} onClick={() => toggle("family", f.id)}>
                    {f.label}
                  </Chip>
                ))}
                {filters.brand && (
                  <>
                    <ChipSep />
                    <Chip active count={counts.brand[filters.brand] ?? 0} onClick={() => set("brand", null)}>
                      {BRAND_MAP[filters.brand].name}
                    </Chip>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Recuento */}
        <div className="mt-9 flex flex-wrap items-center justify-between gap-4">
          <p className="font-serif text-[1.5rem] text-ink" aria-live="polite">
            <span className="gold-text text-[2rem] font-medium">{results.length}</span>{" "}
            {results.length === 1 ? "fragancia" : "fragancias"}
            {active && <span className="italic text-bronze"> responden a su selección</span>}
          </p>
          {active && (
            <button
              onClick={() => setFilters({ ...EMPTY_FILTERS, sort: filters.sort })}
              className="eyebrow min-h-11 border border-oldgold/50 px-4 text-[0.58rem] text-bronze transition-colors hover:bg-ink hover:text-goldline"
            >
              Limpiar filtros
            </button>
          )}
        </div>

        {/* Vitrina */}
        <div ref={vitrineRef} className="scroll-mt-44">
          {results.length === 0 ? (
            <div className="mx-auto mt-14 flex max-w-lg flex-col items-center text-center">
              <Hummingbird pose="hover" beat="calm" sparkle glow className="w-40" strokeWidth={0.95} />
              <h3 className="mt-6 font-serif text-3xl text-ink">Ninguna fragancia responde aún</h3>
              <p className="mt-3 font-serif text-xl italic text-bronze">
                Pruebe con otra nota, una sensación distinta o retire alguno de los filtros para ampliar el recorrido.
              </p>
              <button
                onClick={() => setFilters({ ...EMPTY_FILTERS })}
                className="eyebrow mt-7 min-h-12 border border-ink bg-ink px-8 text-[0.62rem] text-goldline"
              >
                Ver toda la selección
              </button>
            </div>
          ) : mode === "galeria" ? (
            <>
              <Paginator
                className="mt-5 border-b border-oldgold/25 pb-6"
                page={safePage}
                pages={pages}
                total={results.length}
                from={from}
                to={to}
                perPage={perPage}
                onPage={goToPage}
              />
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={gridKey}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -14 }}
                  transition={{ duration: 0.45, ease: SILK }}
                  className="mt-8 grid gap-7 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4"
                >
                  {results.slice((safePage - 1) * perPage, safePage * perPage).map((p, i) => (
                    <PerfumeCard key={p.id} perfume={p} index={i} onOpen={onOpen} />
                  ))}
                </motion.div>
              </AnimatePresence>
              <Paginator
                className="mt-14 border-t border-oldgold/25 pt-7"
                page={safePage}
                pages={pages}
                total={results.length}
                from={from}
                to={to}
                perPage={perPage}
                onPage={goToPage}
              />
            </>
          ) : (
            <div className="mt-6 grid gap-10 lg:grid-cols-[300px_minmax(0,1fr)]">
              {/* Riel de casas */}
              <aside>
                <p className="eyebrow mb-4 hidden text-[0.58rem] text-gilt lg:block">Las casas perfumistas</p>
                <div className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 pb-2 sm:mx-0 sm:px-0 lg:mx-0 lg:flex-col lg:gap-0 lg:overflow-visible lg:pb-0">
                  {CATEGORIES.map((cat) => {
                    const list = scopeBrands.filter((b) => b.category === cat.id);
                    if (!list.length) return null;
                    return (
                      <div key={cat.id} className="lg:mb-2">
                        <p className="eyebrow mb-2 mt-4 hidden items-center gap-3 text-[0.5rem] text-gilt lg:flex">
                          {cat.label}
                          <span className="h-px flex-1 bg-oldgold/30" />
                        </p>
                        {list.map((b) => (
                          <button
                            key={b.id}
                            onClick={() => setBrandId(b.id)}
                            aria-current={brandId === b.id}
                            className={cn(
                              "group flex shrink-0 items-baseline justify-between gap-4 border-l-2 px-4 py-2.5 text-left transition-[color,background-color,border-color,opacity,transform] duration-200 lg:w-full lg:py-3",
                              brandId === b.id
                                ? "border-champagne bg-gradient-to-r from-champagne/15 to-transparent"
                                : "border-oldgold/25 hover:border-oldgold/60 hover:bg-alabaster/60"
                            )}
                          >
                            <span className="min-w-0">
                              <span className="eyebrow block text-[0.48rem] text-gilt lg:hidden">{cat.label}</span>
                              <span className="block whitespace-nowrap font-serif text-[1.22rem] leading-tight text-ink lg:whitespace-normal">{b.name}</span>
                            </span>
                            <span className={cn("font-serif italic", brandId === b.id ? "text-gilt" : "text-gilt/70")}>
                              {counts.brand[b.id] ?? 0}
                            </span>
                          </button>
                        ))}
                      </div>
                    );
                  })}
                </div>
              </aside>

              {/* Salón de la casa elegida */}
              <section className="min-w-0">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={gridKey}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -14 }}
                    transition={{ duration: 0.45, ease: SILK }}
                  >
                    {salonBrand ? (
                      <>
                        <BrandHeader brand={salonBrand} total={salonPerfumes.length} />
                        <div className="mt-9 grid gap-7 sm:grid-cols-2 xl:grid-cols-3">
                          {salonPerfumes.map((p, i) => (
                            <PerfumeCard key={p.id} perfume={p} index={i} onOpen={onOpen} />
                          ))}
                        </div>
                        {salonPerfumes.length === 0 && (
                          <p className="mt-8 font-serif text-xl italic text-bronze">
                            Esta casa no tiene fragancias que respondan a los filtros activos.
                          </p>
                        )}
                      </>
                    ) : (
                      <p className="font-serif text-xl italic text-bronze">Elija una casa perfumista en el riel para ver sus creaciones.</p>
                    )}
                  </motion.div>
                </AnimatePresence>
              </section>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
