// Redraws the artwork in public/images/scene. Needs playwright-core, which the site itself does not:
//   node design/scene/render.mjs            everything
//   node design/scene/render.mjs ground     only names containing "ground"
import { createRequire } from "node:module";
import { mkdirSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const { chromium } = createRequire(`${process.cwd()}/`)("playwright-core");
const here = fileURLToPath(new URL(".", import.meta.url));
const out = `${here}../../public/images/scene/`;
const only = process.argv[2] ?? "";
const quality = { ground: 0.62, hills: 0.7, firs: 0.74, hood: 0.84 };

mkdirSync(out, { recursive: true });
const browser = await chromium.launch();
const names = await (async () => {
  const page = await browser.newPage();
  await page.addScriptTag({ path: `${here}art.js` });
  return [...(await page.evaluate(() => Object.keys(window.ART))), "hood"];
})();
await Promise.all(
  names.filter((name) => name.includes(only)).map(async (name) => {
    const page = await browser.newPage();
    for (const file of ["art.js", "hood.js"]) await page.addScriptTag({ path: here + file });
    const url = await page.evaluate(([name, q]) => {
      const canvas = name === "hood" ? window.renderHood(4000, 1320, window.HOOD) : window.ART[name]();
      return canvas.toDataURL("image/webp", q);
    }, [name, quality[name.split("-")[0]] ?? 0.8]);
    const data = Buffer.from(url.split(",")[1], "base64");
    writeFileSync(`${out}${name}.webp`, data);
    console.log(name, `${Math.round(data.length / 1024)} KB`);
  }),
);
await browser.close();
