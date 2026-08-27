import { unified } from "unified";
import remarkParse from "remark-parse";
import remarkGfm from "remark-gfm";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import {
  ArticleModelSchema,
  SourceRecordSchema,
  type ArticleModel,
  type SourceRecord,
  type FigureRef,
  type Footnote,
  type Diagnostic,
  type SemanticBlock,
  type BlockSegment,
} from "@mse435/content-schema";
import { parseSource } from "./parse.js";
import { assemble, type StreamItem } from "./assemble.js";
import { block as serializeNode, serializeFootnoteBody, type SerializeCtx } from "./serialize.js";
import { slugify, stripMarkdown, assertUrlShape } from "./util.js";

/* ------------------------------------------------------------------ */
/* per-article compilation                                             */
/* ------------------------------------------------------------------ */

interface FnDef {
  children: unknown[];
}

export function compileLecture(
  filePath: string,
  contentRoot: string,
): { model: ArticleModel; fnIndex: Map<string, number> } {
  const file = filePath.slice(contentRoot.length + 1);
  const raw = readFileSync(filePath, "utf8");
  const { frontmatter: fm, body, rawBlocks } = parseSource(raw, file);

  const mdast = unified().use(remarkParse).use(remarkGfm).parse(body) as never as import("mdast").Root;

  const asm = assemble(mdast, rawBlocks);

  /* footnote indexes in first-reference order */
  const fnIndex = new Map<string, number>();
  asm.fnOrder.forEach((label, i) => fnIndex.set(label, i + 1));

  const diagnostics: Diagnostic[] = [];

  /* GFM leaves unresolvable footnote refs as literal text, so scan textually */
  {
    const defined = new Set<string>();
    for (const m of body.matchAll(/^\s{0,3}\[\^([^\s\]]+)\]:/gm)) defined.add(m[1]);
    for (const m of body.matchAll(/\[\^([^\s\]]+)\]/g)) {
      if (!defined.has(m[1])) {
        diagnostics.push({
          severity: "error",
          file,
          code: "footnote-undefined",
          message: `未定义的脚注引用 [^${m[1]}]`,
        });
      }
    }
  }

  for (const label of asm.undefinedRefs) {
    diagnostics.push({ severity: "error", file, code: "footnote-undefined", message: `未定义的脚注引用 [^${label}]` });
  }
  for (const label of asm.unusedDefs) {
    diagnostics.push({ severity: "warning", file, code: "footnote-unused", message: `脚注 [^${label}] 未被引用` });
  }

  /* ------------------------- serialization ctx ----------------------- */
  const urlsFound = new Set<string>();
  const rawHtmlWarnings: string[] = [];
  const makeCtx = (): SerializeCtx => ({ fnIndex, urls: urlsFound, rawHtmlWarnings });

  /* find footnoteDefinition subtrees */
  const fnDefs = new Map<string, FnDef>();
  (function walk(n: { children?: unknown[] }) {
    if (Array.isArray(n.children))
      for (const c of n.children) {
        const r = c as Record<string, unknown>;
        if (r.type === "footnoteDefinition") {
          fnDefs.set(String(r.identifier ?? r.label ?? ""), { children: r.children as unknown[] });
          continue; // do not recurse definitions into main flow
        }
        walk(c as { children?: unknown[] });
      }
  })(mdast);

  /* skip the H1 document title — it belongs to LectureHeader */
  let stream: StreamItem[] = asm.stream;
  if (stream.length && stream[0].kind === "heading" && stream[0].level === 1) {
    stream = stream.slice(1);
  }

  /* asset validator */
  const lecturesDir = dirname(filePath);
  const seenAnchors = new Set<string>();
  const uniqueAnchor = (base: string): string => {
    if (!seenAnchors.has(base)) {
      seenAnchors.add(base);
      return base;
    }
    let i = 2;
    while (seenAnchors.has(`${base}-${i}`)) i++;
    const out = `${base}-${i}`;
    seenAnchors.add(out);
    return out;
  };

  const headings: ArticleModel["headings"] = [];
  const nodes: ArticleModel["nodes"] = [];
  const blocks: SemanticBlock[] = [];
  const figures: FigureRef[] = [];

  const validateAssetFile = (rel: string) => {
    const diskPath = join(lecturesDir, rel);
    if (!existsSync(diskPath)) {
      diagnostics.push({ severity: "error", file, code: "asset-missing", message: `资产文件不存在：${rel}` });
    }
  };

  const renderInlineNodes = (list: unknown[]): string[] =>
    list
      .map((n) => {
        const r = n as Record<string, unknown>;
        if (r.type === "image") {
          validateAssetFile(String(r.url ?? ""));
        }
        return serializeNode(n as never, makeCtx()).trim();
      })
      .filter(Boolean);

  for (const item of stream) {
    if (item.kind === "heading") {
      if (item.level < 2 || item.level > 6) continue;
      const anchor = uniqueAnchor(slugify(item.text));
      headings.push({ level: item.level, text: item.text, anchor });
      nodes.push({ kind: "heading", level: item.level, text: item.text, anchor });
      continue;
    }
    if (item.kind === "prose") {
      const html = renderInlineNodes(item.nodes).join("\n");
      if (html) nodes.push({ kind: "prose", html });
      continue;
    }

    // semantic block region
    const meta = item.meta;
    if (!meta.id || !meta.type) {
      diagnostics.push({
        severity: "error",
        file,
        code: "block-malformed",
        message: `语义块缺少 id/type：${JSON.stringify(meta)}`,
      });
      continue;
    }
    if (meta.id && blocks.some((b) => b.id === meta.id)) {
      diagnostics.push({ severity: "error", file, code: "block-duplicate", message: `语义块 ID 重复：${meta.id}` });
      continue;
    }

    const payload = item.payload;
    const flow = item.flow;
    const anchor = uniqueAnchor(meta.id);
    /* a figure's primary image is carried by meta.webAsset; serializing the
       image paragraph again would double-render it */
    const dropStandaloneImageParas = (list: { type: string; children?: unknown[] }[]): typeof list =>
      list.filter(
        (n) =>
          !(
            n.type === "paragraph" &&
            n.children?.some((c) => (c as { type: string }).type === "image")
          ),
      );
    const stripsImages = meta.type === "figure" || Boolean(meta.asset);
    const payloadHtml = renderInlineNodes(stripsImages ? dropStandaloneImageParas(payload as never) : payload);
    const flowHtml = renderInlineNodes(stripsImages ? dropStandaloneImageParas(flow as never) : flow);
    const textExcerpt = plainOf(payload, flow);

    const sb: SemanticBlock = {
      id: meta.id,
      type: meta.type as SemanticBlock["type"],
      origin: meta.origin as SemanticBlock["origin"],
      time: meta.time,
      speaker: meta.speaker,
      asset: meta.asset,
      webAsset: meta.asset ? toWebAsset(meta.asset) : undefined,
      source: meta.source,
      provenance: meta.provenance,
      alt: meta.alt,
      term: meta.term,
      status: meta.status,
      anchor,
    };

    // semantic block validation
    const figureTypes = ["figure", "figure-spec"];
    if (figureTypes.includes(sb.type!)) {
      if (sb.type === "figure") {
        if (!sb.asset) diagnostics.push({ severity: "error", file, code: "figure-no-asset", message: `${sb.id}: figure 缺少 asset` });
        else validateAssetFile(sb.asset);
        if (!sb.alt) diagnostics.push({ severity: "error", file, code: "figure-no-alt", message: `${sb.id}: figure 缺少 alt` });
      }
    }
    if (sb.time && !/^\d{2}:\d{2}:\d{2}(-\d{2}:\d{2}:\d{2})?$/.test(sb.time)) {
      diagnostics.push({ severity: "warning", file, code: "time-format", message: `${sb.id}: time 口径 ${sb.time}` });
    }

    let payloadKind: BlockSegment["payloadKind"] = "prose";
    if (sb.type === "figure") payloadKind = "image";
    else if (sb.type === "figure-spec") payloadKind = "figure-spec";
    else if (sb.type === "qa") payloadKind = "qa";
    else if (["user-insight", "external-research", "speaker-prediction"].includes(sb.type!)) payloadKind = "quote";

    if (
      payloadKind !== "prose" &&
      payloadKind !== "image" &&
      payloadKind !== "figure-spec" && // formal visuals may exist without a seed payload
      payloadHtml.length === 0 &&
      !(payloadKind === "qa")
    ) {
      diagnostics.push({
        severity: "warning",
        file,
        code: "payload-empty",
        message: `${sb.id}: 未能识别主要展示内容（payload 为空）`,
      });
    }

    blocks.push(sb);
    nodes.push({ kind: "block", meta: sb, payloadHtml, payloadKind, flowHtml, textExcerpt });

    /* figure refs */
    if (sb.type === "figure" && sb.asset) {
      figures.push({
        id: sb.id,
        lectureId: fm.id,
        kind: "asset-figure",
        alt: sb.alt,
        asset: sb.asset,
        webAsset: toWebAsset(sb.asset),
        sourceUrl: sb.source,
        sourceIds: [],
        provenance: sb.provenance,
      });
    } else if (sb.type === "figure-spec") {
      figures.push({
        id: sb.id,
        lectureId: fm.id,
        kind: "figure-spec",
        alt: sb.alt ?? textExcerpt.slice(0, 80),
        sourceUrl: sb.source,
        sourceIds: [],
        provenance: sb.provenance,
      });
    }
  }

  /* images inside plain prose/figures already validated via renderInlineNodes */

  /* ---------------------------- footnotes ---------------------------- */
  const footnotes: Footnote[] = [];
  for (const [label, def] of fnDefs) {
    if (!fnIndex.has(label)) continue; // unused — already warned
    const urls = new Set<string>();
    const innerCtx: SerializeCtx = { fnIndex, urls, rawHtmlWarnings };
    const html = serializeFootnoteBody(def.children as never, innerCtx);
    for (const u of urls) urlsFound.add(u);
    footnotes.push({ label, index: fnIndex.get(label)!, html, urls: [...urls], sourceIds: [] });
  }
  footnotes.sort((a, b) => a.index - b.index);

  if (rawHtmlWarnings.length > 0) {
    diagnostics.push({
      severity: "error",
      file,
      code: "raw-html",
      message: `出现无法安全处理的原始 HTML：${rawHtmlWarnings.slice(0, 3).join(" | ")}`,
    });
  }

  /* internal link audit lives at course level (needs all slugs) */
  const hanCount = stripMarkdown(body).replace(/[^\u4e00-\u9fff]/g, "").length;
  const stats: Record<string, string | number> = {
    chars: raw.length,
    chars_cn: hanCount,
    reading_minutes: Math.max(3, Math.round(hanCount / 430)),
    semantic_blocks: blocks.length,
    figures: figures.length,
    qa: blocks.filter((b) => b.type === "qa").length,
    user_insights: blocks.filter((b) => b.type === "user-insight").length,
    tables: countType(mdast.children, "table"),
  };

  const model: ArticleModel = {
    schemaVersion: "mse435-article/v1",
    id: fm.id,
    slug: fm.slug,
    title: fm.title,
    titleEn: fm.title_en,
    date: fm.date,
    week: fm.week,
    lectureNumber: fm.lecture,
    language: fm.language,
    summary: fm.summary,
    speakers: [...fm.speakers, ...(fm.guests ?? [])],
    topics: fm.topics ?? [],
    readingIds: fm.reading_ids ?? [],
    headings,
    nodes: ArticleModelSchema.shape.nodes.parse(nodes),
    blocks,
    figures,
    footnotes,
    sourceIds: [],
    previous: undefined,
    next: undefined,
    diagnostics,
    stats,
  };

  // stash internal links + footnote urls on the model wrapper for the registry step
  const withExtras = model as ArticleModel & {
    _internalLinks?: { href: string }[];
    _images?: { url: string; alt: string }[];
  };
  withExtras._internalLinks = asm.internalLinks;
  withExtras._images = asm.images;

  return { model, fnIndex };
}

function plainOf(payload: unknown[], flow: unknown[]): string {
  const texts: string[] = [];
  const grab = (x: unknown): void => {
    if (!x || typeof x !== "object") return;
    const r = x as Record<string, unknown>;
    if (r.type === "text" || r.type === "inlineCode") texts.push(String(r.value ?? ""));
    if (Array.isArray(r.children)) r.children.forEach(grab);
  };
  [...payload, ...flow].forEach(grab);
  return stripMarkdown(texts.join(" ")).slice(0, 300);
}

function toWebAsset(rel: string): string {
  return rel.replace(/^(\.\.\/)+assets\//, "/assets/");
}

function countType(list: unknown[], type: string): number {
  let n = 0;
  (function walk(x: unknown) {
    if (!x || typeof x !== "object") return;
    const r = x as Record<string, unknown>;
    if (r.type === type) n++;
    if (Array.isArray(r.children)) r.children.forEach(walk);
  })(list);
  return n;
}
