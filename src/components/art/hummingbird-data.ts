/**
 * Geometría Art Deco del colibrí esmeralda (viewBox 0 0 240 226).
 *
 * Lenguaje: facetas planas de valor continuo (luz desde arriba-izquierda:
 * corona y manto claros, pecho medio, vientre y punta del ala oscuros).
 * Las facetas se tocan sin costura — el trazo dorado queda reservado para
 * acentos (pico, pata, filigrana y gorguera), no para contornear cada pieza,
 * que es lo que daba aspecto de vitral recortado.
 * Las alas son hojas curvas (dos falanges por ala), no abanicos de triángulos.
 */

import { T } from "../../lib/tokens";
export const HB_VIEWBOX = "0 0 240 226";

export type Facet = {
  d: string;
  fill: string;
  layer: "far" | "near" | "body" | "tail" | "head" | "beak";
  shimmer?: boolean;
  /** true = contorno dorado (acentos); por defecto el trazo iguala al relleno. */
  seam?: boolean;
};

// Paleta joya esmeralda — del abismo al destello menta
const E = {
  abyss: "#032B1F",
  deep: "#064E3B",
  emerald: T.emerald,
  forest: "#0B6B3A",
  pine: "#0A5C33",
  teal: T.teal,
  tealDeep: "#0F766E",
  lagoon: "#14A89B",
  mint: T.mint,
  mintLight: "#34D399",
  foam: "#7DF0C0",
  jade: "#0A8F6A",
};

/* ------------------------------- Cabeza -------------------------------- */
/* Casquete curvo + antifaz oscuro por donde vive el ojo. */

export const HB_HEAD: Facet[] = [
  { d: "M64 80 L70 86 L74 96 L66 94 Z", fill: E.tealDeep, layer: "head" },
  { d: "M64 80 L78 72 L96 68 L102 72 L88 82 L70 86 Z", fill: E.deep, layer: "head" },
  { d: "M70 86 L88 82 L90 92 L76 96 Z", fill: E.teal, layer: "head" },
  { d: "M70 66 L84 58 L92 64 L78 74 Z", fill: E.mintLight, layer: "head", shimmer: true },
  { d: "M84 58 L98 62 L102 72 L92 64 Z", fill: E.mint, layer: "head" },
  { d: "M102 72 L104 86 L90 92 L88 82 Z", fill: E.forest, layer: "head" },
];

/** Casquete superior — el punto más luminoso del ave. */
export const HB_CROWN: Facet[] = [
  { d: "M76 64 L86 59 L94 64 L82 70 Z", fill: E.foam, layer: "head", shimmer: true, seam: true },
];

/** Gorguera — escudo angular de la garganta (degradado iridiscente en el componente). */
export const HB_GORGET = "M66 94 L84 106 L97 99 L91 87 L74 87 Z";

/* -------------------------------- Pico --------------------------------- */

export const HB_BEAK: Facet[] = [
  { d: "M64 82 Q36 88 8 100 L64 87 Z", fill: T.goldline, layer: "beak", seam: true },
  { d: "M64 87 Q36 92 8 100 L64 91 Z", fill: T.goldDim, layer: "beak", seam: true },
];

/** Arista superior del pico — hilo de luz. */
export const HB_BEAK_RIDGE = "M62 83.5 Q36 89 10 99.5";

export const HB_EYE = { cx: 79, cy: 78, r: 3 };
export const HB_EYE_GLINT = { cx: 80.1, cy: 76.9, r: 1 };

/* ------------------------------ Cuerpo --------------------------------- */
/* Pecho abombado a la luz, flanco medio, vientre en sombra. */

export const HB_BODY: Facet[] = [
  { d: "M74 96 Q64 116 72 136 L96 130 Q86 110 90 96 Z", fill: E.mintLight, layer: "body", shimmer: true },
  { d: "M72 136 Q78 152 96 160 L118 150 L96 130 Z", fill: E.mint, layer: "body" },
  { d: "M96 160 Q118 172 140 168 L152 152 L138 140 L118 150 Z", fill: E.forest, layer: "body" },
  { d: "M96 130 L118 150 L138 140 L122 114 Z", fill: E.jade, layer: "body" },
  { d: "M122 114 L138 140 L152 152 L154 140 L142 118 Z", fill: E.emerald, layer: "body" },
  { d: "M90 92 L104 86 L124 98 L140 118 L122 114 L96 130 Q86 110 90 92 Z", fill: E.jade, layer: "body" },
  { d: "M102 72 L104 86 L124 98 L118 86 Z", fill: E.teal, layer: "body" },
  { d: "M118 86 L124 98 L140 118 L132 110 Z", fill: E.tealDeep, layer: "body" },
  { d: "M132 110 L140 118 L154 140 L146 134 L122 114 Z", fill: E.deep, layer: "body" },
];

export const HB_FILIGREE_BODY = [
  "M96 130 Q110 142 122 158",
  "M122 114 Q134 128 146 146",
];

/* -------------------------------- Cola --------------------------------- */
/* Abanico redondeado de cuatro plumas; la central es la más larga. */

export const HB_TAIL: Facet[] = [
  // Ventanal completo: las plumas se leen por tono, no por huecos.
  { d: "M138 148 Q160 146 178 156 Q180 164 204 178 Q188 186 192 206 Q170 210 170 222 Q154 220 142 224 Q130 186 138 148 Z", fill: E.teal, layer: "tail" },
  { d: "M139 152 Q160 146 178 156 Q180 164 204 178 Z", fill: E.forest, layer: "tail" },
  { d: "M139 152 L204 178 Q188 186 192 206 Z", fill: E.emerald, layer: "tail", shimmer: true },
  { d: "M139 152 L192 206 Q170 210 170 222 Q154 220 142 224 Q130 186 139 152 Z", fill: E.tealDeep, layer: "tail" },
];

export const HB_TAIL_LINES = [
  "M141 154 L201 177",
  "M141 154 L190 203",
  "M141 154 L169 219",
  "M158 166 Q176 174 190 186",
  "M150 184 Q162 196 172 208",
];

/* --------------------------- Ala lejana (vuelo) ------------------------- */
/* Hoja que barre hacia atrás-arriba, en los valores más oscuros. */

export const HB_FAR_WING: Facet[] = [
  { d: "M112 88 Q96 44 58 22 Q76 48 92 70 L104 84 Z", fill: E.tealDeep, layer: "far" },
  { d: "M104 84 L92 70 Q76 48 58 22 Q66 60 80 82 L96 94 Z", fill: E.deep, layer: "far" },
  { d: "M96 94 L80 82 Q66 60 58 22 Q58 66 66 90 L82 100 Z", fill: E.abyss, layer: "far" },
  { d: "M58 22 Q76 48 92 70 L87 74 Q71 50 55 26 Z", fill: E.lagoon, layer: "far", shimmer: true, seam: true },
];

export const HB_FILIGREE_FAR = ["M58 22 Q76 48 92 70", "M112 88 L96 60"];

/** Índices de HB_FAR_WING que forman la punta (movimiento secundario). */
export const HB_FAR_TIP = [0, 1, 2];

/* --------------------------- Ala cercana (vuelo) ------------------------ */
/* Dos hojas curvas superpuestas: primaria (arriba) y secundaria (abajo). */

export const HB_NEAR_WING: Facet[] = [
  // secundaria
  { d: "M120 102 Q142 66 186 52 Q168 76 150 94 L134 106 Z", fill: E.jade, layer: "near" },
  { d: "M134 106 L150 94 Q168 76 186 52 Q176 88 162 104 L142 112 Z", fill: E.forest, layer: "near" },
  { d: "M120 102 L134 106 L142 112 Q128 116 116 110 Z", fill: E.deep, layer: "near" },
  // primaria
  { d: "M124 96 Q148 46 206 18 Q184 44 164 68 L142 90 Z", fill: E.mintLight, layer: "near", shimmer: true },
  { d: "M142 90 L164 68 Q184 44 206 18 Q196 60 180 84 L158 100 Z", fill: E.teal, layer: "near" },
  { d: "M158 100 L180 84 Q196 60 206 18 Q202 70 190 96 L168 108 Z", fill: E.tealDeep, layer: "near" },
  // coberteras del hombro
  { d: "M124 96 L142 90 L158 100 L168 108 Q146 114 128 106 Z", fill: E.emerald, layer: "near" },
];

export const HB_FILIGREE_NEAR = [
  "M142 90 Q160 68 182 44",
  "M158 100 Q176 80 196 52",
];

/** Índices de HB_NEAR_WING que forman la punta (movimiento secundario). */
export const HB_NEAR_TIP = [3, 4, 5];

/** Siluetas fantasma para el desenfoque de movimiento del ala. */
export const HB_GHOST_NEAR = "M124 96 Q150 44 206 18 Q200 66 172 104 Q146 114 124 104 Z";
export const HB_GHOST_FAR = "M112 88 Q92 48 58 22 Q60 66 82 100 Q100 100 112 92 Z";

/* ------------------------- Colibrí posado ------------------------------ */
/* Cuerpo más vertical y cola caída; alas plegadas como paneles sobre el dorso. */

export const HB_PERCHED_BODY: Facet[] = [
  { d: "M74 96 Q66 118 76 140 L98 134 Q90 112 92 98 Z", fill: E.mintLight, layer: "body", shimmer: true },
  { d: "M76 140 Q84 158 102 166 L120 156 L98 134 Z", fill: E.mint, layer: "body" },
  { d: "M102 166 Q122 174 142 168 L150 152 L136 142 L120 156 Z", fill: E.forest, layer: "body" },
  { d: "M98 134 L120 156 L136 142 L120 118 Z", fill: E.jade, layer: "body" },
  { d: "M120 118 L136 142 L150 152 L152 140 L140 120 Z", fill: E.emerald, layer: "body" },
  { d: "M90 92 L104 86 L106 88 L126 102 L142 122 L120 118 L98 134 Q90 112 90 92 Z", fill: E.jade, layer: "body" },
  { d: "M102 72 L106 88 L126 102 L120 90 Z", fill: E.teal, layer: "body" },
  { d: "M120 90 L126 102 L142 122 L134 114 Z", fill: E.tealDeep, layer: "body" },
  { d: "M134 114 L142 122 L152 140 L144 134 L120 118 Z", fill: E.deep, layer: "body" },
];

export const HB_PERCHED_TAIL: Facet[] = [
  { d: "M140 146 Q156 146 166 158 Q168 164 182 178 Q170 182 174 198 Q160 200 156 210 Q146 206 140 198 Q134 170 140 146 Z", fill: E.teal, layer: "tail" },
  { d: "M141 150 Q156 146 166 158 Q168 164 182 178 Z", fill: E.forest, layer: "tail" },
  { d: "M141 150 L182 178 Q170 182 174 198 Z", fill: E.emerald, layer: "tail", shimmer: true },
  { d: "M141 150 L174 198 Q160 200 156 210 Q146 206 140 198 Q134 170 141 150 Z", fill: E.tealDeep, layer: "tail" },
];

export const HB_PERCHED_TAIL_LINES = [
  "M143 152 L179 177",
  "M143 152 L172 196",
  "M154 166 Q166 174 174 186",
];

export const HB_PERCHED_FAR_WING: Facet[] = [
  { d: "M106 92 Q122 104 136 122 Q146 136 150 148 L140 144 Q128 126 116 112 L104 102 Z", fill: E.abyss, layer: "far" },
];

export const HB_PERCHED_NEAR_WING: Facet[] = [
  { d: "M126 108 Q146 124 160 146 Q170 164 174 180 L158 172 Q146 150 132 134 L118 118 Z", fill: E.tealDeep, layer: "near" },
  { d: "M138 136 Q152 156 162 174 L152 180 Q140 160 130 148 Z", fill: E.deep, layer: "near" },
  { d: "M112 88 Q132 98 146 114 Q156 128 162 144 L146 138 Q132 118 116 102 Z", fill: E.jade, layer: "near", shimmer: true },
  { d: "M112 88 Q124 92 134 100 L120 104 Z", fill: E.foam, layer: "near", shimmer: true, seam: true },
];

export const HB_FILIGREE_PERCHED = [
  "M126 108 Q146 126 160 148",
  "M138 138 Q152 158 162 174",
];

/** Patas y garras doradas (apoyan sobre y = 186). */
export const HB_FEET = [
  "M112 164 L110 184 L100 186 M110 184 L117 187 M110 184 L110 189",
  "M124 160 L122 184 L112 186 M122 184 L129 187",
];

/** Rama / percha mínima Art Deco bajo las garras. */
export const HB_PERCH_BRANCH = [
  "M74 186 H158",
  "M74 186 L68 181 L62 186 L68 191 Z",
  "M158 186 L162 183 L166 186 L162 189 Z",
];

/** Destellos alrededor del colibrí: diamantes y estrellas de 4 puntas. */
export const HB_SPARKLES: { cx: number; cy: number; s: number; delay: string; star?: boolean }[] = [
  { cx: 42, cy: 46, s: 5, delay: "0s", star: true },
  { cx: 196, cy: 20, s: 4, delay: "1.1s" },
  { cx: 224, cy: 132, s: 4.5, delay: "2.2s", star: true },
  { cx: 64, cy: 158, s: 3.5, delay: "0.7s" },
  { cx: 150, cy: 200, s: 3, delay: "1.7s" },
  { cx: 18, cy: 120, s: 2.6, delay: "2.7s", star: true },
  { cx: 208, cy: 170, s: 2.8, delay: "0.4s" },
];

export const GOLD = T.champagne;