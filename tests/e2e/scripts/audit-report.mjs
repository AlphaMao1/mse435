/* JS budget + page weight report over apps/web/dist */
import { readFileSync, readdirSync, statSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { gzipSync } from "node:zlib";

const DIST = resolve(process.env.MSE435_DIST ?? join(import.meta.dirname, "../../../apps/web/dist"));
const OUT = resolve(process.env.MSE435_QA_OUT ?? join(import.meta.dirname, "../../qa"));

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

function localAsset(src, page, kind) {
  if (/^(?:https?:)?\/\//.test(src)) {
    throw new Error(`[js-budget] cannot audit external ${kind}: ${src}`);
  }
  const clean = src.split(/[?#]/, 1)[0];
  const path = clean.startsWith("/") ? join(DIST, clean.slice(1)) : resolve(dirname(page), clean);
  const rel = relative(DIST, path);
  if (rel.startsWith("..") || resolve(DIST, rel) !== path) {
    throw new Error(`[js-budget] ${kind} escapes dist: ${src}`);
  }
  return path;
}

function addModuleGraph(entry, seen) {
  if (seen.has(entry)) return;
  seen.add(entry);
  const source = readFileSync(entry, "utf8");
  const imports = [...source.matchAll(/(?:import\s*(?:\(\s*)?|from\s*)["']([^"']+\.js)["']/g)].map(
    (match) => match[1],
  );
  for (const specifier of imports) addModuleGraph(localAsset(specifier, entry, "module import"), seen);
}

// scripts referenced by each built page
const pages = files.filter((f) => f.endsWith("index.html"));
const rows = [];
for (const page of pages) {
  const html = readFileSync(page, "utf8");
  const rel = page.slice(DIST.length + 1).replace(/index\.html$/, "") || "/";
  const scriptTags = [...html.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)];
  const moduleFiles = new Set();
  const details = [];
  let inlineGzipBytes = 0;
  for (const [, attrs, body] of scriptTags) {
    if (/type=["']application\/json["']/.test(attrs)) continue;
    const src = attrs.match(/src=["']([^"']+)["']/)?.[1];
    if (src) addModuleGraph(localAsset(src, page, "script"), moduleFiles);
    else if (body.trim()) inlineGzipBytes += gzipSync(Buffer.from(body)).length;
  }
  let gzTotal = inlineGzipBytes;
  if (inlineGzipBytes) details.push({ src: "inline-module", gzipBytes: inlineGzipBytes });
  for (const moduleFile of moduleFiles) {
    const size = gz(moduleFile);
    gzTotal += size;
    details.push({ src: relative(DIST, moduleFile).replace(/\\/g, "/"), gzipBytes: size });
  }
  // stylesheets weight (informational)
  const css = [...html.matchAll(/<link rel="stylesheet"[^>]+href="([^"]+)"/g)].map((m) => m[1]);
  let cssGz = 0;
  for (const c of css) {
    cssGz += gz(localAsset(c, page, "stylesheet"));
  }
  rows.push({ url: "/" === rel ? rel : rel, jsGzipBytes: gzTotal, cssGzipBytes: cssGz, details });
}

const budgetRows = rows.map((r) => ({
  ...r,
  withinBudget: r.jsGzipBytes <= 10 * 1024,
}));

const worst = [...budgetRows].sort((a, b) => b.jsGzipBytes - a.jsGzipBytes).slice(0, 8);
const frameworkRuntimeShipped = detectFrameworkRuntime(files);
const pass = budgetRows.every((row) => row.withinBudget) && frameworkRuntimeShipped.length === 0;

mkdirSync(OUT, { recursive: true });
writeFileSync(
  join(OUT, "js-budget.json"),
  JSON.stringify(
    {
      schema: "mse435-qa/js-budget/v1",
      rule: "ordinary page interactive JS target <10 KB gzip; framework runtime must be absent",
      frameworkRuntimeShipped,
      pagesMeasured: rows.length,
      worstPages: worst,
      pass,
    },
    null,
    2,
  ),
);
console.log(
  `[js-budget] measured ${rows.length} pages · worst ${worst[0]?.url} ${(worst[0]?.jsGzipBytes / 1024).toFixed(2)} KB gzip · pass=${pass}`,
);
if (!pass) process.exitCode = 1;

function detectFrameworkRuntime(allFiles) {
  const signatures = [/react-dom/i, /__SECRET_INTERNALS/i, /@vue\/runtime/i, /svelte\/internal/i, /preact/i];
  const suspects = allFiles.filter((f) => {
    if (!f.endsWith(".js")) return false;
    if (/(react|vue|svelte|preact)[.\-_]/i.test(f.split(/[\\/]/).pop() ?? "")) return true;
    const source = readFileSync(f, "utf8");
    return signatures.some((signature) => signature.test(source));
  });
  return suspects.map((f) => f.slice(DIST.length + 1));
}
