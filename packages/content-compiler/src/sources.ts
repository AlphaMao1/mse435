import type { ArticleModel, FigureRef, SemanticBlock, SourceRecord, Diagnostic } from "@mse435/content-schema";

export function normalizeUrl(u: string): string {
  try {
    const parsed = new URL(u);
    ["utm_source", "utm_medium", "utm_campaign", "utm_content"].forEach((k) => parsed.searchParams.delete(k));
    let s = parsed.toString();
    if (s.endsWith("/")) s = s.slice(0, -1);
    return s;
  } catch {
    return u;
  }
}

export interface RegistrySeed {
  url: string;
  sourceType: SourceRecord["sourceType"];
  title?: string;
  publisher?: string;
  publishedDate?: string;
  originalAsset?: string;
  provenanceNote?: string;
  lectureId: string;
}

/** per-lecture manifest shape from content/sources/manifest.json */
export interface SourceManifest {
  schema: string;
  lectures: Record<
    string,
    {
      official_video?: string;
      official_materials?: string;
      assigned_readings?: string[];
      assets?: Record<string, string>;
      external_research?: string[];
    }
  >;
}

/**
 * Seed order is deterministic (lecture number → official video → materials →
 * readings → external research → assets; then in-text block sources; then
 * footnote URLs). Stable IDs are ordinal `s01…`, independent of the URL
 * itself so later URL edits do not invalidate inbound references.
 */
export function collectSeeds(articles: ArticleModel[], manifest: SourceManifest): RegistrySeed[] {
  const seeds: RegistrySeed[] = [];
  const push = (s: Omit<RegistrySeed, never>) => seeds.push(s);

  for (const a of articles) {
    const m = manifest.lectures[a.id] ?? {};
    if (m.official_video)
      push({
        url: m.official_video,
        sourceType: "official-video",
        title: `${a.title}｜课程官方录像`,
        publisher: "Stanford MS&E 435",
        lectureId: a.id,
      });
    if (m.official_materials)
      push({
        url: m.official_materials,
        sourceType: "course-site",
        title: "MS&E 435 课程官方材料页",
        publisher: "Stanford Graduate School of Business",
        lectureId: a.id,
      });
    for (const u of m.assigned_readings ?? [])
      push({
        url: u,
        sourceType: "assigned-reading",
        publisher: "Stanford MS&E 435 Assigned Reading",
        lectureId: a.id,
      });
    for (const u of m.external_research ?? []) push({ url: u, sourceType: "external-research", lectureId: a.id });
    for (const [assetPath, note] of Object.entries(m.assets ?? {}))
      push({
        url: "",
        sourceType: "asset-provenance",
        title: assetPath.split("/").pop() ?? assetPath,
        originalAsset: toWebAssetPath(assetPath),
        provenanceNote: note,
        lectureId: a.id,
      });
  }

  for (const a of articles) {
    forEachBlock(a.nodes, (b) => {
      if (b.source && /^https?:\/\//i.test(b.source))
        push({
          url: b.source,
          sourceType: b.type === "figure" || b.type === "figure-spec" ? "assigned-reading" : "external-research",
          lectureId: a.id,
        });
    });
    for (const fn of a.footnotes)
      for (const u of fn.urls) push({ url: u, sourceType: "footnote-source", lectureId: a.id });
  }
  return seeds;
}

function toWebAssetPath(p: string): string {
  return "/assets/" + p.replace(/^assets\//, "");
}

export function forEachBlock(nodes: ArticleModel["nodes"], fn: (b: SemanticBlock) => void): void {
  for (const n of nodes) if (n.kind === "block") fn(n.meta);
}

export interface BuiltRegistry {
  records: SourceRecord[];
  byNormUrl: Map<string, SourceRecord>;
}

export function buildRegistry(seeds: RegistrySeed[]): BuiltRegistry {
  const records: SourceRecord[] = [];
  const byKey = new Map<string, SourceRecord>();

  for (const seed of seeds) {
    const key = normalizeUrl(seed.url) + "\u0000" + (seed.originalAsset ?? "");
    let rec = byKey.get(key);
    if (!rec) {
      rec = {
        id: `s${String(records.length + 1).padStart(2, "0")}`,
        url: seed.url,
        sourceType: seed.sourceType,
        title: seed.title,
        author: undefined,
        publisher: seed.publisher,
        publishedDate: seed.publishedDate,
        relatedLectures: [],
        relatedBlocks: [],
        relatedFigures: [],
        timeRanges: [],
        originalAsset: seed.originalAsset,
        provenanceNote: seed.provenanceNote,
      };
      SourceRecord_checked(rec);
      byKey.set(key, rec);
      records.push(rec);
    }
    relink(rec, seed);
  }

  const byNormUrl = new Map<string, SourceRecord>();
  for (const r of records) if (r.url) byNormUrl.set(normalizeUrl(r.url), r);
  return { records, byNormUrl };
}

function SourceRecord_checked(r: SourceRecord): void {
  // structural guard; full zod validation happens over the final registry file
  if (!r.id || !r.sourceType) throw new Error("invalid source record");
}

function relink(rec: SourceRecord, seed: RegistrySeed): void {
  if (!rec.relatedLectures.includes(seed.lectureId)) rec.relatedLectures.push(seed.lectureId);
}

export function crosslink(
  articles: ArticleModel[],
  reg: BuiltRegistry,
): void {
  const { byNormUrl } = reg;
  for (const a of articles) {
    const ids = new Set<string>();

    for (const fn of a.footnotes) {
      const resolved: string[] = [];
      for (const u of fn.urls) {
        const rec = byNormUrl.get(normalizeUrl(u));
        if (!rec) continue;
        resolved.push(rec.id);
        if (!rec.relatedLectures.includes(a.id)) rec.relatedLectures.push(a.id);
      }
      fn.sourceIds.splice(0, fn.sourceIds.length, ...resolved);
      resolved.forEach((x) => ids.add(x));
    }

    forEachBlock(a.nodes, (b) => {
      if (b.source && /^https?:\/\//i.test(b.source)) {
        const rec = byNormUrl.get(normalizeUrl(b.source));
        if (!rec) return;
        if (!rec.relatedBlocks.includes(b.id)) rec.relatedBlocks.push(b.id);
        if (b.type === "figure" || b.type === "figure-spec")
          if (!rec.relatedFigures.includes(b.id)) rec.relatedFigures.push(b.id);
        if (b.time && !rec.timeRanges.includes(b.time)) rec.timeRanges.push(b.time);
        if (!rec.relatedLectures.includes(a.id)) rec.relatedLectures.push(a.id);
        b.sourceId = rec.id;
        ids.add(rec.id);
      }
    });

    for (const f of a.figures as FigureRef[]) {
      if (!f.sourceUrl) continue;
      const rec = byNormUrl.get(normalizeUrl(f.sourceUrl));
      if (!rec) continue;
      f.sourceIds = [rec.id];
      if (!rec.relatedFigures.includes(f.id)) rec.relatedFigures.push(f.id);
      ids.add(rec.id);
    }
    a.sourceIds = [...ids];
  }
}
