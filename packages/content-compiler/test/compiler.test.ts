import { describe, expect, it } from "vitest";
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { compileCourse } from "../src/course.js";
import { FrontmatterSchema } from "@mse435/content-schema";

function makeContent(files: Record<string, string>, manifest = { schema: "mse435-sources/v1", lectures: {} }): string {
  const root = mkdtempSync(join(tmpdir(), "mse435-test-"));
  const content = join(root, "content");
  mkdirSync(join(content, "lectures"), { recursive: true });
  mkdirSync(join(content, "sources"), { recursive: true });
  for (const [name, body] of Object.entries(files)) {
    const p = join(content, "lectures", name);
    mkdirSync(join(p, ".."), { recursive: true });
    writeFileSync(p, body);
  }
  writeFileSync(join(content, "sources", "manifest.json"), JSON.stringify(manifest));
  return root;
}

const baseFm = (id: string, num: number, slug: string) => `---
schema: mse435/v1
type: lecture
id: ${id}
course: mse435-spring-2026
lecture: ${num}
week: ${num}
date: 2026-04-03
slug: ${slug}
title: 测试课 ${num}
speakers:
  - name: 讲者甲
    role: instructor
language: zh-CN
status: canonical
summary: 概要。
topics: []
---
`;

const validLecture = (num: number, slug: string, extraBody = "") =>
  `${baseFm(`lecture-${String(num).padStart(2, "0")}`, num, slug)}

# 测试课

> 导语。

## 第一节

这是普通段落。

<!-- mse435:block
id: l${String(num).padStart(2, "0")}-claim-a
type: course-claim
origin: course
time: 00:01:00
-->

主张段落。[^src]

[^src]: 来源说明，https://example.com/src
`;

describe("content compiler", () => {
  it("parses a well-formed lecture into an Article Model", () => {
    const root = makeContent({ "lecture-01.md": validLecture(1, "test-one") });
    const r = compileCourse(join(root, "content"));
    expect(r.articles).toHaveLength(1);
    const a = r.articles[0];
    expect(a.blocks.map((b) => b.id)).toEqual(["l01-claim-a"]);
    expect(a.stats.semantic_blocks).toBe(1);
    // footnote resolved with source ids
    expect(a.footnotes).toHaveLength(1);
    expect(r.diagnostics.filter((d) => d.severity === "error")).toHaveLength(0);
  });

  it("rejects invalid frontmatter", () => {
    const bad = validLecture(1, "test-one").replace("schema: mse435/v1", "schema: other/v9");
    const root = makeContent({ "lecture-01.md": bad });
    expect(() => compileCourse(join(root, "content"))).toThrow();
  });

  it("reports duplicate semantic block ids", () => {
    const dup = `${validLecture(1, "one")}

<!-- mse435:block
id: l01-claim-a
type: course-claim
origin: course
-->

第二次出现。
`;
    const root = makeContent({ "lecture-01.md": dup });
    const r = compileCourse(join(root, "content"));
    expect(r.diagnostics.some((d) => d.code === "block-duplicate" && d.severity === "error")).toBe(true);
  });

  it("rejects unknown block type and unknown origin", () => {
    const bad = `${validLecture(1, "one")}

<!-- mse435:block
id: l01-weird
type: mystery-block
origin: course
-->

内容。
`;
    const root = makeContent({ "lecture-01.md": bad });
    expect(() => compileCourse(join(root, "content"))).toThrow(/invalid_enum_value|mystery-block| INVALID|类型/i);
  });

  it("errors on missing figure asset and missing alt", () => {
    const bad = `${validLecture(1, "one")}

<!-- mse435:block
id: l01-fig
type: figure
origin: course
asset: ../assets/l99/nope.png
source: https://example.com/fig
-->

![缺少的图](../assets/l99/nope.png)
`;
    const root = makeContent({ "lecture-01.md": bad });
    const r = compileCourse(join(root, "content"));
    expect(r.diagnostics.some((d) => d.code === "figure-no-alt")).toBe(true);
    expect(r.diagnostics.some((d) => d.code === "asset-missing")).toBe(true);
  });

  it("errors on undefined footnote reference", () => {
    const bad = validLecture(1, "one").replace("[^src]", "[^missing]");
    const root = makeContent({ "lecture-01.md": bad });
    const r = compileCourse(join(root, "content"));
    expect(r.diagnostics.some((d) => d.code === "footnote-undefined")).toBe(true);
  });

  it("blocks executable raw HTML", () => {
    const evil = `${validLecture(1, "one")}\n<script>window.x=1</script>\n`;
    const root = makeContent({ "lecture-01.md": evil });
    const r = compileCourse(join(root, "content"));
    expect(r.diagnostics.some((d) => d.code === "raw-html" && d.severity === "error")).toBe(true);
  });

  it("resolves source registry with stable ordinal IDs", () => {
    const root = makeContent(
      { "lecture-01.md": validLecture(1, "one") },
      {
        schema: "mse435-sources/v1",
        lectures: {
          "lecture-01": {
            official_video: "https://video.example/l1",
            assigned_readings: ["https://reading.example/a"],
          },
        },
      },
    );
    const r = compileCourse(join(root, "content"));
    const types = r.registry.map((s) => s.sourceType);
    expect(types).toContain("official-video");
    expect(types).toContain("assigned-reading");
    expect(types).toContain("footnote-source");
    expect(r.registry[0].id).toBe("s01");
    // footnote URL linked back
    const fnSrc = r.registry.find((s) => s.url === "https://example.com/src");
    expect(fnSrc?.relatedLectures).toContain("lecture-01");
  });

  it("keeps insight payload separate from lecture flow", () => {
    const src = `${validLecture(1, "one")}

<!-- mse435:block
id: l01-insight
type: user-insight
origin: user
-->

> **课程结束后看｜结论**
>
> 结论推导。

这也是后续课程的叙述，属于正文流。
`;
    const root = makeContent({ "lecture-01.md": src });
    const r = compileCourse(join(root, "content"));
    const node = r.articles[0].nodes.find(
      (n) => n.kind === "block" && (n as { meta: { id: string } }).meta.id === "l01-insight",
    ) as never;
    expect(node.payloadHtml).toHaveLength(1);
    expect(node.payloadHtml[0]).toContain("<blockquote>");
    expect(node.flowHtml.join("")).toContain("这也是后续课程的叙述");
  });

  it("snapshots the compiled shape for golden fixtures", () => {
    const root = makeContent({ "lecture-02.md": validLecture(2, "two") });
    const r = compileCourse(join(root, "content"));
    const snap = {
      blocks: r.articles[0].blocks.map((b) => [b.id, b.type, b.origin]),
      headings: r.articles[0].headings,
      prevnext: [r.articles[0].previous ?? null, r.articles[0].next ?? null],
      figures: r.articles[0].figures.length,
    };
    expect(snap).toMatchInlineSnapshot(`
      {
        "blocks": [
          [
            "l02-claim-a",
            "course-claim",
            "course",
          ],
        ],
        "figures": 0,
        "headings": [
          {
            "anchor": "第一节",
            "level": 2,
            "text": "第一节",
          },
        ],
        "prevnext": [
          null,
          null,
        ],
      }
    `);
  });
});

it("frontmatter schema accepts the real canonical example", () => {
  const raw = readFileSync(
    join(process.cwd(), "../../content/lectures/lecture-01.md"),
    "utf8",
  );
  const fm = raw.match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1] ?? "";
  expect(() => FrontmatterSchema.parse(require("yaml").parse(fm))).not.toThrow();
});
