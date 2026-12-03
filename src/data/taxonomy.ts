import type { CategoryId, FamilyId, Gender, OccasionId, SeasonId, TimeId } from "./types";

export const CATEGORIES: { id: CategoryId; label: string; blurb: string }[] = [
  {
    id: "arabes",
    label: "?rabes",
    blurb: "Oud, ?mbar, especias y vainilla: la hospitalidad del desierto convertida en perfume.",
  },
  {
    id: "disenador",
    label: "De Dise?ador",
    blurb: "Cl?sicos y contempor?neos de la alta costura, firmados por las grandes casas.",
  },
  {
    id: "nicho",
    label: "Nicho",
    blurb: "Casas de autor y composiciones de car?cter, para quienes buscan lo singular.",
  },
  {
    id: "celebridades",
    label: "De Celebridades",
    blurb: "Propuestas ic?nicas y expresivas, con la personalidad de quienes las inspiran.",
  },
];

export const GENDERS: { id: Gender; label: string; short: string }[] = [
  { id: "masculino", label: "Masculino", short: "?l" },
  { id: "femenino", label: "Femenino", short: "Ella" },
  { id: "unisex", label: "Unisex", short: "Todos" },
];

export const FAMILIES: { id: FamilyId; label: string; sensations: string }[] = [
  { id: "ambar", label: "?mbar Oriental", sensations: "c?lido envolvente sensual opulento resinoso dorado" },
  { id: "amaderada", label: "Amaderada", sensations: "seco elegante sereno bosque sobrio cedro" },
  { id: "floral", label: "Floral", sensations: "rom?ntico delicado jard?n p?talos luminoso flores" },
  { id: "citrica", label: "C?trica", sensations: "luminoso vivo energizante soleado jugoso alegre" },
  { id: "gourmand", label: "Gourmand", sensations: "dulce goloso reconfortante cremoso postre tentador" },
  { id: "oud", label: "Oud y Resinas", sensations: "misterioso profundo ritual incienso noble penumbra" },
  { id: "fresca", label: "Fresca y Acu?tica", sensations: "limpio brisa marino fresco aire libre ligero" },
  { id: "especiada", label: "Especiada", sensations: "picante vibrante intenso audaz car?cter" },
  { id: "almizclada", label: "Almizclada y Empolvada", sensations: "suave limpio tierno algod?n piel talco calma" },
  { id: "cuero", label: "Cuero y Tabaco", sensations: "ahumado oscuro magn?tico cuero tabaco nocturno" },
];

export const SEASONS: { id: SeasonId; label: string }[] = [
  { id: "primavera", label: "Primavera" },
  { id: "verano", label: "Verano" },
  { id: "otono", label: "Oto?o" },
  { id: "invierno", label: "Invierno" },
];

export const TIMES: Record<TimeId, string> = {
  dia: "Para el d?a",
  noche: "Para la noche",
  ambos: "D?a y noche",
};

export const OCCASIONS: Record<OccasionId, { label: string; hint: string }> = {
  diario: { label: "Uso diario", hint: "Compa?ero sereno de cada jornada" },
  oficina: { label: "Elegancia profesional", hint: "Presencia que inspira confianza" },
  cita: { label: "Cita rom?ntica", hint: "Para acercarse sin decir palabra" },
  gala: { label: "Noche de gala", hint: "Para entradas memorables" },
  escapada: { label: "Escapada y viaje", hint: "Ligero, libre, de horizonte abierto" },
  celebracion: { label: "Celebraci?n", hint: "Para brindar y dejar huella" },
  ternura: { label: "Momentos de ternura", hint: "Calma, abrazo y buenas noches" },
  juego: { label: "Juegos y paseos", hint: "Frescura para los d?as al aire libre" },
};

export function longevityLabel(v: number): { title: string; detail: string } {
  if (v <= 3) return { title: "Ef?mera", detail: "Un susurro de una a tres horas" };
  if (v <= 5) return { title: "Discreta", detail: "Acompa?a de tres a cinco horas" };
  if (v <= 7) return { title: "Duradera", detail: "Permanece entre cinco y siete horas" };
  if (v <= 9) return { title: "Persistente", detail: "Se queda en la piel de siete a diez horas" };
  return { title: "Eterna", detail: "M?s de diez horas; a?n en la ropa al d?a siguiente" };
}

export function sillageLabel(v: number): { title: string; detail: string } {
  if (v <= 3) return { title: "?ntima", detail: "Solo se descubre muy cerca de la piel" };
  if (v <= 5) return { title: "Suave", detail: "Un halo discreto, a un brazo de distancia" };
  if (v <= 7) return { title: "Presente", detail: "Se percibe con claridad al pasar" };
  if (v <= 9) return { title: "Envolvente", detail: "Deja una estela que precede y sigue" };
  return { title: "Magn?tica", detail: "Llena la sala y se recuerda al salir" };
}
