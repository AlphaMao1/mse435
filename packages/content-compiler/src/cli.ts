#!/usr/bin/env node
import { mkdirSync, writeFileSync, readFileSync, existsSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { argv, exit } from "node:process";
import type { ArticleModel } from "@mse435/content-schema";
import { compileCourse } from "./course.js";

/* ------------------------------------------------------------------ */
/* CLI: mse435-compile compile --root <contentRoot> --out <outDir>     */
/* ------------------------------------------------------------------ */

const args = argv.slice(2);
function arg(name: string): string | undefined {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : undefined;
}

const mode = args[0] ?? "compile";
if (mode !== "compile") {
  console.error(`unknown mode: ${mode}`);
  exit(1);
}
const root = resolve(arg("--root") ?? "../..");
const out = resolve(arg("--out") ?? join(root, "build/content-model"));
const contentRoot = join(root, "content");

if (!existsSync(contentRoot)) {
  console.error(`content root not found: ${contentRoot}`);
  exit(1);
}

const result = compileCourse(contentRoot);

mkdirSync(join(out, "article-model"), { recursive: true });

for (const a of result.articles) {
  const clean = JSON.parse(JSON.stringify(a)) as Record<string, unknown>;
  writeFileSync(join(out, "article-model", `${a.id}.json`), JSON.stringify(clean, null, 2) + "\n");
}

writeFileSync(
  join(out, "source-registry.json"),
  JSON.stringify({ schema: "mse435-sources-registry/v1", sources: result.registry }, null, 2) + "\n",
);

writeFileSync(
  join(out, "figure-manifest.json"),
  JSON.stringify({ schema: "mse435-figures/v1", figures: result.figures }, null, 2) + "\n",
);

const searchRecords = buildSearchRecords(result.articles);
writeFileSync(
  join(out, "search-records.json"),
  JSON.stringify({ schema: "mse435-search/v1", ...searchRecords }, null, 2) + "\n",
);

const errors = result.diagnostics.filter((d) => d.severity === "error");
const warnings = result.diagnostics.filter((d) => d.severity === "warning");
writeFileSync(
  join(out, "diagnostics.json"),
  JSON.stringify(
    {
      schema: "mse435-diagnostics/v1",
      metrics: {
        lectures: result.articles.length,
        semantic_blocks: result.articles.reduce((n, a) => n + a.blocks.length, 0),
        figures: result.figures.length,
        footnote_definitions: result.articles.reduce((n, a) => n + a.footnotes.length, 0),
        source_records: result.registry.length,
        errors: errors.length,
        warnings: warnings.length,
      },
      errors,
      warnings,
    },
    null,
    2,
  ) + "\n",
);

const course = {
  schema: "mse435-course/v1",
  course: "mse435-spring-2026",
  title: "Stanford MS&E 435｜Economics of the AI Supercycle",
  language: "zh-CN",
  lectures: result.articles.map((a) => ({
    id: a.id,
    slug: a.slug,
    lectureNumber: a.lectureNumber,
    week: a.week,
    date: a.date,
    title: a.title,
    titleEn: a.titleEn,
    summary: a.summary,
    speakers: a.speakers,
    topics: a.topics,
    blockCount: a.blocks.length,
    figureCount: a.figures.length,
  })),
};
writeFileSync(join(out, "course.json"), JSON.stringify(course, null, 2) + "\n");

console.log(
  `[mse435-compiler] ${result.articles.length} lectures · ` +
    `${result.articles.reduce((n, a) => n + a.blocks.length, 0)} blocks · ` +
    `${result.registry.length} sources · ` +
    `${errors.length} errors / ${warnings.length} warnings`,
);
if (warnings.length)
  for (const w of warnings) console.warn(`  [warn:${w.code}] ${w.file}: ${w.message}`);
if (errors.length > 0) exit(2);

/* ------------------------------------------------------------------ */

function buildSearchRecords(articles: ArticleModel[]) {
  const lectures = articles.map((a) => ({
    id: a.id,
    slug: a.slug,
    url: `/lecture/${a.slug}/`,
    number: a.lectureNumber,
    title: a.title,
    titleEn: a.titleEn,
    summary: a.summary,
    speakers: a.speakers.map((s) => s.name),
    topics: a.topics,
  }));
  const sections = articles.flatMap((a) =>
    a.headings.map((h) => ({
      lectureId: a.id,
      url: `/lecture/${a.slug}/#${h.anchor}`,
      title: h.text,
      level: h.level,
    })),
  );
  const blocks = articles.flatMap((a) =>
    a.blocks.map((b) => ({
      id: b.id,
      url: `/lecture/${a.slug}/#${b.anchor}`,
      lectureId: a.id,
      type: b.type,
      origin: b.origin,
      excerpt: excerptOf(a, b.anchor),
      sourceId: b.sourceId,
    })),
  );
  const people = distinctSpeakers(articles);
  const topics = [...new Set(articles.flatMap((a) => a.topics))].sort();
  return { lectures, sections, blocks, people, topics };
}

function excerptOf(a: ArticleModel, anchor: string): string {
  const node = a.nodes.find(
    (n) => n.kind === "block" && (n as { meta: { anchor: string } }).meta.anchor === anchor,
  ) as { textExcerpt?: string } | undefined;
  return (node?.textExcerpt ?? "").slice(0, 160);
}

function distinctSpeakers(articles: ArticleModel[]): { name: string; organization?: string; lectures: string[] }[] {
  const map = new Map<string, { name: string; organization?: string; lectures: string[] }>();
  for (const a of articles)
    for (const s of a.speakers) {
      const rec = map.get(s.name) ?? { name: s.name, organization: s.organization, lectures: [] };
      if (!rec.organization && s.organization) rec.organization = s.organization;
      if (!rec.lectures.includes(a.id)) rec.lectures.push(a.id);
      map.set(s.name, rec);
    }
  return [...map.values()];
}
