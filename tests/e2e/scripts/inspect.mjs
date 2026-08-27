/* Viewport-scale inspection shots for design calibration */
import { chromium } from "@playwright/test";
import { mkdirSync } from "node:fs";
import { join } from "node:path";

const BASE = process.env.BASE_URL ?? "http://127.0.0.1:4321";
const OUT = join(import.meta.dirname, "..", "..", "..", "screenshots");
mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
await page.goto(BASE + "/lecture/ai-factories-at-gigawatt-scale/", { waitUntil: "networkidle" });

await page.screenshot({ path: join(OUT, "crop-l3-header.png") }); // top
await page.evaluate(() => window.scrollTo(0, 1200));
await page.waitForTimeout(300);
await page.screenshot({ path: join(OUT, "crop-l3-context.png") });
await page.evaluate(() => document.querySelector(".fig-layout-wide")?.scrollIntoView({ block: "center" }));
await page.waitForTimeout(500);
await page.screenshot({ path: join(OUT, "crop-l3-widefig.png") });
await page.evaluate(() =>
  document.querySelector('[data-type="user-insight"]')?.scrollIntoView({ block: "center" }),
);
await page.waitForTimeout(300);
await page.screenshot({ path: join(OUT, "crop-l3-insight.png") });

// mobile
const mpage = await browser.newPage({ viewport: { width: 390, height: 844 } });
await mpage.goto(BASE + "/lecture/ai-in-life-sciences/", { waitUntil: "networkidle" });
await mpage.screenshot({ path: join(OUT, "crop-m9-top.png") });

await browser.close();
console.log("crops done");
