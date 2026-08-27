# KNOWN LIMITATIONS｜v1 已知限制

按影响排序；均不影响九课正文的完整性、归属正确性与静态可部署性。

## 内容层

1. **完整 Q&A / 逐字稿 / Reading 全文不在公开范围**：正文保留精选问答（39 条）与关键证据；更深下钻依赖 Source Detail + 原始链接。Study Packs 依 Source & Content Policy 不进入生产包。
2. **外链巡检受网络环境限制**：见 PRODUCTION_REPORT §3。发布前应在目标部署环境重跑 `node tests/e2e/scripts/link-audit.mjs`。

## 排版与体验

3. **无持久目录侧栏（TOC）**：长文导航目前依靠章节标题、prev/next 与搜索。冻结设计未强制 TOC，如需可在 ≥1180px 的 Context 列增加，不违反 master grid。
4. **Figure Focus 深链路由未开放**：`/figure/<id>/` 为可选路由，v1 未启用（13 个 spec 图形已可直接在页内深链锚点访问）。Search/Browse 已覆盖其可达性。
5. **ContextNote（桌面右侧旁注）尚未出现内容**：Canonical 层没有编辑标记的 context-card/definition 语义块，renderer 按"不得推断新语义"原则未自行制造旁注。未来若上游给出编辑标记即可直接点亮版位。
6. **User Insight 长推导不做折叠**：为避免错误划定"推导 vs 主线"边界造成归属误置，insight 卡当前完整展示；卡片标题即结论、后续段落字号降级以分层。若要"结论可见+推导展开"，需要 canonical 层显式标注分段。
7. **中文衬线字体走系统栈**（Songti/Noto Serif SC/宋体）：不同平台字形略有差异。DESIGN_SYSTEM 允许的"构建期子集化 self-host 衬线"留待视觉 v1.1。
8. **Pagefind zh-CN 无词干匹配**：Extended 版提供 CJK 分词，但跨词形（中英混写缩写）召回有限；Browse 列表承担兜底。

## 工程

9. **Astro 的 build 插件体系是唯一构建入口**：compiler 输出经 `import.meta.glob` 读入，因此 dev/build 前必须先跑 `pnpm compile`（root 脚本已串联）。这是刻意选择——渲染进程永远不接触原始 Markdown。
10. **Playwright 视觉回归为基线生成模式**：本轮产出 baselines（screenshots/），尚未开启像素 diff 断言（避免首版噪声误报）；CI 中应先 `--update-snapshots` 固化再转断言模式。
11. **axe target-size 的行内豁免**是显式决定：散文脚注角标与文本链接适用 WCAG 2.5.8 行内例外，规则在扫描中禁用并由补充断言（非行内控件 ≥24px）接管，详见 accessibility.json 的 rule 字段。
12. **L3 中美成本「编辑推演」计算器：不做（用户决定，2026-08-27）**。原型曾在独立 worktree 完成并测试通过，最终确认放弃合并；页面保留承载同等信息的静态对照与来源链接，交互层面以 L3 workload-location 与图片 lightbox 为限。
13. **讲者头像覆盖率 6/9**：Chase Lochmiller、Sachin Katti、Tuhin Srivastava、Yash Patil、Eric Kauderer-Abrams 中未取得可靠公开肖像者以字章呈现（Yash Patil、Eric 同此）；后续拿到可引用来源后在 `fetch-identities.mjs` 增补候选即可自动更新。
