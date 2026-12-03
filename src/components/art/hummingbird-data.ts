/**
 * Geometría Art Deco del colibrí esmeralda (viewBox 0 0 240 226).
 * Facetas planas + filigrana dorada + parche de gorguera iridiscente.
 * Soporta vuelo suspendido (alas abiertas) y postura posada (alas plegadas y garras).
 */
export const HB_VIEWBOX = "0 0 240 226";

export type Facet = {
  d: string;
  fill: string;
  layer: "far" | "near" | "body" | "tail" | "head" | "beak";
  shimmer?: boolean;
};

const P = (pts: [number, number][]) => "M" + pts.map((p) => p.join(" ")).join("L") + "Z";

// Paleta joya esmeralda — del abismo al destello menta
const E = {
  abyss: "#032B1F",
  deep: "#064E3B",
  emerald: "#046307",
  forest: "#0B6B3A",
  pine: "#0A5C33",
  teal: "#0D9488",
  tealDeep: "#0F766E",
  lagoon: "#14A89B",
  mint: "#10B981",
  mintLight: "#34D399",
  foam: "#7DF0C0",
  jade: "#0A8F6A",
};

export const HB_PALETTE = E;

export const HB_FAR_WING: Facet[] = [
  { d: P([[120, 96], [88, 30], [104, 8]]), fill: E.deep, layer: "far" },
  { d: P([[120, 96], [104, 8], [130, 12]]), fill: E.tealDeep, layer: "far", shimmer: true },
  { d: P([[120, 96], [130, 12], [150, 36]]), fill: E.emerald, layer: "far" },
  { d: P([[120, 96], [150, 36], [152, 70]]), fill: E.abyss, layer: "far" },
  // filete luminoso del borde de ataque
  { d: P([[104, 8], [112, 9.5], [120, 96], [116, 96]]), fill: E.lagoon, layer: "far", shimmer: true },
];

export const HB_TAIL: Facet[] = [
  { d: P([[188, 158], [234, 192], [218, 218], [182, 170]]), fill: E.tealDeep, layer: "tail" },
  { d: P([[182, 170], [218, 218], [192, 226], [176, 184]]), fill: E.emerald, layer: "tail", shimmer: true },
  { d: P([[176, 184], [192, 226], [166, 214]]), fill: E.deep, layer: "tail" },
  // pluma central de sombra para profundidad
  { d: P([[186, 166], [210, 208], [202, 216], [180, 176]]), fill: E.abyss, layer: "tail" },
];

export const HB_BODY: Facet[] = [
  { d: P([[116, 84], [146, 94], [130, 120], [104, 100]]), fill: E.emerald, layer: "body" },
  { d: P([[146, 94], [176, 130], [158, 146], [130, 120]]), fill: E.forest, layer: "body" },
  { d: P([[176, 130], [188, 158], [182, 170], [158, 146]]), fill: E.deep, layer: "body" },
  { d: P([[104, 100], [90, 106], [94, 126], [130, 120]]), fill: E.mintLight, layer: "body", shimmer: true },
  { d: P([[130, 120], [94, 126], [116, 154], [158, 146]]), fill: E.mint, layer: "body" },
  { d: P([[158, 146], [116, 154], [150, 176], [176, 184], [182, 170]]), fill: E.teal, layer: "body" },
  // vientre bajo en sombra cálida para volumen
  { d: P([[116, 154], [150, 176], [162, 178], [132, 158]]), fill: E.pine, layer: "body" },
];

export const HB_HEAD: Facet[] = [
  { d: P([[66, 84], [72, 70], [90, 84]]), fill: E.teal, layer: "head" },
  { d: P([[72, 70], [90, 60], [110, 66], [90, 84]]), fill: E.emerald, layer: "head" },
  { d: P([[110, 66], [116, 84], [90, 84]]), fill: E.deep, layer: "head" },
  { d: P([[116, 84], [108, 100], [90, 84]]), fill: E.jade, layer: "head" },
  { d: P([[108, 100], [90, 107], [72, 98], [90, 84]]), fill: E.mint, layer: "head", shimmer: true },
  { d: P([[72, 98], [66, 84], [90, 84]]), fill: E.tealDeep, layer: "head" },
];

/** Corona — casquete superior de la cabeza, el punto más luminoso. */
export const HB_CROWN: Facet[] = [
  { d: P([[76, 70], [90, 61.5], [100, 65], [86, 76]]), fill: E.mintLight, layer: "head", shimmer: true },
];

/** Gorguera — parche iridiscente de la garganta, joya del colibrí. */
export const HB_GORGET = P([
  [70, 92],
  [90, 107],
  [104, 101],
  [92, 90],
]);

export const HB_NEAR_WING: Facet[] = [
  { d: P([[134, 102], [152, 10], [180, 16]]), fill: E.emerald, layer: "near" },
  { d: P([[134, 102], [180, 16], [206, 34]]), fill: E.teal, layer: "near", shimmer: true },
  { d: P([[134, 102], [206, 34], [224, 60]]), fill: E.forest, layer: "near" },
  { d: P([[134, 102], [224, 60], [232, 92]]), fill: E.tealDeep, layer: "near" },
  { d: P([[134, 102], [144, 49], [161, 52]]), fill: E.mintLight, layer: "near", shimmer: true },
  { d: P([[134, 102], [161, 52], [176, 63]]), fill: E.mint, layer: "near" },
  { d: P([[134, 102], [176, 63], [186, 78]]), fill: E.jade, layer: "near" },
  { d: P([[134, 102], [186, 78], [191, 96]]), fill: E.mintLight, layer: "near" },
  // filo exterior luminoso
  { d: P([[224, 60], [232, 92], [228, 94], [220, 62]]), fill: E.foam, layer: "near", shimmer: true },
];

/** Índices de HB_NEAR_WING que forman la punta (movimiento secundario con retardo). */
export const HB_NEAR_TIP = [0, 1, 2, 3, 8];
/** Índices de HB_FAR_WING que forman la punta. */
export const HB_FAR_TIP = [0, 1, 2];

/** Alas plegadas sobre el dorso para la postura posada. */
export const HB_PERCHED_FAR_WING: Facet[] = [
  { d: P([[122, 86], [148, 92], [176, 124], [146, 94]]), fill: E.deep, layer: "far" },
  { d: P([[148, 92], [176, 124], [202, 168], [176, 130]]), fill: E.tealDeep, layer: "far" },
  { d: P([[148, 92], [158, 96], [176, 124], [166, 118]]), fill: E.lagoon, layer: "far", shimmer: true },
];

export const HB_PERCHED_NEAR_WING: Facet[] = [
  { d: P([[120, 94], [149, 98], [162, 121], [134, 117]]), fill: E.mintLight, layer: "near", shimmer: true },
  { d: P([[134, 117], [162, 121], [170, 141], [143, 137]]), fill: E.mint, layer: "near" },
  { d: P([[149, 98], [176, 124], [198, 166], [162, 121]]), fill: E.teal, layer: "near" },
  { d: P([[162, 121], [198, 166], [216, 200], [170, 141]]), fill: E.emerald, layer: "near", shimmer: true },
  { d: P([[143, 137], [170, 141], [216, 200], [186, 184]]), fill: E.deep, layer: "near" },
  { d: P([[134, 117], [143, 137], [186, 184], [160, 160]]), fill: E.jade, layer: "near" },
  // cobertera superior con luz
  { d: P([[120, 94], [134, 96], [149, 98], [133, 104]]), fill: E.foam, layer: "near", shimmer: true },
];

/** Patas y garras doradas para el colibrí posado (apoyan sobre y = 186). */
export const HB_FEET = [
  "M140 165 L137 185 L127 187 M137 185 L144 188 M137 185 L137 190",
  "M127 157 L123 185 L113 187 M123 185 L130 188",
];

/** Rama / percha mínima Art Deco opcional bajo las garras. */
export const HB_PERCH_BRANCH = [
  "M74 186 H158",
  "M74 186 L68 181 L62 186 L68 191 Z",
  "M158 186 L162 183 L166 186 L162 189 Z",
];

/** Filigrana interior — finas líneas doradas estilo joya sobre el plumaje. */
export const HB_FILIGREE_NEAR = [
  "M144 49 L176 63 L206 34",
  "M161 52 L186 78 L224 60",
  "M134 102 L170 58",
];
export const HB_FILIGREE_FAR = ["M104 8 L130 12 L150 36", "M120 96 L128 52"];
export const HB_FILIGREE_BODY = [
  "M104 100 L130 120 L158 146",
  "M94 126 L116 154 L150 176",
];
export const HB_TAIL_LINES = [
  "M184 164 L216 206",
  "M178 178 L194 214",
];

/** Siluetas fantasma para desenfoque de movimiento del ala. */
export const HB_GHOST_NEAR = "M134 102 L152 10 L206 34 L232 92 L191 96 Z";
export const HB_GHOST_FAR = "M120 96 L88 30 L130 12 L152 70 Z";

/** Estelas de aire tras las alas (solo vuelo). */
export const HB_AIR_TRAILS = [
  "M148 40 C170 52 196 74 214 100",
  "M142 58 C162 70 186 90 202 114",
  "M96 44 C108 60 118 78 124 96",
];

export const HB_BEAK: Facet[] = [
  { d: P([[67, 80], [6, 101], [67, 87]]), fill: "#E6C770", layer: "beak" },
  { d: P([[67, 87], [6, 101], [68, 92]]), fill: "#B8924A", layer: "beak" },
];

/** Arista superior del pico — hilo de luz. */
export const HB_BEAK_RIDGE = "M64 81.5 L10 100.2";

export const HB_EYE = { cx: 82, cy: 80, r: 3 };
export const HB_EYE_GLINT = { cx: 83.1, cy: 78.9, r: 1 };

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

/** Orden de pintura (de atrás hacia delante). */
export const HB_ALL: Facet[] = [
  ...HB_FAR_WING,
  ...HB_TAIL,
  ...HB_BODY,
  ...HB_NEAR_WING,
  ...HB_HEAD,
  ...HB_BEAK,
];

export const GOLD = "#D4AF37";
