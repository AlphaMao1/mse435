import type {
  BlockContent,
  DefinitionContent,
  List,
  PhrasingContent,
  Table,
  TableCell,
  TopLevelContent,
} from "mdast";
import { esc } from "./util.js";

export interface SerializeCtx {
  /** footnote label → display index, assigned in first-reference order */
  fnIndex: Map<string, number>;
  /** collect every http(s) URL found in links/images */
  urls: Set<string>;
  /** non-empty raw HTML nodes are rejected, not executed */
  rawHtmlWarnings: string[];
}

/* ------------------------------------------------------------------ */
/* block-level serialization                                           */
/* ------------------------------------------------------------------ */

/** Phrasing content rendered for table cells and headings (no blocks). */
function phr(node: PhrasingContent, ctx: SerializeCtx): string {
  switch (node.type) {
    case "text":
      return esc(node.value);
    case "emphasis":
      return `<em>${node.children.map((c) => phr(c, ctx)).join("")}</em>`;
    case "strong":
      return `<strong>${node.children.map((c) => phr(c, ctx)).join("")}</strong>`;
    case "delete":
      return `<del>${node.children.map((c) => phr(c, ctx)).join("")}</del>`;
    case "inlineCode":
      return `<code>${esc(node.value)}</code>`;
    case "break":
      return "<br />";
    case "link": {
      const href = safeLink(node.url);
      if (!href) return node.children.map((c) => phr(c, ctx)).join("");
      if (/^https?:\/\//i.test(href)) ctx.urls.add(href);
      const rel = /^https?:\/\//i.test(href) ? ' rel="noopener noreferrer nofollow"' : "";
      const target = /^https?:\/\//i.test(href) ? ' target="_blank"' : "";
      return `<a href="${escAttr(href)}"${target}${rel}>${node.children.map((c) => phr(c, ctx)).join("")}</a>`;
    }
    case "image": {
      const alt = escAlt(node.alt ?? "");
      if (/^https?:\/\//i.test(node.url)) ctx.urls.add(node.url);
      return `<img src="${escAttr(webPath(node.url))}" alt="${alt}" />`;
    }
    case "footnoteReference": {
      const idx = ctx.fnIndex.get(node.identifier);
      if (idx === undefined) {
        // undefined reference should have been caught upstream; degrade to text
        return `<sup>[?]</sup>`;
      }
      return (
        `<sup class="footnote-ref" id="fnref-${escAttr(node.identifier)}">` +
        `<a class="fn-hook" data-fn="${escAttr(node.identifier)}" href="#fn-${escAttr(node.identifier)}">${idx}</a>` +
        `</sup>`
      );
    }
    case "html":
      return ""; // handled with warning at block level
    default:
      return "";
  }
}

function safeLink(url: string): string | null {
  const u = url.trim();
  if (/^https?:\/\//i.test(u)) return u;
  if (/^(\/|#|\.\/|\.\.\/)/.test(u)) return u.startsWith("#") ? u : webPath(u);
  if (/^[^:/@]+@[^:/@]+\.[a-z]{2,}$/i.test(u)) return `mailto:${u}`;
  return null;
}

function webPath(p: string): string {
  // canonical assets live under content/lectures/../assets → /assets
  return p.replace(/^(\.\.\/)+assets\//, "/assets/").replace(/^\.\//, "/");
}

function escAttr(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function escAlt(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
}

function children(nodes: Array<BlockContent | DefinitionContent | TopLevelContent>, ctx: SerializeCtx): string {
  return nodes.map((n) => block(n as never, ctx)).join("\n");
}

/**
 * Serialize one mdast node to an HTML fragment.
 * Text is escaped by construction; only the tags below can appear in output,
 * so executable HTML from markdown is structurally impossible.
 */
export function block(node: TopLevelContent, ctx: SerializeCtx): string {
  switch (node.type) {
    case "heading": {
      const d = Math.min(Math.max(node.depth, 1), 6);
      return `<h${d}>${node.children.map((c) => phr(c, ctx)).join("")}</h${d}>`;
    }
    case "paragraph":
      return `<p>${node.children.map((c) => phr(c, ctx)).join("")}</p>`;
    case "blockquote":
      return `<blockquote>${children(node.children, ctx)}</blockquote>`;
    case "list": {
      const tag = node.ordered ? "ol" : "ul";
      const start = node.ordered && node.start != null && node.start !== 1 ? ` start="${node.start}"` : "";
      const items = node.children
        .map((li) => {
          const inner = li.children ?? [];
          return `<li>${inner
            .map((c) =>
              c.type === "paragraph"
                ? `<p>${c.children.map((p) => phr(p, ctx)).join("")}</p>`
                : block(c as never, ctx),
            )
            .join("\n")}</li>`;
        })
        .join("\n");
      return `<${tag}${start}>${items}</${tag}>`;
    }
    case "thematicBreak":
      return "<hr />";
    case "code": {
      const lang = node.lang ? ` class="language-${escAttr(node.lang)}"` : "";
      return `<pre tabindex="0" role="region" aria-label="代码或公式（可左右滚动）"><code${lang}>${esc(node.value)}</code></pre>`;
    }
    case "table":
      return renderTable(node as unknown as Table, ctx);
    case "html": {
      const stripped = node.value.trim();
      if (stripped) ctx.rawHtmlWarnings.push(stripped.slice(0, 80));
      return "";
    }
    case "footnoteDefinition":
      return ""; // serialized separately into the article footnotes section
    default:
      return "";
  }
}

function renderTable(t: Table, ctx: SerializeCtx): string {
  const head = t.children[0];
  const bodyRows = t.children.slice(1);
  const cell = (c: TableCell) => c.children.map((x) => phr(x, ctx)).join("");
  const aligns = t.align ?? [];
  const style = (i: number) => {
    const a = aligns[i];
    return a === "center" ? ' style="text-align:center"' : a === "right" ? ' style="text-align:right"' : "";
  };
  const ths = head
    ? head.children.map((c, i) => `<th${style(i)} scope="col">${cell(c as never)}</th>`).join("")
    : "";
  const rows = bodyRows
    .map(
      (r) =>
        `<tr>${r.children.map((c, i) => `<td${style(i)}>${cell(c as never)}</td>`).join("")}</tr>`,
    )
    .join("\n");
  return `<div class="table-scroll" tabindex="0" role="region" aria-label="数据表（可左右滚动）"><table>${
    head ? `<thead><tr>${ths}</tr></thead>` : ""
  }<tbody>${rows}</tbody></table></div>`;
}

/** Serialize a footnote definition body (already validated upstream). */
export function serializeFootnoteBody(children_: BlockContent[], ctx: SerializeCtx): string {
  return children_
    .map((n) => (n.type === "paragraph" ? `<p>${n.children.map((c) => phr(c, ctx)).join(" ")}</p>` : block(n as never, ctx)))
    .join("");
}
