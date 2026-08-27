import type { ArticleModel } from "@mse435/content-schema";

/* Compiled Article Models are produced by the independent content compiler
   into <repo>/build/content-model/. The renderer consumes the JSON contract;
   it never parses Canonical Markdown itself. */

interface CourseIndex {
  schema: string;
  course: string;
  title: string;
  language: string;
  lectures: {
    id: string;
    slug: string;
    lectureNumber: number;
    week: number;
    date: string;
    title: string;
    titleEn?: string;
    summary: string;
    speakers: { name: string; role?: string; organization?: string }[];
    topics: string[];
    blockCount: number;
    figureCount: number;
  }[];
}

const modelFiles = import.meta.glob("../../../../build/content-model/article-model/*.json", {
  eager: true,
}) as Record<string, { default: unknown }>;

const indexFile = import.meta.glob("../../../../build/content-model/course.json", {
  eager: true,
}) as Record<string, { default: unknown }>;

function pick<T>(mods: Record<string, { default: unknown }>, suffixTest: RegExp): T | undefined {
  const key = Object.keys(mods).find((k) => suffixTest.test(k));
  return key ? (mods[key].default as T) : undefined;
}

export const course = pick<CourseIndex>(indexFile, /course\.json$/)!;

export const articlesById = new Map<string, ArticleModel>();
for (const [path, mod] of Object.entries(modelFiles)) {
  const m = path.match(/lecture-(\d+)\.json$/);
  if (!m) continue;
  const a = ArticleModelSchema_safe(mod.default);
  articlesById.set(a.id, a);
}

// zod-lite validation guard without importing runtime zod here
function ArticleModelSchema_safe(x: unknown): ArticleModel {
  const r = x as ArticleModel;
  if (!r || typeof r.id !== "string" || !Array.isArray(r.nodes)) {
    throw new Error("invalid article model JSON");
  }
  return r;
}

/** Lectures joined with compiled models, in canonical order. */
export function orderedArticles(): { index: CourseIndex["lectures"][number]; article: ArticleModel }[] {
  return course.lectures
    .map((idx) => ({ index: idx, article: articlesById.get(idx.id)! }))
    .filter((x) => Boolean(x.article));
}

export function articleBySlug(slug: string): { index: CourseIndex["lectures"][number]; article: ArticleModel } | undefined {
  return orderedArticles().find((x) => x.index.slug === slug);
}

export interface SourceRecordLite {
  id: string;
  url: string;
  sourceType: string;
  title?: string;
  publisher?: string;
  publishedDate?: string;
  relatedLectures: string[];
  relatedBlocks: string[];
  relatedFigures: string[];
  timeRanges: string[];
  originalAsset?: string;
  provenanceNote?: string;
}

const registryFile = import.meta.glob("../../../../build/content-model/source-registry.json", {
  eager: true,
}) as Record<string, { default: { sources: SourceRecordLite[] } }>;

export function sourcesSync(): SourceRecordLite[] {
  const key = Object.keys(registryFile)[0];
  return key ? registryFile[key].default.sources : [];
}

export function sourceById(id: string): SourceRecordLite | undefined {
  return sourcesSync().find((s) => s.id === id);
}

/** figure layout modes are editorial rules (see lib/figureLayouts.ts) */
export type FigureMode = "reading" | "wide" | "stage";

