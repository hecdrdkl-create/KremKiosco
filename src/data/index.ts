import { BRANDS } from "./brands";
import { PERFUMES as PERFUME_LIST } from "./perfumes";
import { CATEGORIES, FAMILIES, GENDERS } from "./taxonomy";
import type { Brand, CategoryId, FamilyId, Gender, Perfume } from "./types";

export * from "./types";
export * from "./taxonomy";
export * from "./prices";
export { BRANDS };

export const PERFUMES: Perfume[] = PERFUME_LIST;

export const BRAND_MAP: Record<string, Brand> = Object.fromEntries(BRANDS.map((b) => [b.id, b]));
export const PERFUME_MAP: Record<string, Perfume> = Object.fromEntries(PERFUMES.map((p) => [p.id, p]));
export const NEW_PERFUMES: Perfume[] = PERFUMES.filter((p) => p.isNew);

export const brandOf = (p: Perfume): Brand => BRAND_MAP[p.brandId] ?? { id: p.brandId, name: p.brandId, category: "disenador", origin: "", blurb: "" };
export const categoryOf = (p: Perfume) => CATEGORIES.find((c) => c.id === brandOf(p).category) ?? CATEGORIES[1];
export const familyOf = (p: Perfume) => FAMILIES.find((f) => f.id === p.family) ?? FAMILIES[0];
export const genderOf = (p: Perfume) => GENDERS.find((g) => g.id === p.gender) ?? GENDERS[0];

export function norm(s: string): string {
  return s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

interface IndexEntry { name: string; brand: string; notes: string; accords: string; rest: string; }
const INDEX: Record<string, IndexEntry> = {};
for (const p of PERFUMES) {
  const brand = brandOf(p);
  const fam = familyOf(p);
  const cat = categoryOf(p);
  INDEX[p.id] = {
    name: norm(p.name),
    brand: norm(brand.name),
    notes: norm([...p.notes.top, ...p.notes.heart, ...p.notes.base].join(" ")),
    accords: norm(p.accords.map((a) => a.name).join(" ")),
    rest: norm(`${p.tagline} ${p.story} ${p.persona} ${fam.label} ${fam.sensations} ${cat.label} ${p.gender} ${p.price}`),
  };
}

export type SortId = "relevancia" | "az" | "longevidad" | "estela" | "precioAsc" | "precioDesc";

export interface Filters {
  category: CategoryId | null;
  gender: Gender | null;
  brand: string | null;
  family: FamilyId | null;
  query: string;
  sort: SortId;
}

export const EMPTY_FILTERS: Filters = {
  category: null, gender: null, brand: null, family: null, query: "", sort: "relevancia",
};

type FacetKey = "category" | "gender" | "brand" | "family";

function matches(p: Perfume, f: Filters, skip?: FacetKey): boolean {
  if (skip !== "category" && f.category && brandOf(p).category !== f.category) return false;
  if (skip !== "gender" && f.gender && p.gender !== f.gender) return false;
  if (skip !== "brand" && f.brand && p.brandId !== f.brand) return false;
  if (skip !== "family" && f.family && p.family !== f.family) return false;
  return true;
}

function queryScore(p: Perfume, tokens: string[]): number {
  const e = INDEX[p.id];
  let total = 0;
  for (const t of tokens) {
    let s = 0;
    if (e.name.startsWith(t)) s = 14;
    else if (e.name.includes(t)) s = 10;
    else if (e.brand.includes(t)) s = 7;
    else if (e.notes.includes(t)) s = 5;
    else if (e.accords.includes(t)) s = 4;
    else if (e.rest.includes(t)) s = 1;
    if (s === 0) return 0;
    total += s;
  }
  return total;
}

export function applyFilters(f: Filters, skip?: FacetKey): Perfume[] {
  const tokens = norm(f.query).split(/\s+/).filter(Boolean);
  let list = PERFUMES.filter((p) => matches(p, f, skip));
  let scores: Record<string, number> | null = null;
  if (tokens.length) {
    scores = {};
    list = list.filter((p) => {
      const s = queryScore(p, tokens);
      scores![p.id] = s;
      return s > 0;
    });
  }
  const byName = (a: Perfume, b: Perfume) => a.name.localeCompare(b.name, "es");
  switch (f.sort) {
    case "az": return [...list].sort(byName);
    case "longevidad": return [...list].sort((a, b) => b.longevity - a.longevity || byName(a, b));
    case "estela": return [...list].sort((a, b) => b.sillage - a.sillage || byName(a, b));
    case "precioAsc": return [...list].sort((a, b) => a.price - b.price || byName(a, b));
    case "precioDesc": return [...list].sort((a, b) => b.price - a.price || byName(a, b));
    default:
      if (scores) return [...list].sort((a, b) => scores![b.id] - scores![a.id] || byName(a, b));
      return list;
  }
}

export function facetCounts(f: Filters) {
  const count = <T extends string>(key: FacetKey, get: (p: Perfume) => T) => {
    const out: Record<string, number> = {};
    for (const p of applyFilters(f, key)) out[get(p)] = (out[get(p)] ?? 0) + 1;
    return out;
  };
  return {
    category: count("category", (p) => brandOf(p).category),
    gender: count("gender", (p) => p.gender),
    brand: count("brand", (p) => p.brandId),
    family: count("family", (p) => p.family),
  };
}

export function similarTo(p: Perfume, limit = 4): Perfume[] {
  const mine = new Set([...p.notes.top, ...p.notes.heart, ...p.notes.base]);
  const myAccords = new Set(p.accords.map((a) => a.name));
  const myCat = brandOf(p).category;
  return PERFUMES.filter((o) => o.id !== p.id)
    .map((o) => {
      let s = 0;
      if (o.family === p.family) s += 4;
      for (const a of o.accords) if (myAccords.has(a.name)) s += 2;
      for (const n of [...o.notes.top, ...o.notes.heart, ...o.notes.base]) if (mine.has(n)) s += 1;
      if (o.gender === p.gender) s += 2;
      else if (o.gender === "unisex" || p.gender === "unisex") s += 1;
      if (brandOf(o).category === myCat) s += 1;
      if (o.brandId === p.brandId) s -= 1;
      return { o, s };
    })
    .sort((a, b) => b.s - a.s)
    .slice(0, limit)
    .map((x) => x.o);
}

export function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
