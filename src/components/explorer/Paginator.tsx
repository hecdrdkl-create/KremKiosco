import type { ReactNode } from "react";
import { Hummingbird } from "../art/Hummingbird";
import { DiamondIcon } from "../art/Icons";
import { cn } from "../../utils/cn";

const ROMAN: [number, string][] = [
  [1000, "M"], [900, "CM"], [500, "D"], [400, "CD"], [100, "C"], [90, "XC"],
  [50, "L"], [40, "XL"], [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"],
];

export function roman(n: number): string {
  let s = "";
  for (const [v, r] of ROMAN) while (n >= v) { s += r; n -= v; }
  return s;
}

function pageWindow(current: number, total: number): (number | "…")[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const set = new Set([1, 2, current - 1, current, current + 1, total - 1, total].filter((x) => x >= 1 && x <= total));
  const arr = [...set].sort((a, b) => a - b);
  const out: (number | "…")[] = [];
  let prev = 0;
  for (const n of arr) {
    if (n - prev > 1) out.push("…");
    out.push(n);
    prev = n;
  }
  return out;
}

function DoubleChevron({ left = true, size = 15 }: { left?: boolean; size?: number }) {
  return (
    <svg viewBox="0 0 20 20" width={size} height={size} fill="none" stroke="currentColor" strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round" aria-hidden style={{ transform: left ? undefined : "scaleX(-1)" }}>
      <path d="M11.5 4 L5.5 10 L11.5 16" />
      <path d="M17 4 L11 10 L17 16" />
    </svg>
  );
}

function Chevron({ left = true, size = 15 }: { left?: boolean; size?: number }) {
  return (
    <svg viewBox="0 0 20 20" width={size} height={size} fill="none" stroke="currentColor" strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round" aria-hidden style={{ transform: left ? undefined : "scaleX(-1)" }}>
      <path d="M13 4 L7 10 L13 16" />
    </svg>
  );
}

function NavBtn({ onClick, disabled, label, children }: { onClick: () => void; disabled?: boolean; label: string; children: ReactNode }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      className={cn(
        "flex h-11 w-11 items-center justify-center border transition-[color,background-color,border-color,opacity,transform] duration-200",
        disabled ? "cursor-default border-oldgold/25 text-oldgold/30" : "border-oldgold/50 text-gilt hover:bg-ink hover:text-goldline"
      )}
    >
      {children}
    </button>
  );
}

/** Paginador editorial: conteo, numeración romana y salto rápido, con el colibrí como sello central. */
export function Paginator({
  page,
  pages,
  total,
  from,
  to,
  onPage,
  perPage,
  className,
}: {
  page: number;
  pages: number;
  total: number;
  from: number;
  to: number;
  onPage: (p: number) => void;
  perPage: number;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-wrap items-center justify-between gap-x-10 gap-y-5", className)}>
      <div className="min-w-0">
        <p className="font-serif text-[1.1rem] leading-snug text-bronze">
          Mostrando <span className="font-medium text-ink">{from}–{to}</span> de{" "}
          <span className="font-medium text-ink">{total}</span> {total === 1 ? "fragancia" : "fragancias"}
          <span className="eyebrow ml-3 text-[0.5rem] text-oldgold">· Preparado para 500</span>
        </p>
        <p className="eyebrow mt-2 flex items-center gap-2 text-[0.54rem] text-gilt">
          Salón{" "}
          <span className="font-serif text-[1rem] italic tracking-[0.06em]">{roman(page)}</span> de{" "}
          <span className="font-serif text-[1rem] italic tracking-[0.06em]">{roman(pages)}</span>
          <span className="mx-1 inline-block h-px w-8 bg-oldgold/40" />
          {perPage} por vitrina
        </p>
      </div>

      {pages > 1 && (
        <nav className="group flex max-w-full flex-wrap items-center justify-center gap-1.5" aria-label="Salones del catálogo">
          <NavBtn label="Primer salón" disabled={page === 1} onClick={() => onPage(1)}>
            <DoubleChevron left />
          </NavBtn>
          <NavBtn label="Salón anterior" disabled={page === 1} onClick={() => onPage(page - 1)}>
            <Chevron left />
          </NavBtn>

          <span className="mx-1.5 hidden sm:block" aria-hidden>
            <Hummingbird className="w-9" pose="perched" perch direction="right" strokeWidth={2.8} />
          </span>

          {pageWindow(page, pages).map((n, i) =>
            n === "…" ? (
              <span key={`e${i}`} className="w-6 text-center font-serif text-lg text-oldgold/60">…</span>
            ) : (
              <button
                key={n}
                onClick={() => onPage(n)}
                aria-label={`Salón ${n}`}
                aria-current={n === page ? "page" : undefined}
                className={cn(
                  "relative flex h-11 min-w-10 items-center justify-center px-1 font-serif text-[1.35rem] transition-colors duration-200",
                  n === page ? "text-gilt" : "text-bronze/60 hover:text-ink"
                )}
              >
                {n}
                {n === page && (
                  <>
                    <span className="absolute -top-0.5 left-1/2 -translate-x-1/2 text-champagne">
                      <DiamondIcon size={5} />
                    </span>
                    <span className="absolute inset-x-1 bottom-1.5 h-px bg-gradient-to-r from-transparent via-champagne to-transparent" />
                  </>
                )}
              </button>
            )
          )}

          <span className="mx-1.5 hidden sm:block" aria-hidden>
            <Hummingbird className="w-9" pose="perched" perch direction="left" strokeWidth={2.8} />
          </span>
          <NavBtn label="Salón siguiente" disabled={page === pages} onClick={() => onPage(page + 1)}>
            <Chevron left={false} />
          </NavBtn>
          <NavBtn label="Último salón" disabled={page === pages} onClick={() => onPage(pages)}>
            <DoubleChevron left={false} />
          </NavBtn>
        </nav>
      )}
    </div>
  );
}
