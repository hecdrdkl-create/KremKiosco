import type { Perfume } from "../../data";

export type CardBirdPlacement = "arch-right" | "arch-left" | "pedestal" | "sipping";

/** Colocación curada para que cada vitrina muestre variedad de posturas sin saturar. */
const FEATURED_PLACEMENT: Record<string, CardBirdPlacement> = {
  "lattafa-khamrah": "arch-right",
  "lattafa-khamrah-qahwa": "sipping",
  "lattafa-yara": "arch-left",
  "alharamain-amber-oud-gold-edition": "pedestal",
  "alharamain-amber-oud-bleu-edition": "arch-right",
  "armaf-club-de-nuit-woman": "arch-left",
  "armaf-club-de-nuit-untold": "pedestal",
  "rasasi-hawas-for-her": "sipping",
  "rasasi-la-yuqawam": "arch-right",
  "chanel-n-5": "arch-left",
  "chanel-coco-mademoiselle": "sipping",
  "dior-j-adore": "pedestal",
  "dior-miss-dior": "arch-left",
  "dior-oud-ispahan": "arch-right",
  "tomford-black-orchid": "pedestal",
  "tomford-tobacco-vanille": "arch-right",
  "tomford-lost-cherry": "sipping",
  "ysl-libre": "arch-left",
  "ysl-black-opium": "pedestal",
  "bvlgari-petits-et-mamans": "arch-left",
  "givenchy-jardin-des-abeilles": "sipping",
  "givenchy-berceuse": "arch-right",
  "tous-tous-baby": "pedestal",
  "arianagrande-cloud": "sipping",
  "arianagrande-r-e-m": "arch-right",
  "billieeilish-eilish": "arch-left",
  "billieeilish-eilish-n-4": "pedestal",
  "banderas-blue-seduction": "pedestal",
  "rihanna-reb-l-fleur": "arch-left",
};

/**
 * Determina si en la tarjeta de este perfume aparece el colibrí esmeralda
 * y en qué postura/ubicación (nunca colisionando con la insignia «Nuevo»).
 */
export function getCardBird(perfume: Perfume): CardBirdPlacement | null {
  const curated = FEATURED_PLACEMENT[perfume.id];
  if (curated) return curated;
  if (perfume.isNew) return "arch-right";
  return null;
}
