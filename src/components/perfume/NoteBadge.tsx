import { norm } from "../../data";
import { cn } from "../../utils/cn";
import { NoteGlyph, type NoteKind } from "../art/Icons";

export interface NoteVisual {
  familyLabel: string;
  tint: string;
  kind: NoteKind;
}

/** Clasifica cualquier nota olfativa del catálogo en su familia olfativa e ilustración Art Deco. */
export function getNoteVisual(note: string): NoteVisual {
  const n = norm(note);

  if (n.includes("limon") || n.includes("bergamota") || n.includes("pomelo")) {
    return { familyLabel: "Cítrico luminoso", tint: "rgba(230, 199, 112, 0.22)", kind: "citrus" };
  }
  if (n.includes("naranja") || n.includes("mandarina") || n.includes("neroli") || n.includes("petit")) {
    return { familyLabel: "Hespéride solar", tint: "rgba(242, 178, 102, 0.22)", kind: "citrus" };
  }
  if (n.includes("palo de rosa")) {
    return { familyLabel: "Madera noble", tint: "rgba(145, 108, 62, 0.22)", kind: "wood" };
  }
  if (n.includes("rosa") && !n.includes("tuberosa") && !n.includes("pimienta rosa")) {
    return { familyLabel: "Flor de rosa", tint: "rgba(225, 145, 145, 0.22)", kind: "rose" };
  }
  if (
    n.includes("jazmin") ||
    n.includes("azahar") ||
    n.includes("peonia") ||
    n.includes("orquidea") ||
    n.includes("magnolia") ||
    n.includes("tuberosa") ||
    n.includes("gardenia") ||
    n.includes("ylang") ||
    n.includes("lirio") ||
    n.includes("fresia") ||
    n.includes("heliotropo") ||
    n.includes("violeta") ||
    n.includes("iris") ||
    n.includes("acacia") ||
    n.includes("tilo") ||
    n.includes("loto") ||
    n.includes("geranio") ||
    n.includes("camomila")
  ) {
    return { familyLabel: "Corola floral", tint: "rgba(235, 185, 195, 0.24)", kind: "floral" };
  }
  if (n.includes("lavanda") || n.includes("salvia") || n.includes("romero") || n.includes("verbena") || n.includes("menta") || n.includes("te ") || n.startsWith("te ") || n.includes("hojas")) {
    return { familyLabel: "Hierba aromática", tint: "rgba(16, 185, 129, 0.16)", kind: "herb" };
  }
  if (n.includes("marina") || n.includes("rocio") || n.includes("agua")) {
    return { familyLabel: "Brisa acuática", tint: "rgba(13, 148, 136, 0.18)", kind: "marine" };
  }
  if (n.includes("cafe")) {
    return { familyLabel: "Tueste aromático", tint: "rgba(140, 92, 56, 0.22)", kind: "coffee" };
  }
  if (n.includes("cacao") || n.includes("chocolate") || n.includes("praline") || n.includes("almendra") || n.includes("pistacho")) {
    return { familyLabel: "Nota gourmand", tint: "rgba(165, 110, 68, 0.22)", kind: "sweet" };
  }
  if (n.includes("miel") || n.includes("datil") || n.includes("caramelo") || n.includes("malvavisco") || n.includes("nata") || n.includes("crema") || n.includes("leche") || n.includes("regaliz")) {
    return { familyLabel: "Néctar dulce", tint: "rgba(218, 165, 62, 0.24)", kind: "sweet" };
  }
  if (n.includes("vainilla") || n.includes("tonka") || n.includes("cumarina")) {
    return { familyLabel: "Vaina cremosa", tint: "rgba(236, 210, 148, 0.28)", kind: "vanilla" };
  }
  if (n.includes("coco")) {
    return { familyLabel: "Néctar tropical", tint: "rgba(235, 226, 205, 0.35)", kind: "sweet" };
  }
  if (n.includes("cereza") || n.includes("frambuesa") || n.includes("grosella") || n.includes("frutos rojos") || n.includes("ciruela")) {
    return { familyLabel: "Fruto rojo", tint: "rgba(195, 75, 95, 0.2)", kind: "fruit" };
  }
  if (n.includes("pera")) {
    return { familyLabel: "Fruta de huerto", tint: "rgba(195, 212, 125, 0.24)", kind: "fruit" };
  }
  if (n.includes("manzana")) {
    return { familyLabel: "Fruta crujiente", tint: "rgba(218, 120, 110, 0.2)", kind: "fruit" };
  }
  if (n.includes("pina") || n.includes("melon") || n.includes("tropical") || n.includes("pasion") || n.includes("higo") || n.includes("frutas")) {
    return { familyLabel: "Fruta exótica", tint: "rgba(236, 188, 92, 0.24)", kind: "fruit" };
  }
  if (
    n.includes("canela") ||
    n.includes("cardamomo") ||
    n.includes("azafran") ||
    n.includes("pimienta") ||
    n.includes("nuez moscada") ||
    n.includes("jengibre") ||
    n.includes("clavo") ||
    n.includes("especia")
  ) {
    return { familyLabel: "Especia cálida", tint: "rgba(212, 142, 65, 0.22)", kind: "spice" };
  }
  if (n.includes("oud")) {
    return { familyLabel: "Madera de agar", tint: "rgba(120, 82, 42, 0.26)", kind: "oud" };
  }
  if (
    n.includes("cedro") ||
    n.includes("sandalo") ||
    n.includes("abedul") ||
    n.includes("vetiver") ||
    n.includes("pachuli") ||
    n.includes("madera") ||
    n.includes("palo de rosa") ||
    n.includes("musgo") ||
    n.includes("enebro") ||
    n.includes("abeto") ||
    n.includes("cachemira") ||
    n.includes("cashmeran")
  ) {
    return { familyLabel: "Madera noble", tint: "rgba(145, 108, 62, 0.22)", kind: "wood" };
  }
  if (n.includes("tabaco") || n.includes("cuero")) {
    return { familyLabel: "Acorde de carácter", tint: "rgba(130, 86, 48, 0.24)", kind: "tobacco" };
  }
  if (n.includes("almizcle") || n.includes("algodon") || n.includes("talco") || n.includes("aldehido") || n.includes("trufa")) {
    return { familyLabel: "Estela empolvada", tint: "rgba(220, 212, 195, 0.35)", kind: "musk" };
  }
  return { familyLabel: "Resina y ámbar", tint: "rgba(212, 175, 55, 0.24)", kind: "amber" };
}

/** Medallón compacto con el glifo lineal de la nota enmarcado en geometría Art Deco. */
export function NoteEmojiMedallion({
  note,
  size = "md",
  className,
}: {
  note: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  const v = getNoteVisual(note);
  const dim = size === "sm" ? "h-6 w-6" : size === "lg" ? "h-10 w-10" : "h-8 w-8";
  const glyph = size === "sm" ? 14 : size === "lg" ? 22 : 18;
  return (
    <span
      title={`${note} · ${v.familyLabel}`}
      style={{ backgroundColor: v.tint }}
      className={cn(
        "relative inline-flex shrink-0 items-center justify-center border border-oldgold/55 shadow-[inset_0_0_0_1px_rgba(250,247,242,0.65)]",
        dim,
        className
      )}
    >
      {/* Esquinero superior e inferior estilo joya */}
      <span aria-hidden className="pointer-events-none absolute -top-[2px] left-1/2 h-1 w-1 -translate-x-1/2 rotate-45 bg-champagne" />
      <span aria-hidden className="pointer-events-none absolute -bottom-[2px] left-1/2 h-1 w-1 -translate-x-1/2 rotate-45 bg-champagne/70" />
      <NoteGlyph kind={v.kind} size={glyph} className="text-gilt" />
    </span>
  );
}
