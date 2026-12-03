/**
 * Tokens cromáticos compartidos del arte vectorial — fuente única para los
 * SVG del kiosk. Sus valores ESPEJAN las variables `@theme` de src/index.css:
 * si cambias uno, cambia el otro (oro, tinta y marfil son la misma identidad
 * en CSS y en los trazos).
 *
 * Lo que NO vive aquí (identidad, por diseño):
 *  - SCENERY_TONES (Scenery) y PALETTES (Ambient): paletas por universo olfativo;
 *  - LIQUIDS (Bottle): colores de cada fragancia;
 *  - E (hummingbird-data): la paleta joya esmeralda del emblema;
 *  - hex de detalle propios de cada viñeta familiar.
 */
export const T = {
  /* — Metales compartidos (theme: champagne / oldgold / goldline) — */
  champagne: "#D4AF37",
  oldgold: "#C5A059",
  goldline: "#E6C770",
  /* Variantes estructurales del oro: brillos y sombras de degradados */
  goldDeep: "#A98228",
  goldShade: "#B08A2E",
  goldMid: "#D9BC6A",
  goldPale: "#F0DC9A",
  goldDark: "#8A6A22",
  goldDim: "#B8924A",
  /* — Neutros (theme: ivory / alabaster / silk / ink / umber) — */
  ivory: "#FAF7F2",
  alabaster: "#F3EFE6",
  silk: "#EAE3D2",
  ink: "#2C2519",
  umber: "#1C160D",
  /* — Naturaleza y luz cálida estructural — */
  foliage: "#4F7A46",
  lightCream: "#FFF0BE",
  lightPale: "#FFF6D8",
  /* — Colores del theme que comparte el colibrí — */
  emerald: "#046307",
  teal: "#0D9488",
  mint: "#10B981",
} as const;