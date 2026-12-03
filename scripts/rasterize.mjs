/** Rasteriza /tmp/svg/*.svg a /tmp/png/*.png con resvg (herramienta de desarrollo). */
import { Resvg } from "@resvg/resvg-js";
import fs from "node:fs";

const dir = process.argv[2] || "/tmp/svg";
const outDir = process.argv[3] || "/tmp/png";
fs.mkdirSync(outDir, { recursive: true });

for (const f of fs.readdirSync(dir).filter((f) => f.endsWith(".svg")).sort()) {
  const svg = fs.readFileSync(`${dir}/${f}`, "utf8");
  const resvg = new Resvg(svg, { fitTo: { mode: "width", value: 1400 } });
  const png = resvg.render().asPng();
  fs.writeFileSync(`${outDir}/${f.replace(/\.svg$/, ".png")}`, png);
  console.log("png", f, `${(png.length / 1024).toFixed(0)} kB`);
}