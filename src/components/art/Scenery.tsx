import { useEffect, useId, useRef } from "react";
import type { MotionValue } from "motion/react";
import type { FamilyId } from "../../data";
import { prefersReducedMotion, usePaletteVars } from "../../lib/palette";
import { ONE } from "../../lib/draw";
import { cn } from "../../utils/cn";
import { DPath, Fade } from "./DPath";
import { AmbientParticles } from "./Ambient";
import type { Tone } from "./Ornaments";
import { T } from "../../lib/tokens";

export interface SceneryTheme {
  family: FamilyId;
  short: string;
  title: string;
  subtitle: string;
}

/** Semilla estable por familia para que las partículas no "lluevan" distinto cada render. */
function seedFor(family: FamilyId): number {
  let h = 2166136261;
  for (let i = 0; i < family.length; i++) h = Math.imul(h ^ family.charCodeAt(i), 16777619);
  return h >>> 0;
}

/** Universos olfativos destacados para alternar alrededor del colibrí. */
export const HERO_SCENERY_THEMES: SceneryTheme[] = [
  { family: "floral", short: "Floral", title: "Campo de Flores", subtitle: "Rosas de mayo, jazmines, peonías y lirios en flor" },
  { family: "amaderada", short: "Maderas", title: "Bosque de Maderas Nobles", subtitle: "Cedros milenarios, vetas de sándalo y anillos de roble" },
  { family: "fresca", short: "Acuático", title: "Mar y Brisa Marina", subtitle: "Olas azules, espuma de sal y horizonte sobre el agua" },
  { family: "ambar", short: "Ámbar", title: "Dunas de Ámbar y Oriente", subtitle: "Arenas cobrizas, resinas cálidas y luceros del desierto" },
  { family: "citrica", short: "Cítrico", title: "Orangerie al Sol", subtitle: "Rodajas de bergamota, naranjos y rocío luminoso" },
  { family: "oud", short: "Oud", title: "Santuario de Oud e Incienso", subtitle: "Maderas resinosas, bóveda índigo y volutas sagradas" },
];

export const ALL_SCENERY_META: Record<FamilyId, { title: string; subtitle: string }> = {
  floral: { title: "Campo de Flores", subtitle: "Jardín de rosas, peonías y jazmín en flor" },
  amaderada: { title: "Bosque de Maderas Nobles", subtitle: "Cedro, sándalo, vetas y anillos de bosque" },
  fresca: { title: "Mar en Calma y Brisa", subtitle: "Olas marinas, espuma blanca y horizonte azulado" },
  citrica: { title: "Orangerie Mediterránea", subtitle: "Bergamota, mandarina soleada y hojas de azahar" },
  ambar: { title: "Dunas de Ámbar Dorado", subtitle: "Arenas cálidas, mirra y constelaciones orientales" },
  oud: { title: "Palacio de Oud y Resinas", subtitle: "Madera de agar, incienso ritual y arcos nocturnos" },
  gourmand: { title: "Salón de Vainilla y Miel", subtitle: "Orquídeas de vainilla, panales dorados y cacao" },
  especiada: { title: "Bazar de Especias Cálidas", subtitle: "Anís estrellado, hebras de azafrán y canela" },
  almizclada: { title: "Nubes de Algodón y Seda", subtitle: "Flores de algodón, té blanco y bruma empolvada" },
  cuero: { title: "Club de Tabaco y Cuero", subtitle: "Hojas de tabaco curado, maderas oscuras y humo" },
};

/**
 * Paletas reales por universo olfativo. El oro sigue siendo el trazo,
 * el color vive en baños de luz y rellenos translúcidos.
 */
export interface SceneryTone {
  skyTop: string;
  skyBottom: string;
  ground: string;
  deep: string;
  accent: string;
  /** Baño de color CSS para el fondo de página / hornacina. */
  wash: string;
}

export const SCENERY_TONES: Record<FamilyId, SceneryTone> = {
  floral: {
    skyTop: "#F7DFE6", skyBottom: "#EFD9CF", ground: "#8BAE78", deep: "#C96F89", accent: "#E4A6B7",
    wash: "radial-gradient(1200px 700px at 50% 12%, rgba(226,142,166,0.30), transparent 62%), radial-gradient(900px 600px at 50% 100%, rgba(139,174,120,0.28), transparent 68%)",
  },
  amaderada: {
    skyTop: "#E4E9D7", skyBottom: "#D8C39A", ground: "#7A5A34", deep: "#4A6B45", accent: "#A8803F",
    wash: "radial-gradient(1200px 700px at 50% 10%, rgba(105,139,91,0.25), transparent 60%), radial-gradient(900px 650px at 50% 100%, rgba(122,90,52,0.32), transparent 70%)",
  },
  fresca: {
    skyTop: "#CBE8EF", skyBottom: "#8CC9DD", ground: "#2D7FA5", deep: "#17618A", accent: "#59B4CC",
    wash: "radial-gradient(1200px 700px at 50% 8%, rgba(88,180,210,0.32), transparent 62%), radial-gradient(1000px 700px at 50% 100%, rgba(23,97,138,0.38), transparent 70%)",
  },
  citrica: {
    skyTop: "#FFF0BD", skyBottom: "#F8D982", ground: "#E39A28", deep: "#C8751A", accent: "#F2B93B",
    wash: "radial-gradient(1200px 700px at 50% 10%, rgba(250,205,75,0.38), transparent 62%), radial-gradient(900px 600px at 50% 100%, rgba(226,154,40,0.28), transparent 68%)",
  },
  ambar: {
    skyTop: "#FBDFA6", skyBottom: "#E9AE5C", ground: "#B0692C", deep: "#8A431B", accent: "#D99538",
    wash: "radial-gradient(1200px 700px at 50% 8%, rgba(233,174,92,0.40), transparent 62%), radial-gradient(950px 650px at 50% 100%, rgba(138,67,27,0.34), transparent 70%)",
  },
  oud: {
    skyTop: "#3A3150", skyBottom: "#241E35", ground: "#5E3B2C", deep: "#1B1630", accent: "#A77A45",
    wash: "radial-gradient(1200px 700px at 50% 8%, rgba(58,49,80,0.52), transparent 62%), radial-gradient(950px 650px at 50% 100%, rgba(94,59,44,0.42), transparent 70%)",
  },
  gourmand: {
    skyTop: "#F8E7C6", skyBottom: "#EBCDA0", ground: "#A46B3C", deep: "#7A4329", accent: "#D8A960",
    wash: "radial-gradient(1200px 700px at 50% 10%, rgba(232,194,133,0.38), transparent 62%), radial-gradient(900px 600px at 50% 100%, rgba(164,107,60,0.30), transparent 68%)",
  },
  especiada: {
    skyTop: "#F7D8AC", skyBottom: "#E8B173", ground: "#9C4A22", deep: "#7A2E1B", accent: "#D97A2B",
    wash: "radial-gradient(1200px 700px at 50% 10%, rgba(217,122,43,0.34), transparent 62%), radial-gradient(900px 600px at 50% 100%, rgba(122,46,27,0.32), transparent 68%)",
  },
  almizclada: {
    skyTop: "#EDECF5", skyBottom: "#DFE1EE", ground: "#B7AECB", deep: "#8E87AC", accent: "#D6CFE6",
    wash: "radial-gradient(1200px 700px at 50% 10%, rgba(200,196,224,0.34), transparent 62%), radial-gradient(900px 600px at 50% 100%, rgba(174,166,203,0.28), transparent 68%)",
  },
  cuero: {
    skyTop: "#D9C7A5", skyBottom: "#B99A70", ground: "#5C3D29", deep: "#3B271B", accent: "#98704A",
    wash: "radial-gradient(1200px 700px at 50% 10%, rgba(152,112,74,0.32), transparent 62%), radial-gradient(900px 600px at 50% 100%, rgba(59,39,27,0.34), transparent 68%)",
  },
};

/* ------------------------------------------------------------------ */
/* Escenografía interior de la hornacina (viewBox 0 0 300 400)         */
/* ------------------------------------------------------------------ */

export function NicheScenery({
  family,
  tone = "light",
  progress = ONE,
}: {
  family: FamilyId;
  tone?: Tone;
  progress?: MotionValue<number>;
}) {
  const uid = useId().replace(/:/g, "");
  const rootRef = useRef<SVGGElement>(null);
  const isLight = tone === "light";
  const t = SCENERY_TONES[family];
  const gold = isLight ? T.goldDim : T.goldline;
  const goldSoft = isLight ? T.oldgold : T.champagne;
  const dim = family === "oud" || family === "cuero";

  usePaletteVars(
    rootRef,
    { "--pine-fill": t.deep, "--pillar-fill": t.ground },
    [family]
  );

  return (
    <g ref={rootRef} className="hb-scenery" aria-hidden>
      <defs>
        <linearGradient id={`${uid}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={t.skyTop} stopOpacity={isLight ? "0.85" : "0.9"} />
          <stop offset="0.62" stopColor={t.skyBottom} stopOpacity={isLight ? "0.7" : "0.78"} />
          <stop offset="1" stopColor={t.ground} stopOpacity={isLight ? "0.34" : "0.45"} />
        </linearGradient>
        <linearGradient id={`${uid}-ground`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={t.ground} stopOpacity={isLight ? "0.52" : "0.6"} />
          <stop offset="1" stopColor={t.deep} stopOpacity={isLight ? "0.68" : "0.72"} />
        </linearGradient>
        <radialGradient id={`${uid}-halo`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor={t.accent} stopOpacity="0.85" />
          <stop offset="1" stopColor={t.accent} stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${uid}-shaft`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={T.lightPale} stopOpacity="0.55" />
          <stop offset="0.55" stopColor={T.lightPale} stopOpacity="0.16" />
          <stop offset="1" stopColor={T.lightPale} stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Baño de color real, siempre tras el trazo dorado */}
      <Fade progress={progress} range={[0.08, 0.55]}>
        <rect x="0" y="0" width="300" height="400" fill={`url(#${uid}-sky)`} />
        <path d="M0 300 Q75 270 150 296 Q225 320 300 286 V400 H0 Z" fill={`url(#${uid}-ground)`} />
        {dim && <rect x="0" y="0" width="300" height="400" fill="#1B1630" opacity="0.2" />}
      </Fade>

      {/* ======== MADERAS · bosque real de cedros y sándalo ======== */}
      {family === "amaderada" && (
        <g>
          <g id={`${uid}-pine-trunks`}>
            <Fade progress={progress} range={[0.22, 0.8]}>
              <path d="M36 372 V110 L68 90 V372 Z M232 372 V95 L264 115 V372 Z" fill="var(--pillar-fill)" opacity="0.5" />
              <path d="M72 372 V168 L96 156 V372 Z M204 372 V160 L228 172 V372 Z" fill="var(--pillar-fill)" opacity="0.42" />
            </Fade>
          </g>
          {["M46 370 C42 300 54 230 48 130", "M56 370 C62 290 50 220 58 110", "M244 370 C238 290 250 220 242 115", "M254 370 C260 300 248 230 254 130"].map((d, i) => (
            <DPath key={i} d={d} progress={progress} range={[0.2 + i * 0.05, 0.78]} stroke={gold} strokeWidth={0.8} strokeOpacity={0.85} />
          ))}
          {[22, 34, 46, 58].map((r, i) => (
            <DPath key={r} d={`M${150 - r} 118 A${r} ${r * 0.72} 0 1 1 ${150 + r} 118 A${r} ${r * 0.72} 0 1 1 ${150 - r} 118`} progress={progress} range={[0.25 + i * 0.07, 0.75]} stroke={gold} strokeWidth={0.75} strokeOpacity={0.75} />
          ))}
          <g id={`${uid}-pine-layers`} className="hb-pine-layer">
            {[
              { x: 64, y: 248, s: 1 }, { x: 95, y: 274, s: 0.8 },
              { x: 236, y: 248, s: 1 }, { x: 205, y: 274, s: 0.8 },
            ].map((tree, idx) => (
              <g key={idx} transform={`translate(${tree.x} ${tree.y}) scale(${tree.s})`}>
                <DPath
                  d="M0 0 L-22 36 H-10 L-26 68 H-12 L-30 102 H30 L12 68 H26 L10 36 H22 Z"
                  progress={progress}
                  range={[0.3 + idx * 0.06, 0.88]}
                  stroke={gold}
                  strokeWidth={0.95}
                  fill="var(--pine-fill)"
                  fillRange={[0.5, 0.92]}
                />
                <DPath d="M0 8 V122 M0 36 L-12 24 M0 36 L12 24 M0 68 L-16 52 M0 68 L16 52" progress={progress} range={[0.45, 0.95]} stroke={goldSoft} strokeWidth={0.7} />
              </g>
            ))}
          </g>
          {[56, 72, 88, 212, 228, 244].map((cx, i) => (
            <Fade key={cx} progress={progress} range={[0.5 + i * 0.04, 0.95]}>
              <circle cx={cx} cy={362} r={7} fill="var(--pillar-fill)" stroke={gold} strokeWidth={0.85} />
              <circle cx={cx} cy={362} r={3.4} fill="none" stroke={goldSoft} strokeWidth={0.6} />
            </Fade>
          ))}
          {/* copa alta del bosque */}
          <Fade progress={progress} range={[0.3, 0.95]}>
            <path d="M36 104 Q70 70 102 92 Q134 62 166 88 Q198 64 230 92 Q252 78 264 104 V30 H36 Z" fill="var(--pine-fill)" opacity="0.26" />
            <path d="M36 118 Q74 94 106 110 Q140 86 172 106 Q206 88 236 112 Q254 100 264 120" stroke={gold} strokeWidth={0.8} strokeOpacity={0.55} fill="none" />
          </Fade>
          {/* haces de luz entre los troncos: nacen en la copa y se disuelven en la penumbra */}
          <g opacity="0.6">
            <path d="M82 46 L118 46 L98 320 L64 320 Z" fill={`url(#${uid}-shaft)`} />
            <path d="M200 34 L232 34 L214 300 L188 300 Z" fill={`url(#${uid}-shaft)`} />
            <path d="M120 62 L132 62 L118 260 L108 260 Z" fill={`url(#${uid}-shaft)`} opacity="0.55" />
          </g>
        </g>
      )}

      {/* ======== FLORAL · campo de flores con verde y rosa ======== */}
      {family === "floral" && (
        <g>
          <Fade progress={progress} range={[0.22, 0.8]}>
            <path d="M36 372 V298 Q92 276 150 296 Q208 314 264 288 V372 Z" fill="#8BAE78" opacity="0.5" />
            <path d="M36 372 V324 Q104 304 166 322 Q220 338 264 316 V372 Z" fill="#6E9660" opacity="0.45" />
          </Fade>
          <DPath d="M36 298 Q92 276 150 296 Q208 314 264 288" progress={progress} range={[0.2, 0.75]} stroke={gold} strokeWidth={0.95} />
          {[
            { x: 54, h: 218 }, { x: 78, h: 242 }, { x: 102, h: 266 }, { x: 126, h: 282 },
            { x: 174, h: 282 }, { x: 198, h: 266 }, { x: 222, h: 242 }, { x: 246, h: 218 },
          ].map((st, idx) => (
            <g key={idx} className="hb-sway" style={{ ["--dur" as string]: `${5.5 + (idx % 4) * 0.8}s`, ["--del" as string]: `${idx * -0.6}s` }}>
              <DPath d={`M${st.x} 372 Q${st.x + (idx % 2 ? 8 : -8)} ${(372 + st.h) / 2} ${st.x} ${st.h}`} progress={progress} range={[0.2 + idx * 0.04, 0.78]} stroke={T.foliage} strokeWidth={1.05} />
              <Fade progress={progress} range={[0.45 + idx * 0.04, 0.95]}>
                <g transform={`translate(${st.x} ${st.h})`}>
                  {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
                    <path key={a} transform={`rotate(${a})`} d="M0 0 C-4 -6 -4 -14 0 -18 C4 -14 4 -6 0 0 Z" fill={idx % 3 === 0 ? "#D97394" : idx % 3 === 1 ? "#F2B7C6" : "#F5E5D2"} stroke={gold} strokeWidth={0.6} />
                  ))}
                  <circle cx="0" cy="0" r="3.4" fill={T.champagne} stroke={gold} strokeWidth={0.55} />
                </g>
              </Fade>
            </g>
          ))}
          {[68, 112, 150, 188, 232].map((px, i) => (
            <Fade key={px} progress={progress} range={[0.55 + i * 0.05, 1]}>
              <path d={`M${px} ${122 - (i % 2) * 24} C${px + 5} ${116 - (i % 2) * 24} ${px + 5} ${128 - (i % 2) * 24} ${px} ${134 - (i % 2) * 24} C${px - 5} ${128 - (i % 2) * 24} ${px - 5} ${116 - (i % 2) * 24} ${px} ${122 - (i % 2) * 24} Z`} fill="#E7A0B4" stroke={gold} strokeWidth={0.6} />
            </Fade>
          ))}
          {/* bokeh de luz entre las flores */}
          <Fade progress={progress} range={[0.4, 1]}>
            <g opacity="0.5">
              <circle cx="96" cy="168" r="26" fill={`url(#${uid}-halo)`} />
              <circle cx="204" cy="150" r="20" fill={`url(#${uid}-halo)`} />
              <circle cx="150" cy="196" r="16" fill={`url(#${uid}-halo)`} />
            </g>
          </Fade>
          {/* enredadera que enmarca el arco */}
          <Fade progress={progress} range={[0.35, 0.95]}>
            <path d="M46 372 C36 332 54 300 46 264 C40 234 54 208 48 182" stroke={T.foliage} strokeWidth={1} fill="none" strokeOpacity={0.9} />
            <path d="M254 372 C264 332 246 300 254 264 C260 234 246 208 252 182" stroke={T.foliage} strokeWidth={1} fill="none" strokeOpacity={0.9} />
            {[
              [44, 340, -34], [50, 306, 28], [44, 272, -30], [50, 240, 26], [46, 208, -28],
              [256, 340, 34], [250, 306, -28], [256, 272, 30], [250, 240, -26], [254, 208, 28],
            ].map(([x, y, rot], i) => (
              <path key={i} transform={`translate(${x} ${y}) rotate(${rot})`} d="M0 0 C6 -4 12 -4 16 0 C12 5 6 5 0 0 Z" fill="#8BAE78" stroke={gold} strokeWidth={0.45} strokeOpacity={0.7} />
            ))}
          </Fade>
        </g>
      )}

      {/* ======== ACUÁTICO · mar azul real, espuma blanca ======== */}
      {family === "fresca" && (
        <g>
          <Fade progress={progress} range={[0.18, 0.72]}>
            <circle cx="150" cy="240" r="58" fill={`url(#${uid}-halo)`} opacity="0.6" />
            <circle cx="150" cy="240" r="42" fill="#FFE9A8" opacity="0.75" />
            <path d="M36 258 H264 V372 H36 Z" fill="#2D7FA5" opacity="0.72" />
            <path d="M36 320 Q100 306 164 320 Q222 334 264 316 V372 H36 Z" fill="#17618A" opacity="0.55" />
          </Fade>
          <DPath d="M36 258 H264" progress={progress} range={[0.2, 0.7]} stroke={gold} strokeWidth={1} />
          {[268, 278, 288].map((y, i) => (
            <DPath key={y} d={`M${112 + i * 7} ${y} H${188 - i * 7}`} progress={progress} range={[0.3 + i * 0.06, 0.85]} stroke="#FFE9A8" strokeWidth={1} strokeOpacity={0.85} />
          ))}
          {[304, 324, 344, 364].map((rowY, rIdx) => (
            <g key={rowY}>
              {[48, 88, 128, 168, 208, 248].map((wx, cIdx) => {
                const cx = wx + (rIdx % 2) * 20 - 10;
                return (
                  <g key={cIdx}>
                    <DPath
                      d={`M${cx - 22} ${rowY} A22 15 0 0 1 ${cx + 22} ${rowY}`}
                      progress={progress}
                      range={[0.25 + rIdx * 0.07 + cIdx * 0.02, 0.9]}
                      stroke="#D9F1F6"
                      strokeWidth={0.95}
                      fill="#59B4CC"
                      fillRange={[0.5, 0.95]}
                    />
                    <DPath d={`M${cx - 13} ${rowY + 3} A13 8 0 0 1 ${cx + 13} ${rowY + 3}`} progress={progress} range={[0.35 + rIdx * 0.07, 0.95]} stroke="#EAF8FA" strokeWidth={0.6} />
                  </g>
                );
              })}
            </g>
          ))}
          <DPath d="M48 134 C88 118 124 146 168 128 C198 116 228 126 252 118" progress={progress} range={[0.3, 0.85]} stroke="#17618A" strokeWidth={0.9} strokeOpacity={0.7} />
          <DPath d="M56 158 C96 144 134 168 178 152 C208 140 232 148 248 142" progress={progress} range={[0.38, 0.9]} stroke="#59B4CC" strokeWidth={0.75} strokeOpacity={0.8} />
          {[68, 114, 186, 232].map((px, i) => (
            <Fade key={px} progress={progress} range={[0.55 + i * 0.06, 1]}>
              <circle cx={px} cy={292 - (i % 2) * 12} r={2.6} fill="#FFFFFF" />
            </Fade>
          ))}
          {/* columna de reflejo solar sobre el agua */}
          <Fade progress={progress} range={[0.4, 1]}>
            <g stroke="#FFE9A8" strokeWidth={0.9} strokeLinecap="round" opacity="0.75">
              {[264, 276, 288, 302, 316, 332, 350].map((y, i) => {
                const w = 10 + i * 2.6;
                return <path key={y} d={`M${150 - w} ${y} H${150 + w}`} strokeOpacity={0.8 - i * 0.07} />;
              })}
            </g>
          </Fade>
          {/* velero lejano y aves */}
          <Fade progress={progress} range={[0.45, 1]}>
            <g stroke="#17618A" strokeWidth={0.9} fill="#17618A" fillOpacity="0.55">
              <path d="M92 252 L92 234 L104 250 Z" />
              <path d="M90 253 H106 L102 257 H94 Z" />
            </g>
            <g stroke="#2D7FA5" strokeWidth={0.8} fill="none" strokeLinecap="round">
              <path d="M196 112 q4 -4 8 0 q4 -4 8 0" />
              <path d="M214 128 q3 -3 6 0 q3 -3 6 0" />
            </g>
          </Fade>
        </g>
      )}

      {/* ======== CÍTRICO · naranjas y bergamota reales, verde hoja ======== */}
      {family === "citrica" && (
        <g>
          {[
            { cx: 74, cy: 298, r: 32 }, { cx: 226, cy: 298, r: 32 }, { cx: 150, cy: 96, r: 26 },
          ].map((c, idx) => (
            <g key={idx}>
              <Fade progress={progress} range={[0.28 + idx * 0.07, 0.82]}>
                <circle cx={c.cx} cy={c.cy} r={c.r} fill={idx === 2 ? "#F6D453" : "#F2A32B"} opacity="0.85" />
                <circle cx={c.cx} cy={c.cy} r={c.r * 0.84} fill="#FFE9A3" opacity="0.7" />
              </Fade>
              <DPath d={`M${c.cx - c.r} ${c.cy} A${c.r} ${c.r} 0 1 1 ${c.cx + c.r} ${c.cy} A${c.r} ${c.r} 0 1 1 ${c.cx - c.r} ${c.cy}`} progress={progress} range={[0.2 + idx * 0.08, 0.78]} stroke={gold} strokeWidth={1} />
              {[0, 45, 90, 135].map((a) => {
                const rad = (a * Math.PI) / 180;
                const dx = Math.cos(rad) * c.r * 0.78;
                const dy = Math.sin(rad) * c.r * 0.78;
                return <DPath key={a} d={`M${(c.cx - dx).toFixed(1)} ${(c.cy - dy).toFixed(1)} L${(c.cx + dx).toFixed(1)} ${(c.cy + dy).toFixed(1)}`} progress={progress} range={[0.35, 0.9]} stroke="#FFF3C4" strokeWidth={0.85} />;
              })}
            </g>
          ))}
          <Fade progress={progress} range={[0.35, 0.9]}>
            <path d="M36 210 Q84 226 116 196 M68 214 C62 190 84 186 88 206 Z M264 210 Q216 226 184 196 M232 214 C238 190 216 186 212 206 Z" fill={T.foliage} opacity="0.8" stroke={gold} strokeWidth={0.8} />
            <path d="M36 352 Q150 326 264 352" fill="none" stroke={gold} strokeWidth={0.9} />
          </Fade>
          {[52, 92, 208, 248].map((px, i) => (
            <Fade key={px} progress={progress} range={[0.55 + i * 0.05, 1]}>
              <circle cx={px} cy={250 - (i % 2) * 30} r={4} fill="#FFF6CF" stroke={gold} strokeWidth={0.6} />
            </Fade>
          ))}
          {/* halo cálido tras la naranja del sol */}
          <Fade progress={progress} range={[0.3, 0.9]}>
            <circle cx="150" cy="96" r="54" fill={`url(#${uid}-halo)`} opacity="0.55" />
          </Fade>
          {/* pérgola de hojas sobre la escena */}
          <Fade progress={progress} range={[0.3, 0.95]}>
            <path d="M36 170 Q92 150 150 162 Q208 174 264 152" stroke={T.foliage} strokeWidth={1.1} fill="none" />
            {[
              [52, 170, -24], [76, 164, 18], [104, 160, -20], [132, 160, 16],
              [168, 164, -16], [196, 168, 22], [224, 166, -18], [248, 158, 20],
            ].map(([x, y, rot], i) => (
              <g key={i} transform={`translate(${x} ${y}) rotate(${rot})`}>
                <path d="M0 0 C-3 6 -8 8 -14 6 C-8 2 -4 0 0 0 Z" fill={T.foliage} stroke={gold} strokeWidth={0.45} strokeOpacity={0.7} />
              </g>
            ))}
            {[
              [66, 170], [118, 160], [182, 164], [234, 166],
            ].map(([x, y], i) => (
              <g key={i} transform={`translate(${x} ${y})`}>
                <path d="M0 0 V14" stroke={T.foliage} strokeWidth={0.6} />
                <circle cx="0" cy="18" r="3.6" fill={i % 2 ? "#FFF6CF" : "#F6D453"} stroke={gold} strokeWidth={0.5} />
              </g>
            ))}
          </Fade>
        </g>
      )}

      {/* ======== ÁMBAR · dunas cobrizas, sol y caravana ======== */}
      {family === "ambar" && (
        <g>
          <Fade progress={progress} range={[0.18, 0.75]}>
            <circle cx="150" cy="196" r="62" fill={`url(#${uid}-halo)`} opacity="0.7" />
            <circle cx="150" cy="196" r="36" fill="#F7CE70" opacity="0.85" />
            <path d="M36 372 V304 Q98 268 156 300 Q212 330 264 286 V372 Z" fill="#C97B32" opacity="0.72" />
            <path d="M36 372 V336 Q108 308 174 332 Q224 350 264 322 V372 Z" fill="#A85D28" opacity="0.65" />
          </Fade>
          <DPath d="M36 304 Q98 268 156 300 Q212 330 264 286" progress={progress} range={[0.2, 0.78]} stroke={gold} strokeWidth={1} />
          <DPath d="M36 336 Q108 308 174 332 Q224 350 264 322" progress={progress} range={[0.32, 0.86]} stroke={goldSoft} strokeWidth={0.85} />
          {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
            <DPath key={i} d={`M${150 - 43} ${196} A43 ${43} 0 0 1 ${150 + 43} 196`} progress={progress} range={[0.25 + i * 0.04, 0.75]} stroke={T.lightCream} strokeWidth={0.65} strokeOpacity={0.4} transform={`rotate(${i * 22.5} 150 196)`} />
          ))}
          <DPath d="M84 316 L96 296 L108 316 M192 316 L204 296 L216 316" progress={progress} range={[0.4, 0.9]} stroke="#7A3C1B" strokeWidth={1.1} />
          {[74, 226].map((px, i) => (
            <Fade key={px} progress={progress} range={[0.5 + i * 0.07, 0.95]}>
              <path d={`M${px} 152 L${px + 9} 152 L${px + 14} 157 L${px + 9} 162 L${px} 162 L${px - 5} 157 Z`} fill={T.lightCream} stroke={gold} strokeWidth={0.7} />
            </Fade>
          ))}
          {/* olas de calor sobre las dunas */}
          <g className="hb-shimmer" style={{ ["--dur" as string]: "6.5s" }} opacity="0.4">
            <path d="M60 250 Q110 240 160 250 T260 250" stroke={T.lightCream} strokeWidth={0.8} fill="none" strokeOpacity={0.6} />
            <path d="M70 330 Q120 320 170 330 T270 330" stroke="#F7CE70" strokeWidth={0.7} fill="none" strokeOpacity={0.5} />
          </g>
          {/* constelación oriental */}
          <Fade progress={progress} range={[0.5, 1]}>
            <g stroke={T.lightCream} strokeWidth={0.5} strokeOpacity={0.45} fill="none">
              <path d="M78 150 L112 128 L144 142 L176 120 L204 134 L228 150" />
            </g>
            {[
              [78, 150], [112, 128], [144, 142], [176, 120], [204, 134], [228, 150],
            ].map(([x, y], i) => (
              <path key={i} d={`M${x} ${y - 3} L${x + 3} ${y} L${x} ${y + 3} L${x - 3} ${y} Z`} fill={T.lightCream} opacity={0.75} />
            ))}
          </Fade>
          {/* palmeras del oasis */}
          <Fade progress={progress} range={[0.42, 0.95]}>
            <g stroke="#7A3C1B" strokeWidth={1.1} fill="none" strokeLinecap="round">
              <path d="M62 344 C66 320 60 302 64 286" />
              <path d="M64 286 C50 278 42 282 34 290 M64 286 C60 272 50 268 42 268 M64 286 C74 274 84 272 92 276 M64 286 C78 280 86 286 92 294" />
              <path d="M238 348 C234 324 240 306 236 290" />
              <path d="M236 290 C222 282 214 286 206 294 M236 290 C232 276 222 272 214 272 M236 290 C246 278 256 276 264 280 M236 290 C250 284 258 290 264 298" />
            </g>
          </Fade>
          {/* ondas de arena */}
          <g stroke={T.lightCream} strokeWidth={0.55} fill="none" opacity="0.4">
            <path d="M48 356 Q104 344 160 356 T252 354" />
            <path d="M64 366 Q116 356 168 366 T240 364" />
          </g>
        </g>
      )}

      {/* ======== OUD · bóveda índigo, celosía y humo de resina ======== */}
      {family === "oud" && (
        <g>
          <Fade progress={progress} range={[0.18, 0.75]}>
            <path d="M36 372 V190 A114 114 0 0 1 264 190 V372 Z" fill="#2A2342" opacity="0.72" />
            <path d="M54 372 V196 A96 96 0 0 1 246 196 V372 Z" fill="#3A3150" opacity="0.7" />
          </Fade>
          <DPath d="M54 372 V196 A96 96 0 0 1 246 196 V372" progress={progress} range={[0.2, 0.8]} stroke={gold} strokeWidth={1} />
          <DPath d="M72 372 V206 A78 78 0 0 1 228 206 V372" progress={progress} range={[0.28, 0.86]} stroke={goldSoft} strokeWidth={0.75} />
          {/* celosía de rombos */}
          {[120, 148, 176, 204].map((cy, ri) =>
            [96, 128, 160, 192].map((cx, ci) => (
              <Fade key={`${cy}-${cx}`} progress={progress} range={[0.35 + (ri + ci) * 0.04, 0.95]}>
                <path d={`M${cx} ${cy - 10} L${cx + 8} ${cy} L${cx} ${cy + 10} L${cx - 8} ${cy} Z`} fill="none" stroke="#C9A45A" strokeWidth={0.55} strokeOpacity={0.6} />
              </Fade>
            ))
          )}
          {/* lámpara / cristal de resina */}
          <Fade progress={progress} range={[0.5, 0.95]}>
            <path d="M150 232 L164 252 L156 276 H144 L136 252 Z" fill="#E0B45C" opacity="0.75" stroke={gold} strokeWidth={0.85} />
            <circle cx="150" cy="258" r="7" fill={T.lightCream} opacity="0.85" />
          </Fade>
          {/* volutas de incienso en violeta humo */}
          <DPath d="M78 344 C64 300 94 278 78 240 C64 206 90 186 78 160" progress={progress} range={[0.32, 0.9]} stroke="#B49AD0" strokeWidth={0.9} strokeOpacity={0.8} />
          <DPath d="M222 344 C236 300 206 278 222 240 C236 206 210 186 222 160" progress={progress} range={[0.32, 0.9]} stroke="#B49AD0" strokeWidth={0.9} strokeOpacity={0.8} />
          {[92, 208].map((px, i) => (
            <Fade key={px} progress={progress} range={[0.55 + i * 0.08, 1]}>
              <path d={`M${px} 318 l5 5 l-5 5 l-5 -5 Z`} fill="#D9B9E8" stroke={gold} strokeWidth={0.6} />
            </Fade>
          ))}
          {/* lucernas colgantes */}
          <Fade progress={progress} range={[0.45, 1]}>
            <g stroke={gold} fill="none">
              <path d="M150 20 V52" strokeWidth={0.6} />
              <path d="M138 52 H162 L156 70 H144 Z" fill="#E0B45C" fillOpacity="0.8" strokeWidth={0.8} />
              <circle cx="150" cy="61" r="4" fill={T.lightCream} />
              <path d="M96 66 V88 M204 66 V88" strokeWidth={0.5} strokeOpacity={0.8} />
              <path d="M88 88 H104 L100 100 H92 Z M196 88 H212 L208 100 H200 Z" fill="#A77A45" fillOpacity="0.75" strokeWidth={0.65} />
            </g>
            <circle cx="150" cy="61" r="16" fill={`url(#${uid}-halo)`} opacity="0.5" />
          </Fade>
          {/* bóveda estrellada */}
          <Fade progress={progress} range={[0.55, 1]}>
            {[
              [78, 150], [112, 126], [150, 116], [188, 126], [222, 150], [96, 178], [204, 178],
            ].map(([x, y], i) => (
              <path key={i} d={`M${x} ${y - 2.6} Q${x + 0.5} ${y - 0.5} ${x + 2.6} ${y} Q${x + 0.5} ${y + 0.5} ${x} ${y + 2.6} Q${x - 0.5} ${y + 0.5} ${x - 2.6} ${y} Q${x - 0.5} ${y - 0.5} ${x} ${y - 2.6} Z`} fill="#D9B9E8" opacity={0.6} />
            ))}
          </Fade>
        </g>
      )}

      {/* ======== OTRAS FAMILIAS · cada una con su propia atmósfera ======== */}
      {(family === "gourmand" || family === "especiada" || family === "almizclada" || family === "cuero") && (
        <g>
          <Fade progress={progress} range={[0.2, 0.78]}>
            <path d="M36 372 V300 Q100 270 160 300 Q216 326 264 292 V372 Z" fill={t.accent} opacity="0.5" />
            <path d="M36 372 V334 Q110 308 176 334 Q226 350 264 324 V372 Z" fill={t.deep} opacity="0.45" />
          </Fade>
          <DPath d="M36 300 Q100 270 160 300 Q216 326 264 292" progress={progress} range={[0.22, 0.8]} stroke={gold} strokeWidth={0.95} />

          {family === "gourmand" && (
            <>
              {[70, 100, 130, 170, 200, 230].map((cx, i) => (
                <Fade key={cx} progress={progress} range={[0.4 + i * 0.05, 0.95]}>
                  <path d={`M${cx} ${168 + (i % 2) * 18} l9 0 l4 8 l-4 8 l-9 0 l-4 -8 Z`} fill="#E7B85C" stroke={gold} strokeWidth={0.65} />
                </Fade>
              ))}
              <DPath d="M60 240 C90 220 112 246 140 226 M160 226 C188 246 210 220 240 240" progress={progress} range={[0.35, 0.9]} stroke="#7A4329" strokeWidth={0.9} />
              <Fade progress={progress} range={[0.45, 0.95]}>
                <g transform="translate(78 318)">
                  <path d="M-17 0 A17 11 0 0 1 17 0 Z" fill="#F2B7C6" stroke={gold} strokeWidth={0.7} />
                  <path d="M-17 3 A17 11 0 0 0 17 3 Z" fill="#E7A0B4" stroke={gold} strokeWidth={0.7} />
                  <rect x="-16" y="0" width="32" height="3" fill={T.lightPale} stroke={gold} strokeWidth={0.5} />
                </g>
                <path d="M196 326 C210 306 224 300 238 304" stroke="#7A4329" strokeWidth={2.6} strokeLinecap="round" fill="none" />
                <path d="M198 328 C212 310 224 304 236 308" stroke="#B0692C" strokeWidth={0.8} fill="none" />
              </Fade>
            </>
          )}
          {family === "especiada" && (
            <>
              {[76, 150, 224].map((cx, i) => (
                <Fade key={cx} progress={progress} range={[0.4 + i * 0.08, 0.95]}>
                  <g transform={`translate(${cx} ${168 + (i % 2) * 22})`}>
                    {[0, 45, 90, 135].map((a) => (
                      <path key={a} transform={`rotate(${a})`} d="M0 -16 C4 -8 4 8 0 16 C-4 8 -4 -8 0 -16 Z" fill="#B35422" stroke={gold} strokeWidth={0.6} />
                    ))}
                    <circle cx="0" cy="0" r="3.5" fill="#F2C45A" />
                  </g>
                </Fade>
              ))}
              <DPath d="M54 250 C86 230 108 258 140 238 M160 238 C192 258 214 230 246 250" progress={progress} range={[0.35, 0.9]} stroke="#D97A2B" strokeWidth={1} />
              <Fade progress={progress} range={[0.45, 0.95]}>
                <g stroke="#7A2E1B" fill="#9C4A22" strokeWidth={0.7}>
                  <g transform="translate(104 318) rotate(-12)">
                    <rect x="-26" y="-6" width="52" height="12" rx="6" />
                    <path d="M-14 -6 V6 M0 -6 V6 M14 -6 V6" stroke="#5C2416" strokeWidth={0.6} />
                  </g>
                  <g transform="translate(196 324) rotate(10)">
                    <rect x="-22" y="-5" width="44" height="10" rx="5" />
                    <path d="M-10 -5 V5 M4 -5 V5" stroke="#5C2416" strokeWidth={0.6} />
                  </g>
                </g>
                <g stroke="#E8A93B" strokeWidth={0.8} strokeLinecap="round" fill="none">
                  <path d="M150 300 C156 288 150 280 158 270" />
                  <path d="M156 304 C164 294 160 284 168 276" />
                  <path d="M144 306 C150 296 144 288 152 280" />
                </g>
              </Fade>
            </>
          )}
          {family === "almizclada" && (
            <>
              {[72, 150, 228].map((cx, i) => (
                <Fade key={cx} progress={progress} range={[0.38 + i * 0.08, 0.95]}>
                  <path d={`M${cx - 26} ${190 + (i % 2) * 28} q4 -20 22 -18 q10 -12 22 0 q18 -2 18 16 q-8 10 -30 8 q-22 4 -32 -6 Z`} fill="#FFFFFF" opacity="0.72" stroke="#B7AECB" strokeWidth={0.8} />
                </Fade>
              ))}
              <DPath d="M50 264 C90 248 120 274 158 258 C196 242 226 268 250 252" progress={progress} range={[0.38, 0.9]} stroke="#8E87AC" strokeWidth={0.85} />
              <Fade progress={progress} range={[0.42, 0.95]}>
                {[
                  [86, 300], [150, 316], [214, 300],
                ].map(([x, y], i) => (
                  <g key={i} stroke="#8E87AC" strokeWidth={0.8} fill="none">
                    <path d={`M${x} 372 C${x - 4} ${y + 34} ${x + 4} ${y + 20} ${x} ${y}`} />
                    <path d={`M${x} ${y} C${x - 12} ${y - 6} ${x - 16} ${y + 6} ${x - 8} ${y + 12} M${x} ${y} C${x + 12} ${y - 6} ${x + 16} ${y + 6} ${x + 8} ${y + 12} M${x} ${y} C${x - 8} ${y - 14} ${x + 8} ${y - 14} ${x} ${y - 4}`} />
                    <circle cx={x} cy={y + 4} r={11} fill="#FFFFFF" fillOpacity="0.85" stroke="#D6CFE6" strokeWidth={0.6} />
                  </g>
                ))}
                <circle cx="70" cy="230" r="30" fill={`url(#${uid}-halo)`} opacity="0.35" />
                <circle cx="230" cy="214" r="24" fill={`url(#${uid}-halo)`} opacity="0.3" />
              </Fade>
            </>
          )}
          {family === "cuero" && (
            <>
              <Fade progress={progress} range={[0.35, 0.9]}>
                <path d="M64 210 C90 176 130 178 150 212 C130 248 90 246 64 210 Z" fill="#7A5230" opacity="0.82" stroke={gold} strokeWidth={0.85} />
                <path d="M236 210 C210 176 170 178 150 212 C170 248 210 246 236 210 Z" fill="#7A5230" opacity="0.82" stroke={gold} strokeWidth={0.85} />
                <path d="M150 190 V240" stroke={gold} strokeWidth={0.8} />
              </Fade>
              <DPath d="M76 330 C62 294 92 270 78 236 M224 330 C238 294 208 270 222 236" progress={progress} range={[0.35, 0.9]} stroke="#B99A70" strokeWidth={0.85} />
              <Fade progress={progress} range={[0.42, 0.95]}>
                <g transform="translate(150 320)" stroke={gold} strokeWidth={0.75} fill="#8A5A34">
                  <path d="M-34 0 C-34 -10 -20 -12 -8 -12 H20 C30 -12 34 -6 34 0 C34 6 30 12 20 12 H-8 C-20 12 -34 10 -34 0 Z" />
                  <ellipse cx="-34" cy="0" rx="6" ry="12" fill="#5C3D29" />
                  <path d="M-20 -10 V10 M-4 -11 V11 M12 -10 V10" stroke="#5C3D29" strokeWidth={0.6} />
                </g>
                <g stroke="#B99A70" strokeWidth={0.9} fill="none" strokeLinecap="round">
                  <path d="M88 300 C96 280 84 266 92 250" strokeOpacity={0.75} />
                  <path d="M212 302 C204 282 216 268 208 252" strokeOpacity={0.75} />
                </g>
                <path d="M206 318 C224 306 236 312 244 300 C252 288 244 280 232 284 C220 288 224 302 210 306 Z" fill="#5C3D29" stroke={gold} strokeWidth={0.6} opacity="0.9" />
              </Fade>
            </>
          )}
        </g>
      )}

      {/* Partículas ambientales vivas de la familia (dentro del clip del arco) */}
      <AmbientParticles family={family} width={300} height={400} seed={seedFor(family)} density={0.85} />
    </g>
  );
}

/* ------------------------------------------------------------------ */
/* Fresco panorámico de fondo (viewBox 0 0 1440 720)                    */
/* ------------------------------------------------------------------ */

export function BackdropScenery({ family, className }: { family: FamilyId; className?: string }) {
  const uid = useId().replace(/:/g, "");
  const svgRef = useRef<SVGSVGElement>(null);
  const t = SCENERY_TONES[family];

  usePaletteVars(
    svgRef,
    {
      "--pine-fill": t.deep,
      "--pillar-fill": t.ground,
      "--layer-back": t.accent,
      "--layer-mid": t.ground,
      "--layer-front": t.deep,
      "--glow-fill": t.skyTop,
    },
    [family]
  );

  // Parallax sutil por capas siguiendo el puntero (profundidad espacial del
  // fresco). Vanilla + rAF con inercia: se detiene solo cuando el movimiento
  // se asienta y no hace nada con prefers-reduced-motion.
  useEffect(() => {
    const svg = svgRef.current;
    if (!svg || prefersReducedMotion()) return;
    const layers = [
      { els: Array.from(svg.querySelectorAll<SVGGraphicsElement>(".hb-layer-back")), distance: 2 },
      { els: Array.from(svg.querySelectorAll<SVGGraphicsElement>(".hb-layer-mid")), distance: 5 },
      { els: Array.from(svg.querySelectorAll<SVGGraphicsElement>(".hb-layer-front")), distance: 9 },
      { els: Array.from(svg.querySelectorAll<SVGGraphicsElement>(".hb-pine-layer")), distance: 7 },
      { els: Array.from(svg.querySelectorAll<SVGGraphicsElement>(".hb-vertical-pillar")), distance: -10 },
      { els: Array.from(svg.querySelectorAll<SVGGraphicsElement>(".hb-arches")), distance: -4 },
    ].filter((layer) => layer.els.length > 0);
    if (!layers.length) return;

    let target = 0;
    let current = 0;
    let raf = 0;
    let running = false;
    const tick = () => {
      current += (target - current) * 0.09;
      for (const layer of layers) {
        const y = (current * layer.distance).toFixed(2);
        for (const el of layer.els) el.style.transform = `translateY(${y}px)`;
      }
      raf = Math.abs(target - current) > 0.002 ? requestAnimationFrame(tick) : 0;
      if (!raf) running = false;
    };
    const onMove = (e: PointerEvent) => {
      target = (e.clientY / window.innerHeight - 0.5) * 2;
      if (!running) {
        running = true;
        raf = requestAnimationFrame(tick);
      }
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      if (raf) cancelAnimationFrame(raf);
      for (const layer of layers) for (const el of layer.els) el.style.transform = "";
    };
  }, [family]);

  return (
    <svg ref={svgRef} viewBox="0 0 1440 720" preserveAspectRatio="xMidYMid slice" className={cn("hb-scenery pointer-events-none block h-full w-full", className)} fill="none" aria-hidden>
      <defs>
        <linearGradient id={`${uid}-wash`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={t.skyTop} stopOpacity="0.42" />
          <stop offset="0.55" stopColor={t.skyBottom} stopOpacity="0.3" />
          <stop offset="1" stopColor={t.ground} stopOpacity="0.4" />
        </linearGradient>
        <linearGradient id={`${uid}-sil`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={t.accent} stopOpacity="0.32" />
          <stop offset="1" stopColor={t.deep} stopOpacity="0.46" />
        </linearGradient>
        <radialGradient id={`${uid}-vig`} cx="0.5" cy="0.42" r="0.75">
          <stop offset="0" stopColor={t.deep} stopOpacity="0" />
          <stop offset="0.62" stopColor={t.deep} stopOpacity="0.05" />
          <stop offset="1" stopColor={t.deep} stopOpacity="0.3" />
        </radialGradient>
      </defs>

      {/* baño de color real de la familia olfativa */}
      <rect x="0" y="0" width="1440" height="720" fill={`url(#${uid}-wash)`} />

      {/* -------- Maderas: cedros escalonados, vetas y anillos -------- */}
      {family === "amaderada" && (
        <g opacity="0.75">
          <g id={`${uid}-vertical-pillars`} className="hb-vertical-pillar" stroke="var(--pillar-fill)" strokeWidth="1.1">
            {[55, 125, 200, 280, 1160, 1240, 1315, 1385].map((x, i) => (
              <g key={x}>
                <path d={`M${x - 20} 720 V${130 + (i % 3) * 45} L${x} ${96 + (i % 3) * 45} L${x + 20} ${130 + (i % 3) * 45} V720 Z`} fill="var(--pillar-fill)" fillOpacity="0.32" />
                <path d={`M${x - 7} 720 C${x - 16} 520 ${x + 12} 360 ${x - 4} ${140 + (i % 3) * 45}`} strokeOpacity="0.8" />
                <path d={`M${x + 7} 720 C${x + 16} 520 ${x - 12} 360 ${x + 4} ${140 + (i % 3) * 45}`} strokeWidth="0.55" strokeOpacity="0.45" />
              </g>
            ))}
          </g>
          <g id={`${uid}-pillar-caps`} fill="var(--pillar-fill)" fillOpacity="0.4" stroke={T.oldgold} strokeWidth="0.7">
            {[55, 200, 1240, 1385].map((x, i) => (
              <path key={x} d={`M${x - 30} ${132 + (i % 2) * 45} L${x} ${90 + (i % 2) * 45} L${x + 30} ${132 + (i % 2) * 45} Z`} />
            ))}
          </g>
          <g id={`${uid}-tree-rings`} className="hb-layer-back" stroke={T.oldgold} strokeWidth="0.7">
            {[42, 68, 96, 126].map((r) => (
              <g key={r}>
                <circle cx="195" cy="330" r={r} strokeOpacity="0.5" />
                <circle cx="1245" cy="330" r={r} strokeOpacity="0.5" />
                <circle cx="195" cy="330" r={r - 9} strokeWidth="0.55" strokeDasharray="2 7" strokeOpacity="0.35" />
                <circle cx="1245" cy="330" r={r - 9} strokeWidth="0.55" strokeDasharray="2 7" strokeOpacity="0.35" />
              </g>
            ))}
          </g>
          <g id={`${uid}-pine-layers`} className="hb-pine-layer" stroke={T.oldgold} strokeWidth="0.85">
            {[330, 415, 1025, 1110].map((tx, idx) => (
              <g key={tx}>
                <path d={`M${tx} ${390 + (idx % 2) * 35} L${tx - 42} 500 H${tx - 20} L${tx - 54} 605 H${tx - 24} L${tx - 64} 720 H${tx + 64} L${tx + 24} 605 H${tx + 54} L${tx + 20} 500 H${tx + 42} Z`} fill="var(--pine-fill)" fillOpacity="0.34" />
                <path d={`M${tx} ${410 + (idx % 2) * 35} V720 M${tx - 34} ${520 + (idx % 2) * 35} H${tx + 34} M${tx - 46} ${620 + (idx % 2) * 35} H${tx + 46}`} strokeWidth="0.55" strokeOpacity="0.55" />
              </g>
            ))}
          </g>
          <path id={`${uid}-forest-floor`} d="M0 700 H1440" stroke={T.oldgold} strokeWidth="0.6" strokeOpacity="0.5" />
        </g>
      )}

      {/* -------- Floral: praderas en eco y corolas en filigrana -------- */}
      {family === "floral" && (
        <g opacity="0.78">
          <g id={`${uid}-floral-fields`} className="hb-layer-back">
            <path d="M0 610 Q240 550 480 595 T960 585 T1440 605 V720 H0 Z" fill="var(--layer-mid)" fillOpacity="0.35" stroke={T.oldgold} strokeWidth="1" />
            <path d="M0 660 Q260 610 520 648 T1040 638 T1440 656 V720 H0 Z" fill="var(--layer-front)" fillOpacity="0.18" stroke={T.oldgold} strokeWidth="0.55" strokeOpacity="0.65" />
            <path d="M0 590 Q240 530 480 575 T960 565 T1440 585" stroke={T.oldgold} strokeWidth="0.55" strokeOpacity="0.5" />
          </g>
          <g id={`${uid}-floral-stems`} className="hb-layer-mid" stroke={T.foliage} strokeWidth="1.1" strokeLinecap="round">
            {[90, 175, 260, 345, 430, 1010, 1095, 1180, 1265, 1350].map((fx, i) => {
              const fy = 430 + (i % 3) * 42;
              return (
                <g key={fx} className="hb-sway" style={{ ["--dur" as string]: `${5.5 + (i % 4) * 0.9}s`, ["--del" as string]: `${i * -0.5}s` }}>
                  <path d={`M${fx} 720 Q${fx + (i % 2 ? 18 : -18)} ${(720 + fy) / 2} ${fx} ${fy}`} />
                  <path d={`M${fx + 4} ${(720 + fy) / 2} q12 -14 20 -5 q-10 12 -20 5 Z`} fill="var(--layer-mid)" fillOpacity="0.5" stroke={T.oldgold} strokeWidth="0.55" />
                  <path d={`M${fx - 4} ${(720 + fy) / 2 + 34} q-12 -14 -20 -5 q10 12 20 5 Z`} fill="var(--layer-mid)" fillOpacity="0.5" stroke={T.oldgold} strokeWidth="0.55" />
                </g>
              );
            })}
          </g>
          <g id={`${uid}-floral-blooms`} className="hb-layer-front">
            {[90, 175, 260, 345, 430, 1010, 1095, 1180, 1265, 1350].map((fx, i) => {
              const fy = 430 + (i % 3) * 42;
              return (
                <g key={fx} transform={`translate(${fx} ${fy})`}>
                  {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
                    <g key={a} transform={`rotate(${a})`}>
                      <path d="M0 0 C-7 -11 -7 -26 0 -34 C7 -26 7 -11 0 0 Z" fill={i % 3 === 0 ? "var(--layer-front)" : "var(--layer-back)"} fillOpacity="0.55" stroke={T.oldgold} strokeWidth="0.8" />
                      <path d="M0 -4 C-1.5 -12 -1.5 -22 0 -29" stroke={T.lightPale} strokeWidth="0.45" strokeOpacity="0.6" />
                    </g>
                  ))}
                  <circle r="6" fill={T.champagne} />
                  <circle r="2.5" fill={T.lightPale} fillOpacity="0.85" />
                </g>
              );
            })}
          </g>
          <g id={`${uid}-floral-pollen`} fill={T.champagne} fillOpacity="0.65">
            {[240, 520, 800, 1080, 1360].map((px, i) => (
              <path key={px} d={`M${px} ${300 + (i % 2) * 46} l5 5 l-5 5 l-5 -5 Z`} />
            ))}
          </g>
        </g>
      )}

      {/* -------- Acuático: horizonte, halo lunar y oleaje en eco -------- */}
      {family === "fresca" && (
        <g opacity="0.82">
          <defs>
            <radialGradient id={`${uid}-sea-halo`} cx="0.5" cy="0.5" r="0.5">
              <stop offset="0" stopColor="var(--glow-fill)" stopOpacity="0.75" />
              <stop offset="1" stopColor="var(--glow-fill)" stopOpacity="0" />
            </radialGradient>
            <linearGradient id={`${uid}-sea`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="var(--layer-mid)" stopOpacity="0.04" />
              <stop offset="0.28" stopColor="var(--layer-mid)" stopOpacity="0.2" />
              <stop offset="0.72" stopColor="var(--layer-front)" stopOpacity="0.3" />
              <stop offset="1" stopColor="var(--layer-front)" stopOpacity="0.38" />
            </linearGradient>
          </defs>
          <g id={`${uid}-sea-halo`} className="hb-layer-back">
            <circle cx="720" cy="300" r="250" fill={`url(#${uid}-sea-halo)`} />
            <circle cx="720" cy="300" r="86" fill="var(--glow-fill)" fillOpacity="0.3" stroke={T.oldgold} strokeWidth="0.8" />
            <circle cx="720" cy="300" r="104" stroke={T.oldgold} strokeWidth="0.55" strokeOpacity="0.5" />
            <circle cx="720" cy="300" r="124" stroke={T.oldgold} strokeWidth="0.55" strokeOpacity="0.3" strokeDasharray="3 9" />
          </g>
          <g id={`${uid}-sea-horizon`} className="hb-layer-back" strokeLinecap="round">
            <path d="M0 500 H1440" stroke={T.oldgold} strokeWidth="1.1" strokeOpacity="0.7" />
            <path d="M0 508 H1440" stroke={T.oldgold} strokeWidth="0.55" strokeOpacity="0.4" />
            <path d="M70 300 C180 265 290 315 410 280 M1030 280 C1150 315 1260 265 1370 300" stroke="#17618A" strokeWidth="1.1" strokeOpacity="0.7" />
            <path d="M90 336 C190 306 280 348 390 318 M1050 318 C1160 348 1250 306 1350 336" stroke="var(--layer-back)" strokeWidth="0.55" strokeOpacity="0.6" />
          </g>
          <g id={`${uid}-sea-waves`} className="hb-layer-mid">
            <path d="M0 500 H1440 V720 H0 Z" fill={`url(#${uid}-sea)`} />
            <path d="M0 600 Q360 570 720 600 T1440 590 V720 H0 Z" fill="var(--layer-front)" fillOpacity="0.14" />
            {[560, 618, 676].map((wy, rIdx) => (
              <g key={wy}>
                {Array.from({ length: 12 }, (_, cIdx) => {
                  const wx = cIdx * 128 + (rIdx % 2) * 64;
                  return (
                    <g key={cIdx}>
                      <path d={`M${wx - 48} ${wy} A48 30 0 0 1 ${wx + 48} ${wy}`} fill="var(--layer-back)" fillOpacity="0.18" stroke="#D9F1F6" strokeWidth="0.85" strokeOpacity="0.5" />
                      <path d={`M${wx - 30} ${wy + 5} A30 18 0 0 1 ${wx + 30} ${wy + 5}`} stroke="#EAF8FA" strokeWidth="0.65" strokeOpacity="0.45" />
                    </g>
                  );
                })}
              </g>
            ))}
          </g>
          <g id={`${uid}-sea-foam`} className="hb-layer-front" fill="#FFFFFF" fillOpacity="0.7">
            {[140, 380, 620, 860, 1100, 1340].map((px, i) => (
              <path key={px} d={`M${px} ${560 + (i % 3) * 48} l4 4 l-4 4 l-4 -4 Z`} />
            ))}
          </g>
        </g>
      )}

      {/* -------- Cítrico: sol radiante y rodajas segmentadas -------- */}
      {family === "citrica" && (
        <g opacity="0.8">
          <g id={`${uid}-citrus-sun`} className="hb-layer-back">
            <circle cx="720" cy="230" r="130" fill="var(--layer-back)" fillOpacity="0.32" stroke={T.oldgold} strokeWidth="1" />
            <circle cx="720" cy="230" r="112" stroke={T.oldgold} strokeWidth="0.55" strokeOpacity="0.6" />
            <circle cx="720" cy="230" r="150" stroke={T.oldgold} strokeWidth="0.55" strokeOpacity="0.3" strokeDasharray="3 10" />
            <g className="hb-ray-spin" style={{ ["--dur" as string]: "70s" }}>
              {Array.from({ length: 24 }, (_, i) => {
                const a = (i * 15 * Math.PI) / 180;
                const r2 = i % 2 ? 172 : 190;
                const f = (r: number) => `${(720 + r * Math.cos(a)).toFixed(1)} ${(230 + r * Math.sin(a)).toFixed(1)}`;
                return <path key={i} d={`M${f(152)} L${f(r2)}`} stroke={T.oldgold} strokeWidth="0.6" strokeOpacity="0.45" />;
              })}
            </g>
          </g>
          <g id={`${uid}-citrus-slices`} className="hb-layer-mid">
            {[180, 1260].map((cx) => (
              <g key={cx}>
                <circle cx={cx} cy="470" r="92" fill="var(--layer-back)" fillOpacity="0.55" stroke={T.oldgold} strokeWidth="1.2" />
                <circle cx={cx} cy="470" r="80" stroke="#FFF3C4" strokeWidth="0.6" strokeOpacity="0.8" />
                <circle cx={cx} cy="470" r="74" fill="#FFE9A3" fillOpacity="0.5" stroke="#FFF3C4" strokeWidth="1" />
                {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => {
                  const rad = (a * Math.PI) / 180;
                  return <path key={a} d={`M${(cx - Math.cos(rad) * 70).toFixed(1)} ${(470 - Math.sin(rad) * 70).toFixed(1)} L${(cx + Math.cos(rad) * 70).toFixed(1)} ${(470 + Math.sin(rad) * 70).toFixed(1)}`} stroke="#FFF6CF" strokeWidth="1.1" />;
                })}
                <circle cx={cx} cy="470" r="6" fill="#FFF6CF" stroke={T.oldgold} strokeWidth="0.6" />
              </g>
            ))}
          </g>
          <g id={`${uid}-citrus-leaves`} className="hb-layer-front" fill={T.foliage} fillOpacity="0.7" stroke={T.oldgold} strokeWidth="0.7">
            {[300, 520, 920, 1140].map((lx, i) => (
              <path key={lx} d={`M${lx} ${540 + (i % 2) * 30} q-34 -26 -6 -52 q30 16 6 52 Z`} />
            ))}
          </g>
          <g id={`${uid}-citrus-orchard`}>
            <path d="M0 630 Q360 570 720 620 T1440 610 V720 H0 Z" fill={T.foliage} fillOpacity="0.28" stroke={T.oldgold} strokeWidth="1" />
            <path d="M0 670 Q360 620 720 664 T1440 652" stroke={T.oldgold} strokeWidth="0.55" strokeOpacity="0.5" />
          </g>
        </g>
      )}

      {/* -------- Ámbar: sol radiante, dunas en eco y luceros -------- */}
      {family === "ambar" && (
        <g opacity="0.82">
          <g id={`${uid}-dune-sun`} className="hb-layer-back">
            <circle cx="720" cy="230" r="118" fill="var(--layer-back)" fillOpacity="0.48" stroke={T.oldgold} strokeWidth="1.1" />
            <circle cx="720" cy="230" r="136" stroke={T.oldgold} strokeWidth="0.55" strokeOpacity="0.5" />
            <circle cx="720" cy="230" r="156" stroke={T.oldgold} strokeWidth="0.55" strokeOpacity="0.28" strokeDasharray="3 9" />
            {Array.from({ length: 16 }, (_, i) => {
              const a = (i * 22.5 * Math.PI) / 180;
              const f = (r: number) => `${(720 + r * Math.cos(a)).toFixed(1)} ${(230 + r * Math.sin(a)).toFixed(1)}`;
              return <path key={i} d={`M${f(160)} L${f(i % 2 ? 182 : 200)}`} stroke={T.lightCream} strokeWidth="0.6" strokeOpacity="0.45" />;
            })}
          </g>
          <g id={`${uid}-dune-ridges`} className="hb-layer-mid">
            <path d="M0 590 Q360 500 720 570 T1440 550 V720 H0 Z" fill="var(--layer-mid)" fillOpacity="0.46" stroke={T.oldgold} strokeWidth="1.1" />
            <path d="M0 650 Q420 580 840 640 T1440 620 V720 H0 Z" fill="var(--layer-front)" fillOpacity="0.42" stroke={T.champagne} strokeWidth="1" />
            <path d="M0 620 Q360 530 720 600 T1440 580" stroke={T.oldgold} strokeWidth="0.55" strokeOpacity="0.55" />
            <path d="M0 690 Q420 620 840 680 T1440 660" stroke={T.champagne} strokeWidth="0.55" strokeOpacity="0.45" />
          </g>
          <g id={`${uid}-dune-stars`} className="hb-layer-front" fill={T.lightCream} stroke={T.oldgold} strokeWidth="0.6">
            {[220, 480, 960, 1220].map((cx, i) => (
              <path key={cx} d={`M${cx} ${320 + (i % 2) * 64} l8 0 l8 9 l-8 9 l-8 0 l-8 -9 Z`} fillOpacity="0.7" />
            ))}
          </g>
          <g className="hb-shimmer" style={{ ["--dur" as string]: "7.5s" }} opacity="0.35" fill="none" stroke={T.lightCream} strokeWidth="0.8">
            <path d="M120 470 Q300 452 480 470 T840 468 T1200 472 T1380 466" strokeOpacity="0.5" />
            <path d="M200 540 Q380 524 560 540 T920 538 T1280 542" strokeOpacity="0.4" />
          </g>
        </g>
      )}

      {/* -------- Oud: bóveda índigo, celosía y suelo escalonado -------- */}
      {family === "oud" && (
        <g opacity="0.88">
          <g id={`${uid}-arches`} className="hb-arches">
            <path d="M0 720 V340 Q360 120 720 240 Q1080 120 1440 340 V720 Z" fill="var(--layer-front)" fillOpacity="0.6" stroke={T.oldgold} strokeWidth="1" />
            <path d="M240 720 V400 Q720 210 1200 400 V720" fill="#3A3150" fillOpacity="0.45" stroke={T.champagne} strokeWidth="1" />
            <path d="M420 720 V470 Q720 320 1020 470 V720" fill="none" stroke={T.oldgold} strokeWidth="0.55" strokeOpacity="0.5" />
          </g>
          <g id={`${uid}-oud-lattice`} className="hb-layer-back" fill="none" stroke="#C9A45A" strokeWidth="0.55" strokeOpacity="0.45">
            {Array.from({ length: 9 }, (_, i) => (
              <path key={i} d={`M${60 + i * 165} 470 l14 18 l-14 18 l-14 -18 Z`} />
            ))}
          </g>
          <g id={`${uid}-oud-stars`} className="hb-layer-mid">
            {[180, 360, 1080, 1260].map((cx, i) => (
              <g key={cx}>
                <path d={`M${cx} ${300 + (i % 2) * 70} L${cx + 14} ${314 + (i % 2) * 70} L${cx + 28} ${300 + (i % 2) * 70} L${cx + 14} ${286 + (i % 2) * 70} Z`} fill="#D9B9E8" fillOpacity="0.7" stroke={T.oldgold} strokeWidth="0.8" />
                <circle cx={cx + 14} cy={300 + (i % 2) * 70} r="4" fill={T.lightCream} />
              </g>
            ))}
          </g>
          <g id={`${uid}-oud-floor`} className="hb-layer-front">
            <path d="M0 660 Q360 600 720 650 T1440 630 V720 H0 Z" fill="var(--layer-mid)" fillOpacity="0.5" stroke={T.oldgold} strokeWidth="1" />
            <path d="M0 690 Q360 640 720 684 T1440 668" stroke={T.oldgold} strokeWidth="0.55" strokeOpacity="0.5" />
          </g>
        </g>
      )}

      {/* -------- Resto: atmósferas con color propio -------- */}
      {family !== "amaderada" && family !== "floral" && family !== "fresca" && family !== "citrica" && family !== "ambar" && family !== "oud" && (
        <g opacity="0.78">
          <path d="M0 590 Q360 510 720 575 T1440 560 V720 H0 Z" fill={`url(#${uid}-sil)`} stroke={T.oldgold} strokeWidth="1" />
          <path d="M0 640 Q420 575 840 630 T1440 620 V720 H0 Z" fill={t.deep} fillOpacity="0.3" stroke={T.oldgold} strokeWidth="1" />
          {[180, 320, 1120, 1260].map((cx, i) => (
            <g key={cx} transform={`translate(${cx} ${360 + (i % 2) * 70})`}>
              <circle cx="0" cy="0" r="56" fill={t.accent} fillOpacity="0.3" stroke={T.oldgold} strokeWidth="1" />
              <path d="M0 -64 L14 -14 L64 0 L14 14 L0 64 L-14 14 L-64 0 L-14 -14 Z" fill={t.deep} fillOpacity="0.25" stroke={T.oldgold} strokeWidth="0.9" />
            </g>
          ))}
        </g>
      )}

      {/* Viñeta atmosférica + partículas ambientales de la familia */}
      <rect x="0" y="0" width="1440" height="720" fill={`url(#${uid}-vig)`} pointerEvents="none" />
      <AmbientParticles family={family} width={1440} height={720} seed={seedFor(family)} density={1} />
    </svg>
  );
}
