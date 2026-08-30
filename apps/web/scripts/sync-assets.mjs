import { cpSync, existsSync, mkdirSync, readFileSync, writeFileSync, readdirSync, rmSync, statSync } from "node:fs";
import { dirname, extname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const here = fileURLToPath(new URL("..", import.meta.url)); // apps/web/
const srcAssets = join(here, "../../content/assets");
const dest = join(here, "public");

if (!existsSync(srcAssets)) {
  console.error(`[sync-assets] missing ${srcAssets}`);
  process.exit(1);
}
mkdirSync(dest, { recursive: true });
cpSync(srcAssets, join(dest, "assets"), { recursive: true });

// expose slim build outputs as static JSON for lazy client fetching
const modelDir = join(here, "../../build/content-model");
if (!existsSync(modelDir)) {
  console.error("[sync-assets] build/content-model missing — run `pnpm compile` first");
  process.exit(1);
}
const dataDir = join(dest, "data");
mkdirSync(dataDir, { recursive: true });
for (const f of ["source-registry.json", "search-records.json", "course.json"]) {
  const p = join(modelDir, f);
  if (existsSync(p)) cpSync(p, join(dataDir, f));
}

/* ---------------------------------------------------------------
   intrinsic-size manifest — renderer uses natural sizes so small
   slide reconstructions are never upscaled into blur
   --------------------------------------------------------------- */
function dim(buf) {
  if (buf.length > 24 && buf[0] === 0x89 && buf[1] === 0x50) {
    return { w: buf.readUInt32BE(16), h: buf.readUInt32BE(20) };
  }
  if (buf[0] === 0xff && buf[1] === 0xd8) {
    let o = 2;
    while (o < buf.length - 9) {
      if (buf[o] !== 0xff) {
        o++;
        continue;
      }
      const marker = buf[o + 1];
      const len = buf.readUInt16BE(o + 2);
      if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) {
        return { w: buf.readUInt16BE(o + 7), h: buf.readUInt16BE(o + 5) };
      }
      o += 2 + len;
    }
    return null;
  }
  if (buf.length > 30 && buf.subarray(8, 12).toString() === "WEBP") {
    const fmt = buf.subarray(12, 16).toString();
    try {
      if (fmt === "VP8 ") return { w: buf.readUInt16LE(26) & 0x3fff, h: buf.readUInt16LE(28) & 0x3fff };
      if (fmt === "VP8L") {
        const b = buf.readUInt32LE(21);
        return { w: (b & 0x3fff) + 1, h: ((b >> 14) & 0x3fff) + 1 };
      }
      if (fmt === "VP8X") {
        return {
          w: 1 + (buf[24] | (buf[25] << 8) | (buf[26] << 16)),
          h: 1 + (buf[27] | (buf[28] << 8) | (buf[29] << 16)),
        };
      }
    } catch {
      return null;
    }
    return null;
  }
  return null;
}

function walkImg(dir, acc = []) {
  for (const f of readdirSync(dir)) {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) walkImg(p, acc);
    else if (/\.(png|jpe?g|webp)$/i.test(f)) acc.push(p);
  }
  return acc;
}

const manifest = {};
const responsiveDir = join(dest, "assets-responsive");
if (relative(dest, responsiveDir).startsWith("..")) throw new Error(`unsafe responsive asset path: ${responsiveDir}`);
rmSync(responsiveDir, { recursive: true, force: true });
mkdirSync(responsiveDir, { recursive: true });
let variantCount = 0;
for (const p of walkImg(join(dest, "assets"))) {
  const d = dim(readFileSync(p));
  if (!d) continue;
  const rel = p.slice(join(dest, "assets").length + 1).split(/[\\/]/).join("/");
  const variants = [];
  if (d.w > 640) {
    const widths = [...new Set([640, 960, 1280, 1600, 2160, d.w].filter((width) => width <= d.w))].sort(
      (a, b) => a - b,
    );
    const extension = extname(rel);
    const stem = rel.slice(0, -extension.length);
    for (const width of widths) {
      const outRel = `${stem}-${width}.webp`;
      const outPath = join(responsiveDir, outRel);
      mkdirSync(dirname(outPath), { recursive: true });
      await sharp(p).resize({ width, withoutEnlargement: true }).webp({ quality: 82, effort: 4 }).toFile(outPath);
      variants.push({ src: `/assets-responsive/${outRel}`, width });
      variantCount++;
    }
  }
  manifest[`/assets/${rel}`] = { ...d, variants };
}
writeFileSync(join(dataDir, "images.json"), JSON.stringify(manifest));

console.log(`[sync-assets] ${Object.keys(manifest).length} assets + ${variantCount} responsive variants synced`);
