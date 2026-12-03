import type { Perfume, PriceMatrix } from "./types";

export type PriceMode = "bottle" | "refill" | "solo";
export const PRICE_MODES: { id: PriceMode; label: string }[] = [
  { id: "bottle", label: "Botella" },
  { id: "refill", label: "Recarga" },
  { id: "solo", label: "Solo perfume" },
];

export const SIZES = ["0.5", "1", "1.5", "2"] as const;
export type SizeId = (typeof SIZES)[number];
export const SIZE_LABEL: Record<SizeId, string> = {
  "0.5": "? oz",
  "1": "1 oz",
  "1.5": "1.5 oz",
  "2": "2 oz",
};

const formatter = new Intl.NumberFormat("es-HN", { maximumFractionDigits: 0 });

/** Formato antiguo: Lempiras, estilo "L 1,200.00" */
export function formatPrice(v: number): string {
  return `L ${formatter.format(Math.round(v || 0))}.00`;
}

export function minPrice(prices?: PriceMatrix | null): number {
  const b = prices?.bottle ?? {};
  const vals = Object.values(b).map(Number).filter((v) => v > 0);
  if (vals.length) return Math.min(...vals);
  const s = prices?.solo ?? {};
  const vs = Object.values(s).map(Number).filter((v) => v > 0);
  return vs.length ? Math.min(...vs) : 0;
}

export function priceForSize(p: Perfume, mode: PriceMode, size: string): number {
  return Number(p.prices?.[mode]?.[size] || 0);
}

export function availableSizes(p: Perfume, mode: PriceMode): SizeId[] {
  return SIZES.filter((s) => priceForSize(p, mode, s) > 0);
}
