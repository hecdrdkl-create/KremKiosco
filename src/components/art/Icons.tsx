import type { ReactNode } from "react";
import type { FamilyId, OccasionId, SeasonId, TimeId } from "../../data/types";
import { cn } from "../../utils/cn";

/** Iconografía lineal Art Deco hecha a medida (viewBox 32 × 32). */
export function Icon({
  children,
  size = 28,
  strokeWidth = 1.2,
  className,
}: {
  children: ReactNode;
  size?: number;
  strokeWidth?: number;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 32 32"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn("shrink-0", className)}
      aria-hidden
    >
      {children}
    </svg>
  );
}

type IP = { size?: number; className?: string; strokeWidth?: number };

export const SunIcon = (p: IP) => (
  <Icon {...p}>
    <circle cx="16" cy="16" r="5" />
    <circle cx="16" cy="16" r="2" />
    <path d="M16 3.5V8m0 16v4.5M3.5 16H8m16 0h4.5M7.2 7.2l3.1 3.1m11.4 11.4 3.1 3.1m-17.6 0 3.1-3.1m11.4-11.4 3.1-3.1" />
  </Icon>
);

export const MoonIcon = (p: IP) => (
  <Icon {...p}>
    <path d="M21 4.5 A12 12 0 1 0 27.5 21 A10 10 0 0 1 21 4.5 Z" />
    <path d="M24 5 L25 7.4 L27.4 8.4 L25 9.4 L24 11.8 L23 9.4 L20.6 8.4 L23 7.4 Z" />
  </Icon>
);

export const DayNightIcon = (p: IP) => (
  <Icon {...p}>
    <path d="M16 4 A12 12 0 0 0 16 28 Z" />
    <path d="M16 4 A12 12 0 0 1 16 28" strokeDasharray="1.5 2.5" />
    <path d="M9 12 L10 14 L12 15 L10 16 L9 18 L8 16 L6 15 L8 14 Z" />
    <circle cx="22.5" cy="16" r="3" />
  </Icon>
);

export const SpringIcon = (p: IP) => (
  <Icon {...p}>
    <path d="M9 7q0 11 7 13 7-2 7-13l-3.5 3.5L16 5l-3.5 5.5Z" />
    <path d="M16 20v9m0-3 6-4m-6 4-6-4" />
  </Icon>
);

export const SummerIcon = (p: IP) => (
  <Icon {...p}>
    <path d="M8 21 A8 8 0 0 1 24 21" />
    <path d="M3 21 H29 M7 25 H25 M11 28.5 H21" />
    <path d="M16 5.5 V9 M5.5 10.5 L8 13 M26.5 10.5 L24 13" />
  </Icon>
);

export const AutumnIcon = (p: IP) => (
  <Icon {...p}>
    <path d="M16 3.5 C25 8 27 18 16 26 C5 18 7 8 16 3.5 Z" />
    <path d="M16 8 V30 M16 14 L21 11 M16 14 L11 11 M16 19 L22 16 M16 19 L10 16" />
  </Icon>
);

export const WinterIcon = (p: IP) => (
  <Icon {...p}>
    {[0, 60, 120].map((a) => (
      <g key={a} transform={`rotate(${a} 16 16)`}>
        <path d="M16 3 V29" />
        <path d="M13 6.5 L16 9.5 L19 6.5 M13 25.5 L16 22.5 L19 25.5" />
      </g>
    ))}
  </Icon>
);

export const DailyIcon = (p: IP) => (
  <Icon {...p}>
    <path d="M7 13 H21 V19 Q21 25 14 25 Q7 25 7 19 Z" />
    <path d="M21 15 H23 Q26 15 26 18 Q26 21 23 21 H21" />
    <path d="M5 28.5 H24" />
    <path d="M11 4 Q9 6 11 8 Q13 10 11 12 M16 4 Q14 6 16 8" />
  </Icon>
);

export const OfficeIcon = (p: IP) => (
  <Icon {...p}>
    <path d="M7 29 V17 H11.5 V11 H14.5 V6 L16 3 L17.5 6 V11 H20.5 V17 H25 V29 Z" />
    <path d="M12.5 21 H19.5 M12.5 25 H19.5" />
  </Icon>
);

export const DateIcon = (p: IP) => (
  <Icon {...p}>
    <circle cx="12" cy="18" r="7" />
    <circle cx="20" cy="18" r="7" />
    <path d="M16 3 L18.2 6 L16 9 L13.8 6 Z" />
  </Icon>
);

export const GalaIcon = (p: IP) => (
  <Icon {...p}>
    <path d="M7.5 11 L11.5 5 H20.5 L24.5 11 L16 27.5 Z" />
    <path d="M7.5 11 H24.5 M11.5 5 L14 11 L16 27.5 M20.5 5 L18 11 L16 27.5 M14 11 L16 5 L18 11" />
  </Icon>
);

export const TravelIcon = (p: IP) => (
  <Icon {...p}>
    <circle cx="16" cy="16" r="12" />
    <path d="M16 6.5 L18.4 16 L16 25.5 L13.6 16 Z" />
    <path d="M6.5 16 L16 13.6 L25.5 16 L16 18.4 Z" />
  </Icon>
);

export const CelebrationIcon = (p: IP) => (
  <Icon {...p}>
    <path d="M6 7 H24 Q24 17 15 19 Q6 17 6 7 Z" />
    <path d="M15 19 V27 M9 28.5 H21" />
    <circle cx="12" cy="11" r="1" />
    <circle cx="17" cy="9.5" r="1" />
    <circle cx="15" cy="14" r="0.8" />
    <path d="M27 3 V8 M24.5 5.5 H29.5" />
  </Icon>
);

export const TendernessIcon = (p: IP) => (
  <Icon {...p}>
    <path d="M16 27.5 C3.5 18.5 5 8 11 8 C14.2 8 16 11 16 11 C16 11 17.8 8 21 8 C27 8 28.5 18.5 16 27.5 Z" />
    <path d="M10.5 12.5 Q8.5 14.5 9.5 17" />
  </Icon>
);

export const PlayIcon = (p: IP) => (
  <Icon {...p}>
    <path d="M16 3 L25 13.5 L16 24 L7 13.5 Z" />
    <path d="M16 3 V24 M7 13.5 H25" />
    <path d="M16 24 Q11 26 14 28 Q18 29.5 15 31" />
  </Icon>
);

export const SearchIcon = (p: IP) => (
  <Icon {...p}>
    <circle cx="14" cy="14" r="8" />
    <path d="M14 9.5 A4.5 4.5 0 0 0 9.5 14" />
    <path d="M20 20 L28 28" />
  </Icon>
);

export const CloseIcon = (p: IP) => (
  <Icon {...p}>
    <path d="M7 7 L25 25 M25 7 L7 25" />
  </Icon>
);

export const ArrowIcon = (p: IP) => (
  <Icon {...p}>
    <path d="M4 16 H27 M20 9 L27 16 L20 23" />
  </Icon>
);

export const ChevronIcon = (p: IP) => (
  <Icon {...p}>
    <path d="M7 12 L16 21 L25 12" />
  </Icon>
);

export const GridIcon = (p: IP) => (
  <Icon {...p}>
    <rect x="5" y="5" width="9" height="9" />
    <rect x="18" y="5" width="9" height="9" />
    <rect x="5" y="18" width="9" height="9" />
    <rect x="18" y="18" width="9" height="9" />
  </Icon>
);

export const HousesIcon = (p: IP) => (
  <Icon {...p}>
    <path d="M4 27 V16 A5 5 0 0 1 14 16 V27" />
    <path d="M18 27 V13 A5 5 0 0 1 28 13 V27" />
    <path d="M2 27 H30" />
  </Icon>
);

export const FlaskIcon = (p: IP) => (
  <Icon {...p}>
    <path d="M13 3 H19" />
    <path d="M14 3 V10 L7 23 H25 L18 10 V3" />
    <path d="M10.5 17 H21.5" />
    <path d="M11.5 20 H20.5" />
  </Icon>
);

export const SparklesIcon = (p: IP) => (
  <Icon {...p}>
    <path d="M16 4 L17.6 12.4 L26 14 L17.6 15.6 L16 24 L14.4 15.6 L6 14 L14.4 12.4 Z" />
    <path d="M24 22 L24.7 25.3 L28 26 L24.7 26.7 L24 30 L23.3 26.7 L20 26 L23.3 25.3 Z" />
  </Icon>
);

export const DiamondIcon = ({ size = 10, className }: IP) => (
  <svg viewBox="0 0 10 10" width={size} height={size} className={cn("shrink-0", className)} aria-hidden>
    <path d="M5 0 L10 5 L5 10 L0 5 Z" fill="currentColor" />
  </svg>
);

export function SeasonIcon({ id, ...p }: { id: SeasonId } & IP) {
  switch (id) {
    case "primavera":
      return <SpringIcon {...p} />;
    case "verano":
      return <SummerIcon {...p} />;
    case "otono":
      return <AutumnIcon {...p} />;
    default:
      return <WinterIcon {...p} />;
  }
}

export function OccasionIcon({ id, ...p }: { id: OccasionId } & IP) {
  switch (id) {
    case "diario":
      return <DailyIcon {...p} />;
    case "oficina":
      return <OfficeIcon {...p} />;
    case "cita":
      return <DateIcon {...p} />;
    case "gala":
      return <GalaIcon {...p} />;
    case "escapada":
      return <TravelIcon {...p} />;
    case "celebracion":
      return <CelebrationIcon {...p} />;
    case "ternura":
      return <TendernessIcon {...p} />;
    default:
      return <PlayIcon {...p} />;
  }
}

export function TimeIcon({ id, ...p }: { id: TimeId } & IP) {
  if (id === "dia") return <SunIcon {...p} />;
  if (id === "noche") return <MoonIcon {...p} />;
  return <DayNightIcon {...p} />;
}

/** Glifos lineales por universo olfativo (viewBox 32×32). */
export function FamilyIcon({ id, ...p }: { id: FamilyId } & IP) {
  switch (id) {
    case "floral":
      return (
        <Icon {...p}>
          <circle cx="16" cy="16" r="3" />
          {[0, 60, 120, 180, 240, 300].map((a) => (
            <ellipse key={a} cx="16" cy="8.5" rx="2.6" ry="4.2" transform={`rotate(${a} 16 16)`} />
          ))}
        </Icon>
      );
    case "amaderada":
      return (
        <Icon {...p}>
          <path d="M16 3 L22 13 H18.5 L24 22 H8 L13.5 13 H10 Z" />
          <path d="M16 22 V30" />
        </Icon>
      );
    case "fresca":
      return (
        <Icon {...p}>
          <path d="M3 12 Q8 8 13 12 T23 12 T29 12" />
          <path d="M3 19 Q8 15 13 19 T23 19 T29 19" />
          <path d="M3 26 Q8 22 13 26 T23 26 T29 26" />
        </Icon>
      );
    case "ambar":
      return (
        <Icon {...p}>
          <circle cx="16" cy="13" r="5" />
          <path d="M16 3 V6 M16 20 V23 M6 13 H9 M23 13 H26 M8.5 5.5 L10.5 7.5 M21.5 18.5 L23.5 20.5 M23.5 5.5 L21.5 7.5 M10.5 18.5 L8.5 20.5" />
          <path d="M3 27 Q10 23 16 26 T29 25" />
        </Icon>
      );
    case "citrica":
      return (
        <Icon {...p}>
          <circle cx="16" cy="16" r="11" />
          <circle cx="16" cy="16" r="2" />
          {[0, 45, 90, 135].map((a) => (
            <path key={a} d="M16 5 V27" transform={`rotate(${a} 16 16)`} />
          ))}
        </Icon>
      );
    case "oud":
      return (
        <Icon {...p}>
          <path d="M6 29 V15 A10 10 0 0 1 26 15 V29" />
          <path d="M16 29 V20 M13 20 H19 L17.5 15 H14.5 Z" />
        </Icon>
      );
    case "gourmand":
      return (
        <Icon {...p}>
          <path d="M16 4 L20 12 L28 16 L20 20 L16 28 L12 20 L4 16 L12 12 Z" />
        </Icon>
      );
    case "especiada":
      return (
        <Icon {...p}>
          {[0, 60, 120].map((a) => (
            <ellipse key={a} cx="16" cy="16" rx="4" ry="11" transform={`rotate(${a} 16 16)`} />
          ))}
          <circle cx="16" cy="16" r="2.4" />
        </Icon>
      );
    case "almizclada":
      return (
        <Icon {...p}>
          <path d="M8 22 Q4 22 5 17 Q6 13 11 14 Q12 8 18 10 Q23 9 24 14 Q29 14 28 19 Q27 23 22 22 Z" />
        </Icon>
      );
    default: // cuero
      return (
        <Icon {...p}>
          <path d="M6 6 Q16 4 26 6 Q28 16 26 26 Q16 28 6 26 Q4 16 6 6 Z" />
          <path d="M10 10 Q16 8 22 10 Q24 16 22 22 Q16 24 10 22 Q8 16 10 10 Z" strokeDasharray="1.5 2.5" />
        </Icon>
      );
  }
}

/* ------------------------------------------------------------------------ */
/* Glifos de notas olfativas: mismo lenguaje lineal (32 × 32, trazo fino),
   en currentColor. Sustituyen a los emojis del sistema, que rompían la
   armonía monocroma de la iconografía Art Deco.                            */
/* ------------------------------------------------------------------------ */

export type NoteKind =
  | "citrus"
  | "rose"
  | "floral"
  | "wood"
  | "oud"
  | "vanilla"
  | "coffee"
  | "sweet"
  | "spice"
  | "fruit"
  | "marine"
  | "herb"
  | "musk"
  | "amber"
  | "tobacco";

const NOTE_GLYPHS: Record<NoteKind, ReactNode> = {
  // Cítrico: rodaja con gajos
  citrus: (
    <>
      <circle cx="16" cy="16" r="10" />
      <path d="M16 6 V26 M6 16 H26 M9 9 L23 23 M23 9 L9 23" />
    </>
  ),
  // Rosa: espiral de pétalo
  rose: <path d="M16 16 a2.6 2.6 0 1 1 2.6 -2.6 a5.4 5.4 0 1 1 -5.4 5.4 a8.4 8.4 0 1 1 8.4 -8.4" />,
  // Floral: corona de cinco pétalos
  floral: (
    <>
      <circle cx="16" cy="16" r="3" />
      <circle cx="16" cy="8" r="3.4" />
      <circle cx="8.4" cy="13.5" r="3.4" />
      <circle cx="11.3" cy="22.5" r="3.4" />
      <circle cx="20.7" cy="22.5" r="3.4" />
      <circle cx="23.6" cy="13.5" r="3.4" />
    </>
  ),
  // Madera: anillos de tronco
  wood: (
    <>
      <circle cx="16" cy="16" r="10" />
      <circle cx="16" cy="16" r="6" />
      <circle cx="16" cy="16" r="2.2" />
    </>
  ),
  // Oud: nodo de agar con veta
  oud: (
    <>
      <path d="M10 12 L17 7 L25 11 L25 20 L17 26 L9 21 Z" />
      <path d="M13 13.5 L21 18" />
    </>
  ),
  // Vainilla: vaina con nervio
  vanilla: (
    <>
      <path d="M10 26 C10 15 18 8 24 6 C23 14 17 22 10 26 Z" />
      <path d="M10 26 C14 20 19 12 24 6" />
    </>
  ),
  // Café: taza con asa
  coffee: (
    <>
      <path d="M7 13 H22 V20 A5 5 0 0 1 17 25 H12 A5 5 0 0 1 7 20 Z" />
      <path d="M22 15 H24.5 A3.2 3.2 0 0 1 24.5 21.5 H22" />
      <path d="M13 9 V6 M18 9 V6" />
    </>
  ),
  // Dulce / gourmand: gota de néctar
  sweet: <path d="M16 5 C20 12 24 15 24 19.5 A8 8 0 0 1 8 19.5 C8 15 12 12 16 5 Z" />,
  // Especias: estrella de cuatro puntas
  spice: <path d="M16 4 L18.4 13.6 L28 16 L18.4 18.4 L16 28 L13.6 18.4 L4 16 L13.6 13.6 Z" />,
  // Fruta: pomo con hoja
  fruit: (
    <>
      <circle cx="16" cy="19" r="8" />
      <path d="M16 11 V6" />
      <path d="M16 8 Q20 4 24 5 Q22 9 16 8" />
    </>
  ),
  // Marina: doble oleaje
  marine: <path d="M4 12 Q10 7 16 12 T28 12 M4 20 Q10 15 16 20 T28 20" />,
  // Hierba: ramillete con dos hojas
  herb: (
    <>
      <path d="M16 27 V7" />
      <path d="M16 13 C12 13 9.5 10.5 9 6.5 C13.5 6.5 16 9 16 13 Z" />
      <path d="M16 18 C20 18 22.5 15.5 23 11.5 C18.5 11.5 16 14 16 18 Z" />
    </>
  ),
  // Almizcle: nube empolvada
  musk: <path d="M9 23 A5 5 0 0 1 9.8 13 A7 7 0 0 1 23 12.5 A5 5 0 0 1 23 23 Z" />,
  // Ámbar / resina: rombo facetado
  amber: (
    <>
      <path d="M16 4 L27 16 L16 28 L5 16 Z" />
      <path d="M5 16 H27" />
    </>
  ),
  // Tabaco / cuero: hoja con nervio central
  tobacco: (
    <>
      <path d="M8 24 C8 13 16 7 25 7 C25 18 17 24 8 24 Z" />
      <path d="M8 24 C13 19 19 13 25 7" />
    </>
  ),
};

export function NoteGlyph({
  kind,
  size = 16,
  strokeWidth = 1.8,
  className,
}: IP & { kind: NoteKind }) {
  return (
    <Icon size={size} strokeWidth={strokeWidth} className={className}>
      {NOTE_GLYPHS[kind]}
    </Icon>
  );
}
