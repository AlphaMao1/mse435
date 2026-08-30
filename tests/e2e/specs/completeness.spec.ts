/* Content-completeness gate: every compiled text node must reach the page.
   Guards against regressions like figure-flow paragraphs silently dropped
   by a layout branch. Each HTML node is checked in full after tags and
   whitespace are normalized. */
import { test, expect } from "@playwright/test";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const MODELS = join(import.meta.dirname, "../../../build/content-model/article-model");

const stripTags = (html: string): string =>
  html.replace(/<[^>]+>/g, " ").replace(/&(amp|lt|gt|quot|apos|#39);/g, (entity) => {
    const decoded: Record<string, string> = {
      "&amp;": "&",
      "&lt;": "<",
      "&gt;": ">",
      "&quot;": '"',
      "&apos;": "'",
      "&#39;": "'",
    };
    return decoded[entity] ?? entity;
  });
const normalize = (s: string): string => s.replace(/\s+/g, "");

function* textUnits(html: string): Generator<string> {
  const tablePattern = /<table[\s\S]*?<\/table>/g;
  const tables = [...html.matchAll(tablePattern)];
  if (tables.length) {
    let cursor = 0;
    for (const table of tables) {
      const before = normalize(stripTags(html.slice(cursor, table.index)));
      if (before.length >= 6) yield before;
      for (const cell of table[0].matchAll(/<t[hd][^>]*>([\s\S]*?)<\/t[hd]>/g)) {
        const text = normalize(stripTags(cell[1]));
        if (text.length >= 2) yield text;
      }
      cursor = (table.index ?? 0) + table[0].length;
    }
    const after = normalize(stripTags(html.slice(cursor)));
    if (after.length >= 6) yield after;
    return;
  }
  const text = normalize(stripTags(html));
  if (text.length >= 6) yield text;
}

const modelFiles = readdirSync(MODELS).filter((f) => f.endsWith(".json"));

test.describe.configure({ mode: "serial" });

for (const file of modelFiles) {
  test(`content completeness: ${file}`, async ({ page }) => {
    const model = JSON.parse(readFileSync(join(MODELS, file), "utf8"));
    const slug = model.slug;
    await page.goto(`/lecture/${slug}/`, { waitUntil: "domcontentloaded" });
    /* collapsed evidence fallbacks still count as delivered content */
    await page.evaluate(() => document.querySelectorAll("details").forEach((d) => (d.open = true)));
    const rendered = normalize(await page.locator("article").innerText());

    const missing: string[] = [];
    const push = (id: string, snippet: string | undefined) => {
      if (!snippet || snippet.length < 6) return;
      if (!rendered.includes(normalize(snippet))) missing.push(`${id}: …${snippet}…`);
    };

    // frontmatter-visible fields
    push("summary", model.summary);

    // every prose/heading/block node sampled
    for (const [i, node] of (model.nodes as never[]).entries()) {
      const n = node as {
        kind: string;
        html?: string;
        text?: string;
        payloadHtml?: string[];
        flowHtml?: string[];
        meta?: { id: string };
      };
      const label = `${n.kind}#${i}${n.meta ? `:${n.meta.id}` : ""}`;
      if (n.html) for (const unit of textUnits(n.html)) push(label, unit);
      if (n.text && n.text.length > 6) push(label + ":text", n.text);
      for (const h of n.payloadHtml ?? []) for (const unit of textUnits(h)) push(label + ":payload", unit);
      for (const h of n.flowHtml ?? []) for (const unit of textUnits(h)) push(label + ":flow", unit);
    }

    expect(missing, missing.join("\n")).toEqual([]);
  });
}
