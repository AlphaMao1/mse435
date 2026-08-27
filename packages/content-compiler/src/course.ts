import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import {
  type ArticleModel,
  type Diagnostic,
  type FigureRef,
} from "@mse435/content-schema";
import { compileLecture } from "./compile.js";
import { collectSeeds, buildRegistry, crosslink, normalizeUrl, forEachBlock, type SourceManifest } from "./sources.js";

export interface CourseCompileResult {
  articles: ArticleModel[];
  registry: ReturnType<typeof buildRegistry>["records"];
  figures: FigureRef[];
  diagnostics: Diagnostic[];
  manifest: SourceManifest;
}

export function compileCourse(contentRoot: string): CourseCompileResult {
  const lecturesDir = join(contentRoot, "lectures");
  const files = readdirSync(lecturesDir)
    .filter((f) => /^lecture-\d+\.md$/.test(f))
    .sort();

  const articles: ArticleModel[] = [];
  const perFileExtras = new Map<string, { internalLinks: { href: string }[]; images: { url: string; alt: string }[] }>();

  for (const f of files) {
    const { model } = compileLecture(join(lecturesDir, f), contentRoot);
    const extras = model as ArticleModel & {
      _internalLinks?: { href: string }[];
      _images?: { url: string; alt: string }[];
    };
    perFileExtras.set(model.id, { internalLinks: extras._internalLinks ?? [], images: extras._images ?? [] });
    delete (model as Record<string, unknown>)._internalLinks;
    delete (model as Record<string, unknown>)._images;
    articles.push(model);
  }

  /* previous / next chain by lecture number */
  const ordered = [...articles].sort((a, b) => a.lectureNumber - b.lectureNumber);
  ordered.forEach((a, i) => {
    const p = ordered[i - 1];
    const n = ordered[i + 1];
    if (p) a.previous = { id: p.id, slug: p.slug, title: p.title };
    if (n) a.next = { id: n.id, slug: n.slug, title: n.title };
  });

  /* source registry */
  let manifest: SourceManifest = { schema: "mse435-sources/v1", lectures: {} };
  try {
    manifest = JSON.parse(readFileSync(join(contentRoot, "sources/manifest.json"), "utf8")) as SourceManifest;
  } catch {
    manifest = { schema: "mse435-sources/v1", lectures: {} };
  }

  const reg = buildRegistry(collectSeeds(ordered, manifest));
  crosslink(ordered, reg);

  /* figure manifest */
  const figures: FigureRef[] = ordered.flatMap((a) => a.figures);

  /* course-level diagnostics */
  const diagnostics: Diagnostic[] = ordered.flatMap((a) => a.diagnostics);

  // global duplicate semantic ids
  const seen = new Map<string, string>();
  for (const a of ordered)
    for (const b of a.blocks) {
      if (seen.has(b.id)) {
        diagnostics.push({
          severity: "error",
          file: a.id,
          code: "block-duplicate-global",
          message: `语义块 ID 跨课程重复：${b.id}`,
        });
      }
      seen.set(b.id, a.id);
    }

  // unresolved in-text/block sources (URL present but not registered → registry gap)
  for (const rec of reg.records) {
    if (!rec.url && !rec.originalAsset) {
      diagnostics.push({ severity: "error", file: "sources", code: "source-invalid", message: `${rec.id}: 无 URL 与资产` });
    }
  }
  void normalizeUrl;

  // external URLs that appear in prose but nowhere in the registry are still fine;
  // footnote-less blocks keep their raw URL rendered as plain link.
  void forEachBlock;

  // internal relative-link validation
  for (const a of ordered) {
    const extras = perFileExtras.get(a.id)!;
    for (const l of extras.internalLinks) validateInternal(l.href, ordered, a.id, diagnostics);
  }

  return { articles: ordered, registry: reg.records, figures, diagnostics, manifest };
}

function validateInternal(href: string, all: ArticleModel[], fileId: string, diags: Diagnostic[]): void {
  if (/^https?:\/\//i.test(href)) return; // external audited separately
  const [path, anchor] = href.split("#");
  if (!path) return; // pure anchor within same doc
  const m = path.match(/lecture-(\d+)/);
  if (!m) return;
  const target = all.find((x) => x.id === `lecture-${m[1].padStart(2, "0")}`);
  if (!target) {
    diags.push({ severity: "error", file: fileId, code: "link-broken", message: `内部链接目标不存在：${href}` });
    return;
  }
  if (anchor) {
    const ok =
      target.headings.some((h) => h.anchor === anchor) ||
      target.blocks.some((b) => b.anchor === anchor);
    if (!ok)
      diags.push({ severity: "error", file: fileId, code: "link-anchor", message: `锚点不存在：${href}` });
  }
}
