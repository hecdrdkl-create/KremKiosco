export type Gender = "masculino" | "femenino" | "unisex";
export type CategoryId = "arabes" | "disenador" | "nicho" | "celebridades";
export type FamilyId =
  | "ambar"
  | "amaderada"
  | "floral"
  | "citrica"
  | "gourmand"
  | "oud"
  | "fresca"
  | "especiada"
  | "almizclada"
  | "cuero";
export type SeasonId = "primavera" | "verano" | "otono" | "invierno";
export type TimeId = "dia" | "noche" | "ambos";
export type OccasionId =
  | "diario"
  | "oficina"
  | "cita"
  | "gala"
  | "escapada"
  | "celebracion"
  | "ternura"
  | "juego";

export type BottleShape =
  | "torre"
  | "rect"
  | "esfera"
  | "octo"
  | "gota"
  | "cilindro"
  | "faceta"
  | "suave"
  | "arco";

export type LiquidId =
  | "ambar"
  | "miel"
  | "rosa"
  | "rubi"
  | "noche"
  | "cielo"
  | "lila"
  | "perla"
  | "cobre"
  | "melocoton";

export interface Brand {
  id: string;
  name: string;
  category: CategoryId;
  origin: string;
  blurb: string;
}

export interface Accord {
  name: string;
  level: number; // 1 - 10
}

export interface PriceMatrix {
  bottle: Record<string, number>;
  refill: Record<string, number>;
  solo: Record<string, number>;
}

export interface Perfume {
  id: string;
  brandId: string;
  name: string;
  gender: Gender;
  family: FamilyId;
  tagline: string;
  story: string;
  persona: string;
  extra?: string;
  notes: { top: string[]; heart: string[]; base: string[] };
  accords: Accord[];
  longevity: number; // 1 - 10
  sillage: number; // 1 - 10
  time: TimeId;
  seasons: SeasonId[];
  occasion: OccasionId;
  bottle: { shape: BottleShape; liquid: LiquidId };
  isNew: boolean;
  /** Precio de referencia mostrado (m?nimo botella, como en cat?logo antiguo). */
  price: number;
  originalPrice: number;
  prices: PriceMatrix;
  /** Ruta p?blica de imagen principal copiada del proyecto antiguo. */
  image?: string;
}
