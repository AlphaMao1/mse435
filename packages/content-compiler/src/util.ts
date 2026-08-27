/** HTML-escape a text node value. */
export function esc(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

const URL_SAFE = /^[a-z0-9\-._~:/?#[\]@!$&'()*+,;=%]+$/i;

/** Only allow http(s) and site-relative hrefs; anything else is dropped. */
export function safeHref(href: string): string | null {
  const h = href.trim();
  if (/^https?:\/\//i.test(h)) return h;
  if (/^(\/|#|\.\/|\.\.\/)/.test(h)) return h;
  return null;
}

export function assertUrlShape(url: string): boolean {
  return /^https?:\/\//i.test(url) && URL_SAFE.test(url);
}

/**
 * Deterministic anchor slugs that preserve CJK characters:
 * lowercase ASCII, keep CJK ideographs/kana/hangul, collapse separators.
 */
export function slugify(input: string): string {
  const s = input
    .trim()
    .toLowerCase()
    .replace(/[\s\u3000]+/g, "-")
    // strip punctuation except CJK word chars, hyphen and alphanumerics
    .replace(/[^\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}a-z0-9_-]/gu, "")
    .replace(/-{2,}/g, "-")
    .replace(/^-|-$/g, "");
  return s || "section";
}

/** Plain-text projection of a markdown fragment (used for excerpts/search). */
export function stripMarkdown(md: string): string {
  return md
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/^\s{0,3}#{1,6}\s+/gm, "")
    .replace(/^\s*>\s?/gm, "")
    .replace(/^\s*[-*+]\s+/gm, "")
    .replace(/^\s*\d+\.\s+/gm, "")
    .replace(/\|/g, " ")
    .replace(/[*_`~]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}
