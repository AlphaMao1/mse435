/* Content-completeness gate: every compiled text node must reach the page.
   Guards against regressions like figure-flow paragraphs silently dropped
   by a layout branch. Deterministic sampling: head/middle/tail windows of
   each HTML node, tag-stripped and whitespace-normalized. */
import { test, expect } from "@playwright/test";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const MODELS = join(import.meta.dirname, "../../../build/content-model/article-model");

const stripTags = (html: string): string => html.replace(/<[^>]+>/g, " ");
const normalize = (s: string): string => s.replace(/\s+/g, "");

function* windows(s: string, n = 20): Generator<string> {
  const t = normalize(s);
  if (t.length <= n) {
    if (t.length >= 6) yield t;
    return;
  }
  yield t.slice(0, n);
  yield t.slice(Math.floor(t.length / 2) - n / 2, Math.floor(t.length / 2) + n / 2);
  yield t.slice(-n);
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
      if (n.html) for (const w of windows(stripTags(n.html))) push(label, w);
      if (n.text && n.text.length > 6) push(label + ":text", n.text);
      for (const h of n.payloadHtml ?? []) for (const w of windows(stripTags(h))) push(label + ":payload", w);
      for (const h of n.flowHtml ?? []) for (const w of windows(stripTags(h))) push(label + ":flow", w);
    }

    expect(missing, missing.join("\n")).toEqual([]);
  });
}
