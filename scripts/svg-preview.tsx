/**
 * Herramienta de desarrollo (no se incluye en el bundle de la app):
 * renderiza los componentes de arte a SVG estáticos para inspección visual.
 * Uso:
 *   npx esbuild scripts/svg-preview.tsx --bundle --platform=node --format=cjs \
 *     --jsx=automatic --outfile=/tmp/svg-preview.cjs && node /tmp/svg-preview.cjs
 *   node scripts/rasterize.mjs
 */
import { renderToStaticMarkup } from "react-dom/server";
import fs from "node:fs";
import { Hummingbird } from "../src/components/art/Hummingbird";
import { Niche, Sunburst, DecoFrame, Glyph, Divider, Seal } from "../src/components/art/Ornaments";
import { Bottle } from "../src/components/art/Bottle";
import { BackdropScenery, SCENERY_TONES } from "../src/components/art/Scenery";
import { NoteGlyph, FlaskIcon, SearchIcon, SunIcon, MoonIcon, SparklesIcon, ArrowIcon, type NoteKind } from "../src/components/art/Icons";
import { ONE } from "../src/lib/draw";
import type { FamilyId } from "../src/data/types";

const OUT = "/tmp/svg";
fs.mkdirSync(OUT, { recursive: true });
const R = renderToStaticMarkup;

const IVORY = "#faf7f2";
const DARK = "#241e35";
const GILT = "#85651f";

/* ---------- utilidades ---------- */

/** Devuelve el <svg> más externo del markup (los wrappers <div> se descartan). */
function extractSvg(markup: string): string {
  const start = markup.indexOf("<svg");
  if (start < 0) throw new Error("sin <svg>");
  let depth = 0;
  let idx = start;
  for (;;) {
    const open = markup.indexOf("<svg", idx + 1);
    const close = markup.indexOf("</svg>", idx + 1);
    if (close < 0) throw new Error("svg desbalanceado");
    if (open >= 0 && open < close) {
      depth++;
      idx = open;
    } else {
      if (depth === 0) return markup.slice(start, close + 6);
      depth--;
      idx = close;
    }
  }
}

function vb(svg: string): [number, number, number, number] {
  const m = svg.match(/viewBox="([^"]+)"/);
  return (m ? m[1] : "0 0 100 100").split(/[\s,]+/).map(Number) as [number, number, number, number];
}

function clean(svg: string, replaceVars?: Record<string, string>): string {
  let s = svg.replace(/[«»]/g, "");
  if (!s.includes("xmlns=")) s = s.replace("<svg", '<svg xmlns="http://www.w3.org/2000/svg"');
  if (replaceVars) for (const [k, v] of Object.entries(replaceVars)) s = s.split(`var(${k})`).join(v);
  return s;
}

function sceneryVars(family: FamilyId): Record<string, string> {
  const t = SCENERY_TONES[family];
  return {
    "--pine-fill": t.deep,
    "--pillar-fill": t.ground,
    "--layer-back": t.accent,
    "--layer-mid": t.ground,
    "--layer-front": t.deep,
    "--glow-fill": t.skyTop,
  };
}

interface Item {
  svg: string;
  x: number;
  y: number;
  w: number;
  h: number;
  gold?: boolean; // sustituir currentColor por oro (iconos de línea)
  label?: string;
}

function sheet(name: string, w: number, h: number, bg: string, items: Item[]) {
  const body = items
    .map((it, idx) => {
      let s = clean(it.svg);
      // quita width/height SOLO de la etiqueta <svg> (los width internos mandan)
      s = s.replace(/<svg\b([^>]*)>/, (_m, attrs: string) =>
        "<svg" + attrs.replace(/\swidth="[^"]*"/, "").replace(/\sheight="[^"]*"/, "") + ">",
      );
      // cada renderToStaticMarkup reinicia useId: renombra los uids por celda
      // para que clipPath/gradientes no resuelvan contra la defs de otra celda
      s = s.replace(/_R_\d+_/g, `_K${idx}_`);
      if (it.gold) s = s.split("currentColor").join(GILT);
      const placed = s.replace("<svg", `<svg x="${it.x}" y="${it.y}" width="${it.w}" height="${it.h}"`);
      const lab = it.label
        ? `<text x="${it.x + it.w / 2}" y="${it.y + it.h + 22}" text-anchor="middle" font-family="DejaVu Sans, sans-serif" font-size="19" fill="${GILT}">${it.label}</text>`
        : "";
      return placed + lab;
    })
    .join("\n");
  fs.writeFileSync(`${OUT}/${name}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}"><rect width="${w}" height="${h}" fill="${bg}"/>${body}</svg>`);
  console.log("escrito", name);
}

/* ---------- 1. Colibrí: las cuatro poses ---------- */

const birdHover = extractSvg(R(<Hummingbird progress={ONE} pose="hover" direction="left" sparkle glow accent="#046307" strokeWidth={0.8} />));
const birdPerched = extractSvg(R(<Hummingbird progress={ONE} pose="perched" perch direction="left" strokeWidth={1.15} />));
const birdGlide = extractSvg(R(<Hummingbird progress={ONE} pose="gliding" direction="right" strokeWidth={0.9} />));
const birdSeal = extractSvg(R(<Hummingbird progress={ONE} pose="seal" strokeWidth={2.4} />));

sheet("sheet-birds", 1240, 1180, IVORY, [
  { svg: birdHover, x: 40, y: 40, w: 560, h: 480, label: "hover" },
  { svg: birdPerched, x: 640, y: 40, w: 560, h: 480, label: "perched" },
  { svg: birdGlide, x: 40, y: 600, w: 560, h: 480, label: "gliding" },
  { svg: birdSeal, x: 640, y: 600, w: 560, h: 480, label: "seal" },
]);

/* ---------- 2. Frascos ---------- */

const shapes = ["torre", "rect", "esfera", "octo", "gota", "cilindro", "faceta", "suave"] as const;
sheet(
  "sheet-bottles",
  4 * 280 + 40,
  2 * 400 + 80,
  IVORY,
  shapes.map((sh, i) => ({
    svg: extractSvg(R(<Bottle shape={sh} liquid="ambar" progress={ONE} />)),
    x: (i % 4) * 280 + 20,
    y: Math.floor(i / 4) * 400 + 20,
    w: 240,
    h: 340,
    label: sh,
  }))
);

const liquids = ["ambar", "miel", "rosa", "rubi", "noche", "cielo"] as const;
sheet(
  "sheet-liquids",
  3 * 280 + 40,
  2 * 400 + 80,
  IVORY,
  liquids.map((l, i) => ({
    svg: extractSvg(R(<Bottle shape="torre" liquid={l} progress={ONE} />)),
    x: (i % 3) * 280 + 20,
    y: Math.floor(i / 3) * 400 + 20,
    w: 240,
    h: 340,
    label: l,
  }))
);

/* ---------- 3. Glifos de notas e iconos ---------- */

const kinds: NoteKind[] = [
  "citrus", "rose", "floral", "wood", "oud",
  "vanilla", "coffee", "sweet", "spice", "fruit",
  "marine", "herb", "musk", "amber", "tobacco",
];
sheet(
  "sheet-glyphs",
  5 * 180 + 40,
  3 * 180 + 90,
  IVORY,
  kinds.map((k, i) => ({
    svg: extractSvg(R(<NoteGlyph kind={k} size={110} />)),
    x: (i % 5) * 180 + 20,
    y: Math.floor(i / 5) * 180 + 20,
    w: 140,
    h: 140,
    gold: true,
    label: k,
  }))
);

sheet("sheet-icons", 6 * 150 + 40, 200, IVORY, [
  FlaskIcon, SearchIcon, SunIcon, MoonIcon, SparklesIcon, ArrowIcon,
].map((Ico, i) => ({
  svg: extractSvg(R(<Ico size={80} />)),
  x: i * 150 + 20,
  y: 30,
  w: 110,
  h: 110,
  gold: true,
})));

/* ---------- 4. Ornamentos ---------- */

sheet("sheet-ornaments", 1240, 700, IVORY, [
  { svg: extractSvg(R(<Glyph progress={ONE} width={220} />)), x: 40, y: 40, w: 280, h: 260, label: "glyph" },
  { svg: extractSvg(R(<Divider progress={ONE} />)), x: 360, y: 60, w: 560, h: 110, label: "divider" },
  { svg: extractSvg(R(<Seal progress={ONE} />)), x: 40, y: 380, w: 240, h: 240, label: "seal" },
  { svg: extractSvg(R(<DecoFrame progress={ONE} />)), x: 380, y: 240, w: 540, h: 380, label: "frame" },
]);

sheet("sheet-sun-dark", 900, 900, DARK, [
  { svg: extractSvg(R(<Sunburst progress={ONE} tone="dark" rays={72} />)), x: 50, y: 50, w: 800, h: 800 },
]);

/* ---------- 5. Hornacina + frasco (composición real) ---------- */

function nicheSheet(name: string, family: FamilyId, tone: "light" | "dark", bg: string) {
  const niche = extractSvg(R(<Niche progress={ONE} tone={tone} wisps scenery={family} />));
  const bottle = extractSvg(R(<Bottle shape="torre" liquid="ambar" progress={ONE} />));
  const out = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 400" width="900" height="1200">
<rect width="300" height="400" fill="${bg}"/>
${clean(bottle).replace(/\swidth="[^"]*"/, " ").replace(/\sheight="[^"]*"/, " ").replace("<svg", '<svg x="88" y="150" width="124" height="186"')}
${clean(niche, sceneryVars(family)).replace("<svg", '<svg x="0" y="0" width="300" height="400"')}
</svg>`;
  fs.writeFileSync(`${OUT}/${name}.svg`, out);
  console.log("escrito", name);
}

nicheSheet("niche-floral", "floral", "light", IVORY);
nicheSheet("niche-oud-dark", "oud", "dark", DARK);

/* ---------- 6. Fondos panorámicos ---------- */

for (const fam of ["floral", "fresca", "oud"] as FamilyId[]) {
  const svg = extractSvg(R(<BackdropScenery family={fam} />));
  const [, , vw, vh] = vb(svg);
  fs.writeFileSync(`${OUT}/backdrop-${fam}.svg`, clean(svg, sceneryVars(fam)));
  console.log("escrito", `backdrop-${fam}`, `${vw}x${vh}`);
}

console.log("listo en", OUT);