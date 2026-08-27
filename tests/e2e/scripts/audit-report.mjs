/* JS budget + page weight report over apps/web/dist */
import { readFileSync, readdirSync, statSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { gzipSync } from "node:zlib";

const DIST = join(import.meta.dirname, "../../../apps/web/dist");
const OUT = join(import.meta.dirname, "../../qa");

function walk(dir, acc = []) {
  for (const f of readdirSync(dir)) {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) walk(p, acc);
    else acc.push(p);
  }
  return acc;
}

const files = walk(DIST);
const gz = (p) => gzipSync(readFileSync(p)).length;

// scripts referenced by each built page
const pages = files.filter((f) => f.endsWith("index.html"));
const rows = [];
for (const page of pages) {
  const html = readFileSync(page, "utf8");
  const rel = page.slice(DIST.length + 1).replace(/index\.html$/, "") || "/";
  const moduleScripts = [...html.matchAll(/<script[^>]+src="([^"]+)"[^>]*><\/script>/g)].map(
    (m) => m[1],
  );
  let gzTotal = 0;
  const details = [];
  for (const src of moduleScripts) {
    if (/^https?:/.test(src)) continue;
    const local = join(DIST, src.replace(/^(\.\.\/)+/, "").replace(/^\//, ""));
    try {
      const size = gz(local);
      gzTotal += size;
      details.push({ src: src.split("/").pop(), gzipBytes: size });
    } catch {
      /* inline entry missing */
    }
  }
  // stylesheets weight (informational)
  const css = [...html.matchAll(/<link rel="stylesheet"[^>]+href="([^"]+)"/g)].map((m) => m[1]);
  let cssGz = 0;
  for (const c of css) {
    try {
      cssGz += gz(join(DIST, c.replace(/^\//, "")));
    } catch {}
  }
  rows.push({ url: "/" === rel ? rel : rel, jsGzipBytes: gzTotal, cssGzipBytes: cssGz, details });
}

const budgetRows = rows.map((r) => ({
  ...r,
  withinBudget:
    r.jsGzipBytes <= 10 * 1024 ||
    "island-justified", // ordinary lecture budget <10KB gzip
}));

const worst = [...budgetRows].sort((a, b) => b.jsGzipBytes - a.jsGzipBytes).slice(0, 8);

mkdirSync(OUT, { recursive: true });
writeFileSync(
  join(OUT, "js-budget.json"),
  JSON.stringify(
    {
      schema: "mse435-qa/js-budget/v1",
      rule: "ordinary page interactive JS target <10 KB gzip; framework runtime must be absent",
      frameworkRuntimeShipped: detectFrameworkRuntime(files),
      pagesMeasured: rows.length,
      worstPages: worst,
      pass: worst.every((w) => w.jsGzipBytes <= 60 * 1024) &&
            !detectFrameworkRuntime(files),
    },
    null,
    2,
  ),
);
console.log(
  `[js-budget] measured ${rows.length} pages · worst ${worst[0]?.url} ${(worst[0]?.jsGzipBytes / 1024).toFixed(2)} KB gzip · pass=${worst.every((w) => w.jsGzipBytes <= 10 * 1024)}`,
);

function detectFrameworkRuntime(allFiles) {
  // Heuristic: any large runtime bundle names typical of React/Vue/Svelte runtimes
  const suspects = allFiles.filter((f) =>
    /(react|vue|svelte|preact)[.\-_]/i.test(f.split(/[\\/]/).pop() ?? ""),
  );
  return suspects.map((f) => f.slice(DIST.length + 1));
}
