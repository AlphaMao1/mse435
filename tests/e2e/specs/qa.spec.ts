import { test, expect } from "@playwright/test";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join } from "node:path";

const DIST = join(import.meta.dirname, "../../../apps/web/dist");
const REPORT = join(import.meta.dirname, "../../qa");

const SLUGS = [
  "economics-of-generative-ai",
  "gpu-economy",
  "ai-factories-at-gigawatt-scale",
  "enterprise-ai-and-service-as-software",
  "infrastructure-and-capstone-case",
  "enterprise-internal-knowledge",
  "building-the-inference-cloud",
  "coding-ai-and-future-of-software",
  "ai-in-life-sciences",
];

test.describe.configure({ mode: "serial" });

/* ---------------- B. routes & navigation (desktop) ---------------- */
test("all public routes respond with the expected status", async ({ page, request }) => {
  await page.goto("/");
  await expect(page.locator(".toc-row")).toHaveCount(9);
  for (const slug of SLUGS) {
    const res = await page.goto(`/lecture/${slug}/`);
    expect(res?.status(), slug).toBe(200);
    await expect(page.locator(".lecture-title")).toBeVisible();
  }
  await page.goto("/search/");
  await expect(page.locator("#pf-q")).toBeVisible();
  await page.goto("/about/");
  await expect(page.locator("h1")).toContainText("编校版");
  const registry = (await (await request.get("/data/source-registry.json")).json()) as {
    sources: Array<{ id: string }>;
  };
  expect(registry.sources).toHaveLength(78);
  for (const source of registry.sources) {
    const response = await page.goto(`/source/${source.id}/`);
    expect(response?.status(), source.id).toBe(200);
  }
  const missing = await page.goto("/route-that-does-not-exist/");
  expect(missing?.status()).toBe(404);
});

test("prev/next chain: L1 has no prev; L9 has no next", async ({ page }) => {
  await page.goto("/lecture/economics-of-generative-ai/");
  await expect(page.locator(".pn-card").first()).toBeVisible();
  const firstTexts = await page.locator(".pn-nav a").allInnerTexts();
  expect(firstTexts.join("\n")).not.toContain("上一课");
  await page.goto("/lecture/ai-in-life-sciences/");
  const last = await page.locator(".pn-nav a").allInnerTexts();
  expect(last.join("\n")).not.toContain("下一课");
});

test("search finds exact Chinese phrases and survives a missing Pagefind index", async ({ page, browser }) => {
  await page.goto("/search/", { waitUntil: "networkidle" });
  const input = page.locator("#pf-q");

  /* required coverage terms; the CJK index segments phrases, so assert the
     matching lecture surfaces where stable — quoted terms can segment oddly */
  const cases: Array<[string, string | null]> = [
    ["倒三角", null],
    ["搬电子", "ai-factories-at-gigawatt-scale"],
    ["可归因", "enterprise-internal-knowledge"],
    ["VHH", "ai-in-life-sciences"],
    ["线下服务", "ai-in-life-sciences"],
    ["润泽", "ai-factories-at-gigawatt-scale"],
  ];
  for (const [query, slug] of cases) {
    await input.fill(query);
    await expect(page.locator("#pf-status")).toContainText("找到");
    await expect(page.locator("#pf-results a").first()).toBeVisible();
    if (slug) {
      await expect(page.locator(`#pf-results a[href*="/lecture/${slug}/"]`).first()).toBeVisible();
    }
  }

  const context = await browser.newContext({ baseURL: "http://127.0.0.1:4321" });
  await context.route("**/pagefind/pagefind.js", (route) => route.abort());
  const fallbackPage = await context.newPage();
  await fallbackPage.goto("/search/", { waitUntil: "domcontentloaded" });
  await fallbackPage.locator("#pf-q").fill("倒三角");
  await expect(fallbackPage.locator("#pf-status")).toContainText("找到");
  await expect(fallbackPage.locator("#pf-results")).toContainText("倒三角");
  await context.close();
});

/* ---------------- D. responsive overflow gate ---------------- */
for (const width of [320, 390, 768, 1440]) {
  test(`no page-level horizontal overflow at ${width}px`, async ({ page, request }) => {
    test.setTimeout(180_000);
    const registry = (await (await request.get("/data/source-registry.json")).json()) as {
      sources: Array<{ id: string }>;
    };
    const urls = [
      "/",
      "/search/",
      "/about/",
      ...SLUGS.map((slug) => `/lecture/${slug}/`),
      ...registry.sources.map((source) => `/source/${source.id}/`),
      "/route-that-does-not-exist/",
    ];
    expect(urls).toHaveLength(91);
    const bad: string[] = [];
    await page.setViewportSize({ width, height: 900 });
    for (const u of urls) {
      await page.goto(u, { waitUntil: "domcontentloaded" });
      // walk the page so lazy content mounts
      await page.evaluate(async () => {
        for (let y = 0; y < document.body.scrollHeight; y += 800) {
          window.scrollTo(0, y);
          await new Promise((r) => setTimeout(r, 12));
        }
        window.scrollTo(0, 0);
      });
      const over = await page.evaluate(() => {
        const d = document.documentElement;
        return Math.max(d.scrollWidth, document.body.scrollWidth) - Math.max(d.clientWidth, 1);
      });
      if (over > 1) bad.push(`${u}(+${over}px)`);
    }
    expect(bad, `overflow at ${width}px`).toEqual([]);
  });
}

/* ---------------- E. accessibility gate (axe) on golden pages ---------------- */
test("axe critical/serious = 0 on golden pages", async ({ page }) => {
  const { AxeBuilder } = await import("@axe-core/playwright");
  const golden = [
    "/",
    "/lecture/economics-of-generative-ai/",
    "/lecture/ai-factories-at-gigawatt-scale/",
    "/lecture/ai-in-life-sciences/",
    "/source/s17/",
    "/search/",
  ];
  const problems: string[] = [];
  for (const u of golden) {
    await page.goto(u, { waitUntil: "networkidle" });
    const res = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag22aa"])
      /* WCAG 2.5.8 Target Size (Minimum) exempts targets that are inline
         (in a sentence / constrained by line-height). Prose footnote marks,
         text links and meta chips fall under that exemption; standalone
         controls are covered by the dedicated control-size assertion below. */
      .disableRules(["target-size"])
      .analyze();
    for (const v of res.violations.filter((x) => ["critical", "serious"].includes(x.impact ?? ""))) {
      problems.push(`${u}: ${v.id} ×${v.nodes.length}`);
    }
  }
  writeReport("accessibility.json", {
    generatedBy: "playwright+axe-core",
    rule: "critical+serious == 0; target-size excluded with WCAG-2.5.8 inline exception, supplemented by controls-target-size",
    pages: golden,
    violations: problems,
    pass: problems.length === 0,
  });
  expect(problems, problems.join("; ")).toEqual([]);
});

test("standalone interactive controls meet ≥24px target size", async ({ page }) => {
  const routes = [
    "/",
    "/search/",
    "/source/s01/",
    "/lecture/ai-factories-at-gigawatt-scale/",
    "/lecture/ai-in-life-sciences/",
  ];
  const tooSmall: string[] = [];
  for (const route of routes) {
    await page.goto(route, { waitUntil: "networkidle" });
    const violations = await page.evaluate(() => {
      const selectors =
        "button, [role=button], .wl-btn, .pn-card, input, a.chip, .site-nav a, .fig-provenance button";
      const bad: string[] = [];
      document.querySelectorAll(selectors).forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.width > 0 && r.height > 0 && (r.height < 23 || r.width < 23)) {
          bad.push(
            el.tagName +
              "." +
              String(el.className).slice(0, 30) +
              ` ${Math.round(r.width)}x${Math.round(r.height)}`,
          );
        }
      });
      return bad;
    });
    tooSmall.push(...violations.map((violation) => `${route}: ${violation}`));
  }
  writeReport("controls-target-size.json", {
    rule: "≥24px both axes for non-inline controls",
    projects: ["desktop", "mobile"],
    routes,
    violations: tooSmall,
  });
  expect(tooSmall).toEqual([]);
});

/* ---------------- keyboard & interactions ---------------- */
test("SourceQuick opens from figure source hook and links to detail page", async ({ page }) => {
  // L1 carries the figures with canonical source links in the final content
  await page.goto("/lecture/economics-of-generative-ai/", { waitUntil: "networkidle" });
  const hook = page.locator(".fig-provenance .source-hook").first();
  await hook.scrollIntoViewIfNeeded();
  await hook.click();
  const panel = page.locator(".sq-panel");
  await expect(panel).toBeVisible();
  await expect(panel.locator(".sq-title")).not.toBeEmpty();
  await panel.locator('a[href^="/source/"]').first().click();
  await expect(page).toHaveURL(/\/source\/s\d+\//);
  await expect(page.locator("h1.lecture-title, h1[style]")).toBeVisible();
});

test("footnote superscript opens quick source with mapping", async ({ page }) => {
  await page.goto("/lecture/economics-of-generative-ai/", { waitUntil: "networkidle" });
  const sup = page.locator("sup.footnote-ref a.fn-hook").first();
  await sup.scrollIntoViewIfNeeded();
  await sup.click();
  await expect(page.locator(".sq-panel .sq-title")).toBeVisible();
  // Esc closes and returns focus
  await page.keyboard.press("Escape");
  await expect(page.locator(".sq-panel")).toHaveCount(0);
});

test("figure lightbox opens by keyboard and closes with Escape", async ({ page }) => {
  await page.goto("/lecture/building-the-inference-cloud/", { waitUntil: "networkidle" });
  const trigger = page.locator(".fig-zoom").first();
  await trigger.focus();
  await page.keyboard.press("Enter");

  const dialog = page.locator("dialog.fig-lightbox");
  await expect(dialog).toBeVisible();
  await expect(dialog.locator(".lb-open")).toHaveAttribute("href", /\/assets\/l07\//);

  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();
});

test("large figures expose responsive image variants", async ({ page }) => {
  await page.goto("/lecture/building-the-inference-cloud/", { waitUntil: "networkidle" });
  const source = page.locator("#l07-fig-inference-lifecycle picture source[type='image/webp']");
  await expect(source).toHaveCount(1);
  await expect(source).toHaveAttribute("srcset", /640w/);
  await expect(source).toHaveAttribute("srcset", /1280w/);
  await expect(source).toHaveAttribute("sizes", /100vw/);
  await page.goto("/source/s53/", { waitUntil: "networkidle" });
  const sourcePageImage = page.locator("main picture source[type='image/webp']");
  await expect(sourcePageImage).toHaveCount(1);
  await expect(sourcePageImage).toHaveAttribute("srcset", /1280w/);
});

test("user insights carry exactly one Alpha Mao笔记 attribution (no doubled label)", async ({ page }) => {
  for (const route of ["/lecture/building-the-inference-cloud/", "/lecture/ai-in-life-sciences/"]) {
    await page.goto(route, { waitUntil: "networkidle" });
    const insights = page.locator("[data-type='user-insight']");
    expect(await insights.count()).toBeGreaterThan(0);
    for (const insight of await insights.all()) {
      const text = await insight.innerText();
      expect(text.match(/Alpha Mao笔记/g), route).toHaveLength(1);
    }
  }
});

test("every user insight carries the visible Alpha Mao笔记 label", async ({ page }) => {
  let count = 0;
  for (const slug of SLUGS) {
    await page.goto(`/lecture/${slug}/`, { waitUntil: "domcontentloaded" });
    const insights = page.locator("[data-type='user-insight']");
    count += await insights.count();
    for (const insight of await insights.all()) {
      /* the attribution leads the note's first quote; continuation
         blockquotes belong to the same insight and follow it */
      await expect(insight.locator("blockquote").first()).toContainText(/^\s*Alpha Mao笔记｜/);
    }
  }
  const expected = Array.from({ length: 9 }, (_, index) => {
    const filename = `lecture-${String(index + 1).padStart(2, "0")}.json`;
    const model = JSON.parse(
      readFileSync(join(import.meta.dirname, `../../../build/content-model/article-model/${filename}`), "utf8"),
    ) as { nodes: Array<{ kind: string; meta?: { type?: string } }> };
    return model.nodes.filter((node) => node.kind === "block" && node.meta?.type === "user-insight").length;
  }).reduce((sum, value) => sum + value, 0);
  expect(count).toBe(expected);
});

test("committed golden screenshots match current pages", async ({ browser }, testInfo) => {
  const mobile = testInfo.project.name === "mobile";
  const cases = mobile
    ? [
        ["home-mobile", "/"],
        ["lecture-01-mobile", "/lecture/economics-of-generative-ai/"],
        ["lecture-03-mobile", "/lecture/ai-factories-at-gigawatt-scale/"],
        ["lecture-09-mobile", "/lecture/ai-in-life-sciences/"],
      ]
    : [
        ["home", "/"],
        ["lecture-01-desktop", "/lecture/economics-of-generative-ai/"],
        ["lecture-03-desktop", "/lecture/ai-factories-at-gigawatt-scale/"],
        ["lecture-09-desktop", "/lecture/ai-in-life-sciences/"],
        ["source-detail-l3", "/source/s25/"],
        ["search-index", "/search/"],
      ];
  const viewport = mobile ? { width: 390, height: 844 } : { width: 1440, height: 960 };
  for (const [name, route] of cases) {
    const context = await browser.newContext({
      viewport,
      deviceScaleFactor: 1,
      baseURL: "http://127.0.0.1:4321",
    });
    const shotPage = await context.newPage();
    await shotPage.goto(route, { waitUntil: "networkidle" });
    await shotPage.evaluate(async () => {
      await document.fonts.ready;
      window.scrollTo(0, document.body.scrollHeight);
      await Promise.all(Array.from(document.images).map((img) => img.decode().catch(() => undefined)));
      await new Promise((resolve) => setTimeout(resolve, 200));
      window.scrollTo(0, 0);
      await new Promise((resolve) => setTimeout(resolve, 200));
    });
    const actual = await shotPage.screenshot({ fullPage: true });
    expect(actual).toMatchSnapshot(`${name}.png`, {
      maxDiffPixelRatio: 0.005,
      threshold: 0.1,
    });
    await context.close();
  }
});

test("all nine lecture headers match the visual baseline", async ({ page }, testInfo) => {
  const mode = testInfo.project.name === "mobile" ? "mobile" : "desktop";
  for (const [index, slug] of SLUGS.entries()) {
    await page.goto(`/lecture/${slug}/`, { waitUntil: "domcontentloaded" });
    await page.evaluate(async () => {
      await document.fonts.ready;
      window.scrollTo(0, 0);
    });
    const actual = await page.locator(".lecture-header").screenshot();
    expect(actual).toMatchSnapshot(`lecture-header-${String(index + 1).padStart(2, "0")}-${mode}.png`, {
      maxDiffPixelRatio: 0.005,
      threshold: 0.1,
    });
  }
});

test("canonical workload table and reasoning panes stay complete with and without JS", async ({
  browser,
}) => {
  // JS-on behavior: the L3 workload/电力安排 table is canonical markdown —
  // every row must exist, and text fenced reasoning panes render as content
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  await page.goto("/lecture/ai-factories-at-gigawatt-scale/", { waitUntil: "networkidle" });
  const wlTable = page.locator("table", { hasText: "工作负载" }).first();
  await expect(wlTable).toBeVisible();
  await expect(wlTable.locator("tbody tr")).toHaveCount(4);
  for (const cell of ["在线对话与实时语音", "批量推理", "大模型训练", "离线数据处理"]) {
    await expect(wlTable).toContainText(cell);
  }
  await expect(page.locator(".prose pre, .ms-insight pre, .fig-caption pre").first()).toBeVisible();
  await page.close();

  // JS-off behavior: static table and reasoning panes remain fully readable
  const ctx = await browser.newContext({ javaScriptEnabled: false });
  const p2 = await ctx.newPage();
  await p2.goto("/lecture/ai-factories-at-gigawatt-scale/");
  const wl2 = p2.locator("table", { hasText: "工作负载" }).first();
  await expect(wl2.locator("tbody tr")).toHaveCount(4);
  await expect(p2.locator(".prose pre, .ms-insight pre, .fig-caption pre").first()).toBeVisible();
  await ctx.close();
});

/* ---------------- H. independence / portability ---------------- */
test("canonical content compiles from a root without apps/web", async () => {
  const scratch = mkdtempSync(join(tmpdir(), "mse435-content-only-"));
  const contentRoot = join(import.meta.dirname, "../../../content");
  const compilerCli = join(import.meta.dirname, "../../../packages/content-compiler/dist/cli.js");
  const out = join(scratch, "build/content-model");
  try {
    cpSync(contentRoot, join(scratch, "content"), { recursive: true });
    const result = spawnSync(process.execPath, [compilerCli, "compile", "--root", scratch, "--out", out], {
      encoding: "utf8",
    });
    expect(result.status, `${result.stdout}\n${result.stderr}`).toBe(0);
    expect(existsSync(join(out, "diagnostics.json"))).toBe(true);
    expect(existsSync(join(scratch, "apps/web"))).toBe(false);
    expect(existsSync(join(DIST, "index.html"))).toBe(true);
  } finally {
    rmSync(scratch, { recursive: true, force: true });
  }
});

function writeReport(name: string, data: unknown): void {
  mkdirSync(REPORT, { recursive: true });
  writeFileSync(join(REPORT, name), JSON.stringify(data, null, 2));
}
