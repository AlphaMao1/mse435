import { parse as parseYaml } from "yaml";
import { FrontmatterSchema, type Frontmatter, type RawBlockMeta } from "@mse435/content-schema";

const FM_RE = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/;
// private-use delimiters survive CommonMark parsing unchanged (NUL does not)
export const BLOCK_SENTINEL_PREFIX = "\uE000MSE435BLOCK";
export const BLOCK_SENTINEL_SUFFIX = "\uE001";

export interface ParsedSource {
  frontmatter: Frontmatter;
  /** markdown body with frontmatter removed and semantic comments replaced by sentinel paragraphs */
  body: string;
  rawBlocks: RawBlockMeta[];
}

/**
 * Extract YAML frontmatter and replace every `mse435:block` HTML comment
 * with a unique sentinel line. Sentinels survive remark parsing as
 * paragraph nodes so ownership ranges can be reconstructed afterwards.
 */
export function parseSource(raw: string, file: string): ParsedSource {
  const fmMatch = raw.match(FM_RE);
  if (!fmMatch) {
    throw new Error(`${file}: missing YAML frontmatter`);
  }
  const fmData = parseYaml(fmMatch[1]);
  const fm = FrontmatterSchema.parse(fmData);

  let body = raw.slice(fmMatch[0].length);
  const rawBlocks: RawBlockMeta[] = [];
  let i = 0;
  body = body.replace(/<!--\s*mse435:block([\s\S]*?)-->/g, (_m, inner: string) => {
    const meta: RawBlockMeta = {};
    for (const line of String(inner).split(/\r?\n/)) {
      const t = line.trim();
      if (!t) continue;
      const idx = t.indexOf(":");
      if (idx <= 0) continue;
      const key = t.slice(0, idx).trim();
      const value = stripComment(t.slice(idx + 1).trim());
      const bag = meta as unknown as Record<string, string | undefined>;
      if (bag[key] !== undefined) continue;
      bag[key] = value;
    }
    rawBlocks.push(meta);
    return `\n\n${BLOCK_SENTINEL_PREFIX}${i++}${BLOCK_SENTINEL_SUFFIX}\n\n`;
  });

  return { frontmatter: fm, body, rawBlocks };
}

function stripComment(v: string): string {
  // values in canonical blocks are single-line scalars; drop ` #` inline notes
  const cut = v.indexOf(" #");
  return (cut === -1 ? v : v.slice(0, cut)).trim().replace(/^["']|["']$/g, "");
}
