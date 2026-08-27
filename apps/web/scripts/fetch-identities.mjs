/* Identity image fetcher: portraits + organization marks for the nine
   lectures. Editorial identification use only; every accepted file records
   its origin URL in identities.generated.json for attribution.

   Network on some hosts is unreliable here — every subject therefore has a
   candidate list, magic-byte validation, and a deterministic monogram
   fallback so the UI never breaks. Rerunnable any time. */
import { writeFileSync, mkdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const ROOT = join(import.meta.dirname, "..", "..", "..");
const OUT = join(ROOT, "apps/web/public/identities");
mkdirSync(OUT, { recursive: true });

/* ------------------------- candidate definitions ------------------------ */

const PEOPLE = [
  { id: "apoorv-agrawal", name: "Apoorv Agrawal", lecture: "lecture-01",
    cands: [
      "https://unavatar.io/github/apoorv03",
      "https://avatars.githubusercontent.com/apoorv03",
    ] },
  { id: "chase-lochmiller", name: "Chase Lochmiller", lecture: "lecture-03",
    cands: [] },
  { id: "ali-ghodsi", name: "Ali Ghodsi", lecture: "lecture-04",
    cands: ["https://unavatar.io/github/alighodsi"] },
  { id: "sachin-katti", name: "Sachin Katti", lecture: "lecture-05",
    cands: [] },
  { id: "yash-patil", name: "Yash Patil", lecture: "lecture-06", cands: [] },
  { id: "tuhin-srivastava", name: "Tuhin Srivastava", lecture: "lecture-07",
    cands: [] },
  { id: "guillermo-rauch", name: "Guillermo Rauch", lecture: "lecture-08",
    cands: ["https://unavatar.io/github/rauchg"] },
  { id: "eric-kaudererer-abrams", name: "Eric Kauderer-Abrams", lecture: "lecture-09",
    cands: [] },
  { id: "josh-meier", name: "Josh Meier", lecture: "lecture-09",
    cands: ["https://unavatar.io/github/joshmeier"] },
];

const ORGS = [
  { id: "altimeter", label: "Altimeter", cands: ["https://logo.clearbit.com/altimetercap.com", "https://unavatar.io/twitter/altimetercap"] },
  { id: "crusoe", label: "Crusoe", cands: ["https://www.crusoe.ai/favicon.ico", "https://unavatar.io/github/crusoecloud"] },
  { id: "databricks", label: "Databricks", cands: ["https://unavatar.io/github/databricks", "https://www.databricks.com/favicon.ico"] },
  { id: "openai", label: "OpenAI", cands: ["https://unavatar.io/github/openai", "https://cdn.oaistatic.com/favicon.ico"] },
  { id: "stanford", label: "Stanford", cands: [] },
  { id: "applied-compute", label: "Applied Compute", cands: ["https://unavatar.io/github/applied-compute", "https://applied.computebuilders.com/favicon.ico"] },
  { id: "baseten", label: "Baseten", cands: ["https://www.baseten.co/favicon.ico", "https://unavatar.io/github/basetenlabs"] },
  { id: "vercel", label: "Vercel", cands: ["https://unavatar.io/github/vercel", "https://assets.vercel.com/image/upload/front/favicon/vercel/64x64.png"] },
  { id: "anthropic", label: "Anthropic", cands: ["https://www.anthropic.com/favicon.ico", "https://unavatar.io/github/anthropics"] },
  { id: "chai-discovery", label: "Chai Discovery", cands: ["https://unavatar.io/github/chaidiscovery"] },
];

/* ------------------------------ fetching ------------------------------- */

async function get(url) {
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), 14_000);
  try {
    const res = await fetch(url, { signal: ctl.signal, redirect: "follow", headers: { "user-agent": "Mozilla/5.0 (MSE435 identity fetch)" } });
    if (!res.ok) return null;
    const buf = Buffer.from(await res.arrayBuffer());
    return buf;
  } catch {
    return null;
  } finally {
    clearTimeout(t);
  }
}

function sniff(buf) {
  if (!buf || buf.length < 300) return null;
  const h = buf.subarray(0, 4);
  if (h[0] === 0x89 && h[1] === 0x50) return { ext: "png", type: "image/png" };
  if (h[0] === 0xff && h[1] === 0xd8) return { ext: "jpg", type: "image/jpeg" };
  if (h[3] === 0x20 && buf.subarray(8, 12).toString() === "WEBP") return { ext: "webp", type: "image/webp" };
  if (h[0] === 0x00 && h[1] === 0x00 && h[2] === 0x01 && h[3] === 0x00) return { ext: "ico", type: "image/x-icon" };
  if (buf.subarray(0, 5).toString().includes("<svg")) return { ext: "svg", type: "image/svg+xml" };
  return null;
}

/** deterministic monogram tile so misses still look designed */
function monogram(name, seedStr) {
  let h = 0;
  for (const ch of seedStr ?? name) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const hues = [8, 16, 200, 186, 26, 350];
  const hue = hues[h % hues.length];
  const initials = name
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => [...w][0])
    .join("");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><rect width="96" height="96" fill="#efeae1"/><circle cx="48" cy="48" r="46" fill="#e7dfd2"/><text x="48" y="60" font-family="Georgia,'Noto Serif SC',serif" font-size="34" font-weight="600" fill="#8c1515" text-anchor="middle">${initials}</text></svg>`;
  return Buffer.from(svg);
}

async function resolve(list, prefix) {
  const out = {};
  for (const item of list) {
    let accepted = null;
    for (const url of item.cands) {
      const buf = await get(url);
      const kind = sniff(buf);
      if (!kind) continue;
      const file = `${prefix}-${item.id}.${kind.ext}`;
      writeFileSync(join(OUT, file), buf);
      accepted = { file, sourceUrl: url, bytes: buf.length };
      break;
    }
    if (!accepted) {
      const file = `${prefix}-${item.id}.svg`;
      writeFileSync(
        join(OUT, file),
        monogram(item.name ?? "", item.label ?? item.id),
      );
      accepted = { file, sourceUrl: "monogram-fallback", bytes: statSync(join(OUT, file)).size };
    }
    out[item.id] = { ...accepted, name: item.name ?? item.label };
    console.log(`[${prefix}] ${item.id} ← ${accepted.sourceUrl.slice(0, 72)} (${accepted.bytes}B)`);
  }
  return out;
}

const people = await resolve(PEOPLE, "p");
const orgs = await resolve(ORGS, "o");

writeFileSync(
  join(ROOT, "apps/web/src/lib/identities.generated.json"),
  JSON.stringify({ schema: "mse435-identities/v1", fetched: new Date().toISOString(), people, orgs }, null, 2),
);

console.log(`done → ${OUT}`);
