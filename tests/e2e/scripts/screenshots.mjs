/* Golden-page screenshot tool: full-page PNGs at 1440 / 390 for the pages
   defined in the visual regression plan. Run with the static server up:
   node scripts/static-server.mjs ../../apps/web/dist 4321 */
import { chromium } from "@playwright/test";
import { mkdirSync } from "node:fs";
import { join } from "node:path";

const BASE = process.env.BASE_URL ?? "http://127.0.0.1:4321";
const OUT = join(import.meta.dirname, "..", "..", "..", "screenshots");

const PAGES = [
  ["home", "/"],
  ["lecture-01-desktop", "/lecture/economics-of-generative-ai/"],
  ["lecture-03-desktop", "/lecture/ai-factories-at-gigawatt-scale/"],
  ["lecture-09-desktop", "/lecture/ai-in-life-sciences/"],
  ["source-detail-l3", "/source/s25/"],
  ["search-index", "/search/"],
];

const MOBILE = {
  "home-mobile": "/",
  "lecture-01-mobile": "/lecture/economics-of-generative-ai/",
  "lecture-03-mobile": "/lecture/ai-factories-at-gigawatt-scale/",
  "lecture-09-mobile": "/lecture/ai-in-life-sciences/",
};

mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch();

async function shot(name, url, viewport) {
  const ctx = await browser.newContext({ viewport, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  await page.goto(BASE + url, { waitUntil: "networkidle" });
  // settle lazy images
  await page.evaluate(async () => {
    await document.fonts.ready;
    window.scrollTo(0, document.body.scrollHeight);
    await Promise.all(
      Array.from(document.images).map((img) =>
        img.decode().catch(() => undefined),
      ),
    );
    await new Promise((r) => setTimeout(r, 200));
    window.scrollTo(0, 0);
    await new Promise((r) => setTimeout(r, 200));
  });
  await page.screenshot({ path: join(OUT, `${name}.png`), fullPage: true });
  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  console.log(`[shot] ${name}.png · ${viewport.width}px · ${height}px tall`);
  await ctx.close();
}

for (const [name, url] of PAGES) await shot(name, url, { width: 1440, height: 960 });
for (const [name, url] of Object.entries(MOBILE)) await shot(name, url, { width: 390, height: 844 });

await browser.close();
console.log(`done → ${OUT}`);
