/* Element-targeted review crops across pages */
import { chromium } from "@playwright/test";
import { mkdirSync } from "node:fs";
import { join } from "node:path";

const BASE = process.env.BASE_URL ?? "http://127.0.0.1:4321";
const OUT = join(import.meta.dirname, "..", "..", "..", "screenshots");
mkdirSync(OUT, { recursive: true });

const TARGETS = [
  // [outfile, url, element selector, optional control to activate before capture]
  ["crop-l1-table", "/lecture/economics-of-generative-ai/", null],
  ["crop-l1-insight", "/lecture/economics-of-generative-ai/", '[data-type="user-insight"]'],
  ["crop-l1-consumer", "/lecture/economics-of-generative-ai/", "#l01-billable-task"],
  ["crop-l9-header", "/lecture/ai-in-life-sciences/", null],
  ["crop-l9-figure", "/lecture/ai-in-life-sciences/", "#l09-fig-claude-scrna-qc"],
  ["crop-l9-agent-services", "/lecture/ai-in-life-sciences/", "#l09-agent-callable-services"],
  ["crop-l9-tools-vs-assets", "/lecture/ai-in-life-sciences/", "#l09-tools-vs-assets"],
  ["crop-l3-alpha-note", "/lecture/ai-factories-at-gigawatt-scale/", "#l03-electrons-bits-photons"],
  ["crop-l3-cost-note", "/lecture/ai-factories-at-gigawatt-scale/", "#l03-cost-reversal"],
  ["crop-home-top", "/", null],
  ["crop-source-detail", "/source/s25/", null],
];

const browser = await chromium.launch();
for (const [name, url, sel, activate] of TARGETS) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  await page.goto(BASE + url, { waitUntil: "networkidle" });
  if (activate) await page.locator(activate).click();
  if (!sel) {
    await page.waitForTimeout(250);
    await page.screenshot({ path: join(OUT, `${name}.png`) });
  } else {
    const el = page.locator(sel).first();
    await el.scrollIntoViewIfNeeded();
    await page.evaluate(() => window.scrollBy(0, -140));
    await page.waitForTimeout(350);
    await el.screenshot({ path: join(OUT, `${name}.png`) });
  }
  console.log(`[crop] ${name}`);
  await page.close();
}
await browser.close();
