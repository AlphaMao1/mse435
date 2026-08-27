/* Element-targeted review crops across pages */
import { chromium } from "@playwright/test";
import { mkdirSync } from "node:fs";
import { join } from "node:path";

const BASE = process.env.BASE_URL ?? "http://127.0.0.1:4321";
const OUT = join(import.meta.dirname, "..", "..", "..", "screenshots");
mkdirSync(OUT, { recursive: true });

const TARGETS = [
  // [outfile, url, css selector of element to frame (viewport-sized crop above it)]
  ["crop-l1-table", "/lecture/economics-of-generative-ai/", null],
  ["crop-l1-insight", "/lecture/economics-of-generative-ai/", '[data-type="user-insight"]'],
  ["crop-l1-consumer", "/lecture/economics-of-generative-ai/", "#l01-billable-task"],
  ["crop-l9-header", "/lecture/ai-in-life-sciences/", null],
  ["crop-l9-drugchain", "/lecture/ai-in-life-sciences/", "#l09-drug-development-chain"],
  ["crop-l9-chai2", "/lecture/ai-in-life-sciences/", "#l09-chai2-evidence"],
  ["crop-l9-tworooutes", "/lecture/ai-in-life-sciences/", "#l09-two-routes"],
  ["crop-l3-explainer-js", "/lecture/ai-factories-at-gigawatt-scale/", ".wl-panel"],
  ["crop-home-top", "/", null],
  ["crop-source-detail", "/source/s12/", null],
];

const browser = await chromium.launch();
for (const [name, url, sel] of TARGETS) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  await page.goto(BASE + url, { waitUntil: "networkidle" });
  if (!sel) {
    await page.waitForTimeout(250);
    await page.screenshot({ path: join(OUT, `${name}.png`) });
  } else {
    const el = page.locator(sel).first();
    try {
      await el.scrollIntoViewIfNeeded();
      await page.evaluate(() => window.scrollBy(0, -140));
      await page.waitForTimeout(350);
      await el.screenshot({ path: join(OUT, `${name}.png`) });
    } catch (e) {
      console.log(`[skip] ${name}: ${e.message?.slice(0, 80)}`);
    }
  }
  console.log(`[crop] ${name}`);
  await page.close();
}
await browser.close();
