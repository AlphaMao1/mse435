import { z } from "zod";

/* ------------------------------------------------------------------ */
/* Canonical frontmatter                                               */
/* ------------------------------------------------------------------ */

export const SpeakerSchema = z.object({
  name: z.string().min(1),
  role: z.string().min(1).default("speaker"),
  organization: z.string().optional(),
});

export const FrontmatterSchema = z.object({
  schema: z.literal("mse435/v1"),
  type: z.literal("lecture"),
  id: z.string().regex(/^lecture-\d{2}$/),
  course: z.string().min(1),
  lecture: z.number().int().positive(),
  week: z.number().int().positive(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  slug: z.string().regex(/^[a-z0-9-]+$/),
  title: z.string().min(1),
  title_en: z.string().min(1).optional(),
  speakers: z.array(SpeakerSchema).min(1),
  language: z.literal("zh-CN"),
  status: z.literal("canonical"),
  summary: z.string().min(1),
  topics: z.array(z.string()).default([]),
  guests: z.array(SpeakerSchema).optional(),
  series_position: z.string().optional(),
  hero_asset: z.string().optional(),
  related: z.array(z.string()).optional(),
  reading_ids: z.array(z.string()).optional(),
  source_manifest: z.string().optional(),
  description: z.string().optional(),
  updated: z.string().optional(),
});
export type Frontmatter = z.infer<typeof FrontmatterSchema>;

/* ------------------------------------------------------------------ */
/* Semantic blocks                                                     */
/* ------------------------------------------------------------------ */

export const BLOCK_TYPES = [
  "course-claim",
  "figure",
  "figure-spec",
  "user-insight",
  "external-research",
  "speaker-prediction",
  "qa",
  "context-card",
  "calculation",
] as const;
export type BlockType = (typeof BLOCK_TYPES)[number];

export const BLOCK_ORIGINS = [
  "course",
  "assigned-reading",
  "user",
  "external",
  "editor",
  "user+external",
  "course+editor",
] as const;
export type BlockOrigin = (typeof BLOCK_ORIGINS)[number];

/** Raw metadata attached to an `mse435:block` comment, before validation. */
export interface RawBlockMeta {
  id?: string;
  type?: string;
  origin?: string;
  time?: string;
  speaker?: string;
  asset?: string;
  source?: string;
  provenance?: string;
  alt?: string;
  term?: string;
  status?: string;
}

export const SemanticBlockSchema = z.object({
  id: z.string().min(1),
  type: z.enum(BLOCK_TYPES),
  origin: z.enum(BLOCK_ORIGINS).optional(),
  time: z.string().optional(),
  speaker: z.string().optional(),
  asset: z.string().optional(),
  webAsset: z.string().optional(),
  source: z.string().optional(),
  provenance: z.string().optional(),
  alt: z.string().optional(),
  term: z.string().optional(),
  status: z.string().optional(),
  /** stable DOM anchor for deep links */
  anchor: z.string(),
  /** resolved Source Registry ID when a source URL is present */
  sourceId: z.string().optional(),
});
export type SemanticBlock = z.infer<typeof SemanticBlockSchema>;

/* ------------------------------------------------------------------ */
/* Article model                                                       */
/* ------------------------------------------------------------------ */

export const HeadingNodeSchema = z.object({
  level: z.number().int().min(1).max(6),
  text: z.string(),
  anchor: z.string(),
});

/**
 * A semantic block segment as it appears in the article flow.
 * `payload` nodes are the primary figure/quote/table content owned by the
 * block; `flow` nodes are interpretation or narrative that belongs to the
 * normal reading stream and is rendered without block chrome.
 */
export const BlockSegmentSchema = z.object({
  kind: z.literal("block"),
  meta: SemanticBlockSchema,
  payloadHtml: z.string().array(),
  payloadKind: z.enum([
    "image",          // original asset figure
    "figure-spec",    // design-required editorial figure
    "quote",          // user insight / external research / prediction
    "qa",
    "prose",          // claim / calculation / context rendered in flow
  ]),
  flowHtml: z.string().array(),
  textExcerpt: z.string(),
});
export type BlockSegment = z.infer<typeof BlockSegmentSchema>;

export const ProseSegmentSchema = z.object({
  kind: z.literal("prose"),
  html: z.string(),
});
export type ProseSegment = z.infer<typeof ProseSegmentSchema>;

export const HeadingSegmentSchema = z.object({
  kind: z.literal("heading"),
  level: z.number().int().min(2).max(6),
  text: z.string(),
  anchor: z.string(),
});
export type HeadingSegment = z.infer<typeof HeadingSegmentSchema>;

export const ArticleNodeSchema = z.discriminatedUnion("kind", [
  HeadingSegmentSchema,
  ProseSegmentSchema,
  BlockSegmentSchema,
]);
export type ArticleNode = z.infer<typeof ArticleNodeSchema>;

export const FootnoteSchema = z.object({
  label: z.string(),
  index: z.number().int(),
  html: z.string(),
  urls: z.string().array(),
  sourceIds: z.string().array(),
});
export type Footnote = z.infer<typeof FootnoteSchema>;

export const FigureRefSchema = z.object({
  id: z.string(),
  lectureId: z.string(),
  kind: z.enum(["asset-figure", "figure-spec"]),
  alt: z.string().optional(),
  asset: z.string().optional(),
  webAsset: z.string().optional(),
  sourceUrl: z.string().optional(),
  sourceIds: z.string().array(),
  provenance: z.string().optional(),
  title: z.string().optional(),
});
export type FigureRef = z.infer<typeof FigureRefSchema>;

export const DiagnosticSchema = z.object({
  severity: z.enum(["error", "warning"]),
  file: z.string(),
  code: z.string(),
  message: z.string(),
});
export type Diagnostic = z.infer<typeof DiagnosticSchema>;

export const ArticleModelSchema = z.object({
  schemaVersion: z.literal("mse435-article/v1"),
  id: z.string(),
  slug: z.string(),
  title: z.string(),
  titleEn: z.string().optional(),
  date: z.string(),
  week: z.number().int(),
  lectureNumber: z.number().int(),
  language: z.string(),
  summary: z.string(),
  speakers: z.array(SpeakerSchema),
  topics: z.array(z.string()),
  readingIds: z.array(z.string()),
  headings: z.array(HeadingNodeSchema),
  nodes: z.array(ArticleNodeSchema),
  blocks: z.array(SemanticBlockSchema),
  figures: z.array(FigureRefSchema),
  footnotes: z.array(FootnoteSchema),
  sourceIds: z.array(z.string()),
  previous: z
    .object({ id: z.string(), slug: z.string(), title: z.string() })
    .optional(),
  next: z
    .object({ id: z.string(), slug: z.string(), title: z.string() })
    .optional(),
  diagnostics: z.array(DiagnosticSchema),
  stats: z.record(z.string(), z.union([z.number(), z.string()])),
});
export type ArticleModel = z.infer<typeof ArticleModelSchema>;

/* ------------------------------------------------------------------ */
/* Source registry / manifests                                         */
/* ------------------------------------------------------------------ */

export const SOURCE_TYPES = [
  "official-video",
  "official-materials",
  "assigned-reading",
  "course-site",
  "asset-provenance",
  "external-research",
  "footnote-source",
] as const;
export type SourceType = (typeof SOURCE_TYPES)[number];

export const SourceRecordSchema = z.object({
  id: z.string(),
  url: z.string(),
  sourceType: z.enum(SOURCE_TYPES),
  title: z.string().optional(),
  author: z.string().optional(),
  publisher: z.string().optional(),
  publishedDate: z.string().optional(),
  relatedLectures: z.array(z.string()),
  relatedBlocks: z.array(z.string()),
  relatedFigures: z.array(z.string()),
  timeRanges: z.array(z.string()),
  originalAsset: z.string().optional(),
  provenanceNote: z.string().optional(),
});
export type SourceRecord = z.infer<typeof SourceRecordSchema>;

export const FigureManifestEntrySchema = z.object({
  id: z.string(),
  lectureId: z.string(),
  kind: z.enum(["asset-figure", "figure-spec"]),
  implementation: z.enum([
    "original-image",
    "editorial-static-svg",
    "html-diagram",
    "explainer-enhanced",
  ]),
  title: z.string(),
});
export type FigureManifestEntry = z.infer<typeof FigureManifestEntrySchema>;
