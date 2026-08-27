/* Non-blocking external URL audit over the compiled source registry */
import { readFileSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const ROOT = join(import.meta.dirname, "../../..");
const reg = JSON.parse(
  readFileSync(join(ROOT, "build/content-model/source-registry.json"), "utf8"),
);
const urls = [...new Set(reg.sources.filter((s) => s.url).map((s) => s.url))];

const TIMEOUT = 12_000;
const conc = 8;
const results = [];
let idx = 0;

async function check(url) {
  try {
    const ctl = new AbortController();
    const t = setTimeout(() => ctl.abort(), TIMEOUT);
    const res = await fetch(url, {
      method: "GET",
      redirect: "follow",
      signal: ctl.signal,
      headers: { "user-agent": "Mozilla/5.0 (MSE435 link audit)" },
    });
    clearTimeout(t);
    return { url, status: res.status, ok: res.ok };
  } catch (e) {
    return { url, status: 0, ok: false, error: String(e?.cause ?? e).slice(0, 120) };
  }
}

async function pool() {
  const workers = Array.from({ length: conc }, async () => {
    while (idx < urls.length) {
      const u = urls[idx++];
      results.push(await check(u));
    }
  });
  await Promise.all(workers);
}
await pool();

results.sort((a, b) => Number(a.ok) - Number(b.ok));
mkdirSync(join(ROOT, "tests", "qa"), { recursive: true });
writeFileSync(
  join(ROOT, "tests/qa/external-links.json"),
  JSON.stringify(
    {
      schema: "mse435-qa/external-links/v1",
      rule: "report-only; unreachable external links do NOT block release",
      checked: results.length,
      okCount: results.filter((r) => r.ok).length,
      problems: results.filter((r) => !r.ok),
      results,
    },
    null,
    2,
  ),
);
console.log(`[links] ${results.length} checked · ${results.filter((r) => !r.ok).length} unreachable`);
