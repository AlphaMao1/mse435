# PRODUCTION STATUS

更新：2026-08-27（本地生产第 2 轮｜P0–P7 全部完成，详见 `PRODUCTION_REPORT.md`）

## 最终状态

| Phase | 状态 |
|---|---|
| P-1 North Star checkpoint | ✅ 见下节 |
| P0 Repository bootstrap | ✅ monorepo + 内容基线复验（9 lectures / 104 blocks / 20 资产 / 52 脚注）+ lockfile |
| P1 Independent Content Compiler | ✅ TypeScript + unified/remark-gfm + Zod + 白名单序列化；11/11 单测；九课真实内容 0 错误 / 0 警告 |
| P2 Renderer foundation | ✅ Astro static + 冻结 Design Tokens + master grid + 全部组件契约 |
| P3 Golden pages L1/L3/L9 | ✅ 桌面 + 移动全页截图（screenshots/），三种叙事构图、一套系统 |
| P4 Evidence / Source / Search | ✅ SourceQuick（桌面浮层/移动底卡）、Source Detail ×76、Pagefind Extended(zh-CN)、prev/next、块级深链锚点 |
| P5 其余六课 L2/L4–L8 | ✅ 同一编译管线渲染完成，构图随内容变化 |
| P6 13 个 figure-spec | ✅ 全部正式可视化；l03-workload-location Explainer Stage 通过 JS / 无 JS 双态测试 |
| P7 QA / Release Candidate | ✅ Playwright 24/24；axe critical+serious=0；320/390/768/1440 无溢出；最重页交互 JS 2.48 KB gzip；外链巡检报告 |

发布前仅剩一项人工动作：**Gate 0｜陌生读者测试**——找一位没有聊天上下文的读者，只凭公开站点复述任意一课的问题、论证链与关键证据。

## 本轮关键修正记录

1. `.prose-h2` margin 重置导致标题跳列 → master grid 统一对齐；
2. sync-assets 路径基准错误导致资产 404 → 修正为 `apps/web/public`；
3. figure 图片段被重复序列化进图注位 → 编译器剥离独立图片段落，补齐 `webAsset` 字段；
4. GFM 对未定义脚注静默按文本处理 → 编译器文本层预扫描兜底 error；
5. spec-frame / table-scroll 可聚焦滚动区、控件命中尺寸、晚段药物链对比度 → axe 清零；
6. SourceQuick 委托关闭与触发器冒泡冲突 → 事件路由重写；
7. `:global()` 误用于 is:global 样式导致 explainer 控制按钮不可见 → 选择器修正。

## P-1｜North Star checkpoint

**最终产品服务谁**：一个没有任何聊天上下文、也未必看过课程视频的中文读者。他要能独立读懂 Stanford MS&E 435 九课在问什么、论证怎么走、数字从哪来、哪些判断属于课堂、哪些属于我们自己的延伸思考，并且在需要时能下钻核验。

**为什么不是"Markdown 网站"**：把 `.md` 机械转成 HTML 只是转码；产品价值在于①恢复完整论证而非摘要、②保留真正帮助理解的细节、③Course / Assigned Reading / User / External / Editor 归属可辨、④关键证据可下钻到 Source / Method / Data、⑤Web 只在明显提高理解的地方做交互。这些都不是转码器能给的。

**什么情况下即使测试全绿也算产品失败**：如果读起来像自动生成的文档站、Notion 美化版、SaaS dashboard 或组件展厅；如果为了版式删了正文内容；如果把 User Insight 静默改写成课堂观点；如果来源层淹没了第一次阅读——即使 schema、Lighthouse、视觉回归全部通过，仍视为失败。

**本轮怎样保护归属和正文完整性**：
1. `content/lectures/*.md` 原样复制进 repo，前端只读不写；
2. 全部内容由独立 Content Compiler 编译成 Article Model，renderer 不解释内容语义之外的东西；
3. 每个语义块的 origin/type 在数据模型中显式存在并进入渲染 DOM（标签 + 结构），不靠颜色区分 provenance；
4. 发现内容问题只登记 `CONTENT_ISSUES.md`，不静默修改 Canonical Markdown。

## P0 记录

- monorepo 建立：`content/` + `packages/*` + `apps/web` + `tests/*` + `docs/adr/`
- `content/` 从 Handoff v2 原样复制；整包 SHA-256 校验通过（`7e2acb29…c6481`），文件级 SHA256SUMS 全部 OK
- 内容基线独立复验：9 lectures / 104 semantic blocks（无重复 ID）/ block types {figure 20, qa 39, user-insight 20, course-claim 8, figure-spec 13, speaker-prediction 2, calculation 1, external-research 1} / 20 个资产引用全部存在 / 52 组脚注定义 —— 与 Handoff 验收声明一致
- 包管理器 pnpm；稳定版本 + lockfile；未使用 beta/RC
