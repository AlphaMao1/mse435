import type { Root, RootContent } from "mdast";
import { BLOCK_SENTINEL_PREFIX } from "./parse.js";
import type { RawBlockMeta, BlockType } from "@mse435/content-schema";
import { stripMarkdown } from "./util.js";

export interface PendingBlock {
  meta: RawBlockMeta;
  nodes: RootContent[];
  minLevel?: number;
}

export interface AssembleResult {
  /** merged heading/prose/block stream */
  stream: StreamItem[];
  /** order of first-use of footnote labels */
  fnOrder: string[];
  undefinedRefs: string[];
  unusedDefs: string[];
  internalLinks: { href: string }[];
  images: { url: string; alt: string }[];
  urlsFound: Set<string>;
  rawHtmlWarnings: string[];
}

export type StreamItem =
  | { kind: "heading"; level: number; text: string }
  | { kind: "prose"; nodes: RootContent[] }
  | { kind: "block"; meta: RawBlockMeta; payload: RootContent[]; flow: RootContent[] };

export function isSentinel(node: RootContent): number | null {
  if (node.type !== "paragraph") return null;
  const first = node.children[0];
  if (!first || first.type !== "text") return null;
  const m = first.value.match(
    new RegExp(`^\\uE000MSE435BLOCK(\\d+)\\uE001\\s*$`),
  );
  return m ? Number(m[1]) : null;
}

/**
 * Walk the top-level document and partition it into headings, plain-prose
 * groups and semantic block regions. Ownership follows the frozen rule:
 *
 * - a sentinel claims following siblings until the next sentinel,
 *   an incompatible heading, or end of section;
 * - `qa` owns its question heading plus deeper subsections;
 * - every other type closes at any heading;
 * - payload vs. flow is decided afterwards by type-specific splitters.
 */
export function assemble(bodyAst: Root, rawBlocks: RawBlockMeta[]): AssembleResult {
  const stream: StreamItem[] = [];
  const fnOrder: string[] = [];
  const definedFns = new Set<string>();
  const referencedFns = new Set<string>();
  const undefinedRefs: string[] = [];
  const internalLinks: { href: string }[] = [];
  const images: { url: string; alt: string }[] = [];
  const urlsFound = new Set<string>();
  const rawHtmlWarnings: string[] = [];

  // pass 0: footnote labels + link/image/url harvesting
  harvest(bodyAst, { fnOrder, definedFns, referencedFns, undefinedRefs, internalLinks, images });

  let pending: PendingBlock | null = null;
  let proseRun: RootContent[] = [];

  const flushProse = () => {
    if (proseRun.length) {
      stream.push({ kind: "prose", nodes: proseRun });
      proseRun = [];
    }
  };
  const flushPending = () => {
    if (pending) {
      const { payload, flow } = splitPayload(pending);
      stream.push({ kind: "block", meta: pending.meta, payload, flow });
      pending = null;
    }
  };

  for (const node of bodyAst.children) {
    const sIdx = isSentinel(node);
    if (sIdx != null) {
      flushProse();
      flushPending();
      pending = { meta: rawBlocks[sIdx] ?? {}, nodes: [], minLevel: undefined };
      continue;
    }
    if (!pending) {
      if (node.type === "heading") {
        flushProse();
        stream.push({ kind: "heading", level: node.depth, text: plainText(node) });
      } else {
        proseRun.push(node);
      }
      continue;
    }
    // currently owning a block region
    if (node.type === "heading") {
      if (ownedType(pending) === "qa") {
        if (pending.minLevel === undefined) {
          pending.minLevel = node.depth;
          pending.nodes.push(node);
          continue;
        }
        if (node.depth > pending.minLevel) {
          pending.nodes.push(node);
          continue;
        }
      }
      flushPending();
      flushProse();
      stream.push({ kind: "heading", level: node.depth, text: plainText(node) });
      continue;
    }
    pending.nodes.push(node);
  }
  flushProse();
  flushPending();

  collectDefined(bodyAst, definedFns);
  for (const label of referencedFns) if (!definedFns.has(label)) undefinedRefs.push(label);

  const unusedDefs: string[] = [];
  for (const d of definedFns) if (!referencedFns.has(d)) unusedDefs.push(d);

  return { stream, fnOrder, undefinedRefs, unusedDefs, internalLinks, images, urlsFound, rawHtmlWarnings };

  function ownedType(p: PendingBlock): BlockType | "unknown" {
    return (p.meta.type as BlockType) ?? "unknown";
  }

  /* ------------------------- traversal helpers ------------------------ */

  function harvest(
    root: Root,
    acc: {
      fnOrder: string[];
      definedFns: Set<string>;
      referencedFns: Set<string>;
      undefinedRefs: string[];
      internalLinks: { href: string }[];
      images: { url: string; alt: string }[];
    },
  ): void {
    visit(root);
    function visit(n: unknown): void {
      if (!n || typeof n !== "object") return;
      const node = n as Record<string, unknown> & { type: string };
      switch (node.type) {
        case "footnoteReference": {
          const label = String(node.identifier ?? node.label ?? "");
          if (!acc.referencedFns.has(label)) {
            acc.fnOrder.push(label);
            acc.referencedFns.add(label);
          }
          break;
        }
        case "footnoteDefinition":
          break; // definitions collected separately
        case "link": {
          const url = String(node.url ?? "");
          if (/^(https?:|\/|#|\.\/|\.\.\/)/i.test(url) && !url.startsWith("#")) {
            acc.internalLinks.push({ href: url });
          }
          visitChildren(node);
          break;
        }
        case "image": {
          acc.images.push({ url: String(node.url ?? ""), alt: String(node.alt ?? "") });
          break;
        }
        default:
          visitChildren(node);
      }
    }
    function visitChildren(x: unknown): void {
      const kids = (x as { children?: unknown })?.children;
      if (Array.isArray(kids)) for (const c of kids) visit(c);
    }
  }

  function collectDefined(root: Root, set: Set<string>): void {
    (function walk(n: { children?: unknown[] }) {
      if (Array.isArray(n.children))
        for (const c of n.children) {
          const r = c as Record<string, unknown>;
          if (r.type === "footnoteDefinition") set.add(String(r.identifier ?? r.label ?? ""));
          walk(c as { children?: unknown[] });
        }
    })(root);
  }
}

function plainText(node: { children?: unknown[] }): string {
  let out = "";
  (function walk(n: unknown) {
    if (!n || typeof n !== "object") return;
    const r = n as Record<string, unknown>;
    if (r.type === "text" || r.type === "inlineCode") out += String(r.value ?? "");
    if (Array.isArray(r.children)) r.children.forEach(walk);
  })(node);
  return out.trim();
}

/* ------------------------------------------------------------------ */
/* payload / flow splitting                                            */
/* ------------------------------------------------------------------ */

function nodeText(n: RootContent): string {
  return stripMarkdown(rawText(n));
}
function rawText(n: unknown): string {
  let out = "";
  (function walk(x: unknown) {
    if (!x || typeof x !== "object") return;
    const r = x as Record<string, unknown>;
    if (r.type === "text" || r.type === "inlineCode") out += String(r.value ?? "");
    if (r.type === "image") out += `![${String(r.alt ?? "")}](${String(r.url ?? "")})`;
    if (Array.isArray(r.children)) r.children.forEach(walk);
  })(n);
  return out;
}


/** Decide which owned nodes form the primary visual/quoted payload. */
export function splitPayload(pending: PendingBlock): { payload: RootContent[]; flow: RootContent[] } {
  const type = pending.meta.type;
  const nodes = pending.nodes;
  if (type === "qa") {
    // first heading was the question; everything else is the visible answer
    return { payload: nodes.filter((n) => n.type === "heading"), flow: nodes.filter((n) => n.type !== "heading") };
  }
  if (type === "figure") {
    const payload: RootContent[] = [];
    let i = 0;
    const isImgPara = (n: RootContent): boolean =>
      n.type === "paragraph" &&
      n.children.some((c) => c.type === "image") &&
      n.children.every(
        (c) => c.type === "image" || c.type === "text" || c.type === "emphasis",
      );
    /* a pure-emphasis paragraph = the italic *图 N：…* caption line */
    const isCaptionPara = (n: RootContent): boolean =>
      n.type === "paragraph" &&
      n.children.length === 1 &&
      n.children[0].type === "emphasis";
    while (i < nodes.length) {
      if (isImgPara(nodes[i])) {
        payload.push(nodes[i]);
        i++;
        if (i < nodes.length && isCaptionPara(nodes[i])) {
          payload.push(nodes[i]);
          i++;
        }
        continue;
      }
      break;
    }
    return { payload, flow: nodes.slice(i) };
  }
  if (type === "figure-spec") {
    const first = nodes[0];
    if (first?.type === "table") return { payload: [first], flow: nodes.slice(1) };
    if (
      first?.type === "paragraph" &&
      ((first.children.filter((c) => c.type === "inlineCode").length === 1 && first.children.length <= 3) ||
        /^编辑图说明/.test(nodeText(first)))
    ) {
      return { payload: [first], flow: nodes.slice(1) };
    }
    return { payload: [], flow: nodes };
  }
  if (type === "user-insight" || type === "external-research" || type === "speaker-prediction") {
    const payload: RootContent[] = [];
    let i = 0;
    while (i < nodes.length && nodes[i].type === "blockquote") payload.push(nodes[i++]);
    return { payload, flow: nodes.slice(i) };
  }
  // course-claim / calculation / context-card stay wholly in flow
  return { payload: [], flow: nodes };
}
