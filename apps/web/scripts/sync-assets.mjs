import { cpSync, existsSync, mkdirSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const here = fileURLToPath(new URL("..", import.meta.url)); // apps/web/
const srcAssets = join(here, "../../content/assets");
const dest = join(here, "public");

if (!existsSync(srcAssets)) {
  console.error(`[sync-assets] missing ${srcAssets} — run the compiler first (content/ lives at repo root)`);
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

function count(dir) {
  return readdirSync(dir).length;
}
console.log(
  `[sync-assets] assets: ${count(join(dest, "assets"))} lectures · data files synced`,
);
void statSync;
