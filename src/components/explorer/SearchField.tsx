import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  BRANDS,
  EMPTY_FILTERS,
  PERFUMES,
  applyFilters,
  brandOf,
  familyOf,
  formatPrice,
  norm,
  type Perfume,
} from "../../data";
import { SILK } from "../../lib/draw";
import { cn } from "../../utils/cn";
import { Bottle } from "../art/Bottle";
import { CloseIcon, DiamondIcon, SearchIcon, SparklesIcon } from "../art/Icons";

type Item =
  | { kind: "perfume"; key: string; perfume: Perfume }
  | { kind: "brand"; key: string; brandId: string; name: string }
  | { kind: "note"; key: string; note: string };

interface Props {
  query: string;
  onQueryChange: (q: string) => void;
  onOpenPerfume: (p: Perfume) => void;
  onSelectBrand: (brandId: string) => void;
}

/**
 * Buscador del salón: sugerencias vivas agrupadas en fragancias, casas y notas,
 * con navegación por teclado y apertura inmediata de la cámara olfativa.
 */
export function SearchField({ query, onQueryChange, onOpenPerfume, onSelectBrand }: Props) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const q = norm(query);

  const perfumes = useMemo(() => {
    if (!q) return [];
    return applyFilters({ ...EMPTY_FILTERS, query, sort: "relevancia" }).slice(0, 5);
  }, [q, query]);

  const brands = useMemo(() => {
    if (!q) return [];
    return BRANDS.filter((b) => norm(b.name).includes(q)).slice(0, 4);
  }, [q]);

  const notes = useMemo(() => {
    if (!q) return [];
    const set = new Set<string>();
    for (const p of PERFUMES)
      for (const n of [...p.notes.top, ...p.notes.heart, ...p.notes.base])
        if (norm(n).includes(q)) set.add(n);
    return [...set].slice(0, 5);
  }, [q]);

  const featured = useMemo(() => PERFUMES.filter((p) => p.isNew).slice(0, 4), []);

  const items: Item[] = useMemo(() => {
    if (!q) return featured.map((p) => ({ kind: "perfume" as const, key: p.id, perfume: p }));
    return [
      ...perfumes.map((p) => ({ kind: "perfume" as const, key: p.id, perfume: p })),
      ...brands.map((b) => ({ kind: "brand" as const, key: b.id, brandId: b.id, name: b.name })),
      ...notes.map((n) => ({ kind: "note" as const, key: n, note: n })),
    ];
  }, [q, perfumes, brands, notes, featured]);

  useEffect(() => setActive(0), [query]);

  useEffect(() => {
    const close = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener("pointerdown", close);
    return () => window.removeEventListener("pointerdown", close);
  }, []);

  useEffect(() => {
    const el = listRef.current?.querySelector<HTMLElement>(`[data-idx="${active}"]`);
    el?.scrollIntoView({ block: "nearest" });
  }, [active]);

  const execute = (item: Item) => {
    if (item.kind === "perfume") onOpenPerfume(item.perfume);
    else if (item.kind === "brand") {
      onSelectBrand(item.brandId);
      onQueryChange("");
    } else {
      onQueryChange(item.note);
    }
    setOpen(false);
    inputRef.current?.blur();
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!open) setOpen(true);
      const dir = e.key === "ArrowDown" ? 1 : -1;
      setActive((a) => Math.max(0, Math.min(items.length - 1, a + dir)));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (open && items[active]) execute(items[active]);
      else setOpen(true);
    } else if (e.key === "Escape") {
      setOpen(false);
      inputRef.current?.blur();
    }
  };

  let cursor = -1;

  return (
    <div ref={rootRef} className="relative min-w-0 flex-[1_1_100%] sm:flex-[1_1_0%]">
      <label
        className={cn(
          "group flex h-12 w-full items-center gap-3 border bg-ivory/80 px-4 transition-[color,background-color,border-color,opacity,transform] duration-200",
          open ? "border-champagne shadow-[0_10px_26px_-16px_rgba(133,101,31,0.6)]" : "border-oldgold/45 hover:border-champagne/80"
        )}
      >
        <SearchIcon size={20} className={cn("shrink-0 transition-colors", open ? "text-gilt" : "text-oldgold/70")} />
        <input
          ref={inputRef}
          type="search"
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          onFocus={() => setOpen(true)}
          onKeyDown={onKeyDown}
          placeholder="Buscar por nombre, casa, nota o sensación…"
          aria-label="Buscar fragancias"
          aria-expanded={open}
          role="combobox"
          className="h-full min-w-0 flex-1 bg-transparent font-serif text-[1.1rem] text-ink outline-none sm:text-[1.25rem] [&::-webkit-search-cancel-button]:hidden"
        />
        {query ? (
          <button
            onClick={() => onQueryChange("")}
            aria-label="Borrar búsqueda"
            className="flex h-9 w-9 shrink-0 items-center justify-center border border-oldgold/50 text-gilt transition-colors hover:bg-ink hover:text-goldline"
          >
            <CloseIcon size={13} />
          </button>
        ) : (
          <span className="hidden shrink-0 items-center gap-1.5 sm:flex" aria-hidden>
            <kbd className="border border-oldgold/40 px-1.5 py-0.5 font-sans text-[0.55rem] tracking-[0.1em] text-gilt">ENTER</kbd>
          </span>
        )}
        <span className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-champagne/70 to-transparent opacity-0 transition-opacity duration-200 group-focus-within:opacity-100" />
      </label>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.4, ease: SILK }}
            className="absolute inset-x-0 top-[calc(100%+8px)] z-50 max-h-[min(62svh,460px)] overflow-y-auto border border-oldgold/55 bg-ivory shadow-[0_30px_70px_-30px_rgba(44,37,25,0.7)]"
          >
            {!q && (
              <div className="flex items-center gap-2.5 border-b border-oldgold/25 px-5 py-3.5">
                <SparklesIcon size={15} className="text-gilt" />
                <p className="font-serif text-[1.05rem] italic text-bronze">Fragancias emblemáticas de la casa</p>
              </div>
            )}

            <div ref={listRef} role="listbox" aria-label="Sugerencias de búsqueda">
              {items.length === 0 && q && (
                <div className="px-5 py-6">
                  <p className="font-serif text-[1.15rem] italic text-bronze">
                    Sin coincidencias directas; pruebe con una nota como «oud», «vainilla» o «rosa».
                  </p>
                </div>
              )}

              {perfumes.length > 0 && (
                <div className="py-2">
                  <p className="eyebrow flex items-center gap-3 px-5 pb-1.5 pt-2 text-[0.5rem] text-gilt">
                    Fragancias
                    <span className="h-px flex-1 bg-oldgold/30" />
                  </p>
                  {perfumes.map((p) => {
                    cursor += 1;
                    const idx = cursor;
                    return (
                      <button
                        key={p.id}
                        role="option"
                        aria-selected={active === idx}
                        data-idx={idx}
                        onMouseEnter={() => setActive(idx)}
                        onClick={() => execute(items[idx])}
                        className={cn(
                          "flex w-full items-center gap-3.5 px-5 py-2.5 text-left transition-colors duration-300",
                          active === idx ? "bg-alabaster" : "hover:bg-alabaster/70"
                        )}
                      >
                        <span className="w-7 shrink-0">
                          <Bottle shape={p.bottle.shape} liquid={p.bottle.liquid} className="h-9 w-auto" />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate font-serif text-[1.18rem] leading-tight text-ink">{p.name}</span>
                          <span className="block truncate text-[0.72rem] tracking-[0.06em] text-bronze/80">
                            {brandOf(p).name} · {familyOf(p).label}
                          </span>
                        </span>
                        <span className="shrink-0 font-serif text-[1.02rem] italic text-gilt">{formatPrice(p.price)}</span>
                      </button>
                    );
                  })}
                </div>
              )}

              {brands.length > 0 && (
                <div className="border-t border-oldgold/20 py-2">
                  <p className="eyebrow flex items-center gap-3 px-5 pb-1.5 pt-2 text-[0.5rem] text-gilt">
                    Casas perfumistas
                    <span className="h-px flex-1 bg-oldgold/30" />
                  </p>
                  {brands.map((b) => {
                    cursor += 1;
                    const idx = cursor;
                    return (
                      <button
                        key={b.id}
                        role="option"
                        aria-selected={active === idx}
                        data-idx={idx}
                        onMouseEnter={() => setActive(idx)}
                        onClick={() => execute(items[idx])}
                        className={cn(
                          "flex w-full items-center justify-between gap-3 px-5 py-2 text-left transition-colors duration-300",
                          active === idx ? "bg-alabaster" : "hover:bg-alabaster/70"
                        )}
                      >
                        <span className="font-serif text-[1.12rem] text-ink">{b.name}</span>
                        <DiamondIcon size={6} className="text-champagne" />
                      </button>
                    );
                  })}
                </div>
              )}

              {notes.length > 0 && (
                <div className="border-t border-oldgold/20 py-2">
                  <p className="eyebrow flex items-center gap-3 px-5 pb-1.5 pt-2 text-[0.5rem] text-gilt">
                    Notas olfativas
                    <span className="h-px flex-1 bg-oldgold/30" />
                  </p>
                  {notes.map((n) => {
                    cursor += 1;
                    const idx = cursor;
                    return (
                      <button
                        key={n}
                        role="option"
                        aria-selected={active === idx}
                        data-idx={idx}
                        onMouseEnter={() => setActive(idx)}
                        onClick={() => execute(items[idx])}
                        className={cn(
                          "flex w-full items-center justify-between gap-3 px-5 py-2 text-left transition-colors duration-300",
                          active === idx ? "bg-alabaster" : "hover:bg-alabaster/70"
                        )}
                      >
                        <span className="font-serif text-[1.12rem] italic text-ink">{n}</span>
                        <span className="eyebrow text-[0.46rem] text-gilt">ver</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {q && (
              <div className="flex items-center justify-between gap-3 border-t border-oldgold/25 bg-alabaster/60 px-5 py-2.5">
                <span className="font-serif text-[0.98rem] italic text-bronze">
                  {items.filter((i) => i.kind === "perfume").length} fragancias coinciden
                </span>
                <span className="eyebrow text-[0.46rem] text-gilt">↑ ↓ elegir · enter abrir</span>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
