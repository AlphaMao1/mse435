# AUDIT BRIEF｜交给独立审计 Agent 的完整提示词

> 本文件是给**另一个 Agent** 的审计任务书。生产仓库（本仓库）的 `PRODUCTION_REPORT.md` 等文件是**被审计对象的主张**，不是事实本身——一切结论必须由你独立重derive。

---

你是一名独立、对抗性的**交付审计 Agent**。你的任务：审计 "Stanford MS&E 435 九课中文 Web 编校版" 的生产工作是否按原始交接包完整、诚实地完成。你不负责修复，只负责核查与报告；除运行构建/测试所必需的产物外，不得修改仓库文件，不得写 Notion。

## 0. 环境与输入

- 审计机：Windows 10+，Git Bash，Node ≥20，pnpm（`npm ping` 可达；注意本机对外网有阻断，YouTube/Wikipedia 等域名不可达属环境噪音）。
- **原始交接包（审计基线）**：
  - Zip：`C:\Users\lenovo\Downloads\MSE435_Local_Agent_Production_Handoff_v2.zip`（SHA-256 应为 `7e2acb290b41348f3ef41e71786278dc822adce972ca986ca4a31e483f0a6dbc`，自行复算）；
  - 已解压副本：`D:\glmglm\MSE435\MSE435_Local_Agent_Production_Handoff_v2\`（对照 zip 校验未被改动）。
  - 其中 `02_AGENT_MASTER_PROMPT.md`、`03_PRODUCTION_PLAN.md`、`04_ACCEPTANCE_CRITERIA.md`、`architecture/QA_RELEASE_GATES.md`、`05_IMPLEMENTATION_INVENTORY.md` 是验收的原始条款。
- **被审计仓库**：`D:\glmglm\MSE435\mse435`（git，main 分支，HEAD 记录在案；`git log --oneline` 可见全部生产提交）。生产构建产物 `apps/web/dist/` 未入 git，需自行 `pnpm build` 重建后核对。
- **用户原始 Notion 笔记（内容事实的最高真源）**：通过用户的 Notion connector 读取，至少覆盖：
  1. MS&E 435｜Course Home & Operating Protocol
  2. 内容闭环｜第 1–9 课；逐课状态表｜第 1–9 课
  3. 用户反馈索引｜MS&E 435
  4. Canonical Markdown｜规范与首批样稿；Canonical Markdown 规范 v1；首批 Markdown 内容完整性审计
  5. Stage 3 系列：Product Experience Definition / Frontend Benchmark Board / 信息架构 Gate 3.2 / Gate 3.3 视觉方向 / Technical Spike / Design System & Architecture Freeze
  6. Lecture 01–09 的权威 Dossier 与各课「文章结构设计」页
  7. 补充研究（Digital Labor、开放权重、Agent 可调用线下服务 等）
  8. 相关 Study Pack 摘要页（如可及）

## 1. 审计问题（一句话）

**生产方声称："Handoff v2 的 P0–P7 全部完成、04_ACCEPTANCE_CRITERIA 的 A–I 全部通过、九课内容零丢失、归属清晰、测试 42/42 全绿。" 请逐条证实或证伪。**

## 2. 必做核查（按顺序）

### A. 材料与基线
- [ ] zip SHA-256 复算一致；解压副本与 zip 内容一致。
- [ ] 仓库 `content/` 与交接包 `content/` 做逐文件 diff：九课 `.md` 应只有**已登记于 `CONTENT_ISSUES.md` 的修订**（C-01~C-04：日期句去过程化、L5 编辑图说明段改写、L7 自指句、Alpha Mao 署名）与字体/空白级差异；任何**未登记**的正文改动都是发现。
- [ ] 20 个 assets 逐字节一致。

### B. 重建与测试复跑（不要相信报告里的数字）
- [ ] `pnpm install && pnpm compile && pnpm build` 全部成功；compiler 输出 metrics 应为 9 lectures / 104 blocks / 76 sources / 0 errors / 0 warnings；52 组脚注。
- [ ] `pnpm --filter @mse435/content-compiler test`：11/11。
- [ ] `cd tests/e2e && npx playwright test`：42/42（含 9 课 × 桌面+移动的"文本零丢失"门槛：模型每个节点采样必须出现在渲染 DOM）。任何跳过/放宽（如 axe 的 target-size 行内豁免）必须有文档依据且理由成立（WCAG 2.5.8）。
- [ ] `node scripts/audit-report.mjs`：最重页 JS gzip ≤ 10 KB，无 React/Vue/Svelte 运行时。
- [ ] `node scripts/screenshots.mjs` 可复现截图包，与 `screenshots/` 已提交基线肉眼可对上。

### C. 站点实测（起本地静态服务，逐页浏览器核查）
- [ ] 路由：/ 、9× /lecture/<slug>/ 、/source/<id>/ ×76、/search/、/about/、404。
- [ ] 320/390/768/1440 无页面级横向溢出。
- [ ] 键盘：脚注角标、图「放大查看 ⤢」lightbox（打开/拖拽/Esc/新窗口原图）、workload-location explainer 的 JS 与无 JS 双态、prev/next、搜索输入与 Browse。
- [ ] Pagefind 索引存在；搜索中文关键词有结果（如"倒三角""润泽"）。
- [ ] axe：golden pages critical/serious = 0。

### D. 内容完整性（核心，需对照 Notion/Dossier）
对 L1/L3/L9 做深度反向抽查，另在 L2/L4–L8 各抽 2 个高价值点：
- [ ] L1：2024/2026 三层收入表（Apps 5→60、Infra 10→75、Semis 75→300、65% vs 75% 口径并存）、custom silicon 机制、bundled AI 双向偏差、Consumer AI 的 Reach/Habit/95% free。
- [ ] L3：Abilene 2.1GW 细节、Facility BOM 合计 19.2、IT≈40、完整≈60、中美 1908–2480 万/B‑1 22.3、raw ratio 5.5–7.3 及其拆解、GPU 长寿命证据、Digital Labor 框架。
- [ ] L9：Chai-2 双分母（26/52 与 15.5%；VHH 20.0%、scFv 13.7%、<2 周）、深栈反例、agent-callable services 要素清单、pipeline-in-a-person、工具vs资产。
- [ ] 每项核对三处一致：Notion/Dossier 原始记录 → Canonical Markdown → 渲染页面文本。
- [ ] 观点归属：任选 10 条 user-insight / external-research / speaker-prediction，确认署名标签（「Alpha Mao 观点」「延伸研究」「讲者预测」）与 Notion 中的原始归属一致，无静默升级为课堂观点。
- [ ] 过程残留：正文不应出现 Dossier/frontmatter/语义块/版本号/轮次/会话类词汇（`mse435:block` 注释层除外）。

### E. 诚实性与文档一致性
- [ ] `KNOWN_LIMITATIONS.md`、`CONTENT_ISSUES.md` 声称的每一条限制/决定是否属实（例如：计算器已按用户决定移除且主仓库无残留、头像覆盖 6/9、外链巡检受网络限制、Study Packs 不在生产包）。
- [ ] 仓库内不存在 Notion 依赖、被删的 A/B 探索稿、v1 失败稿，或对 `apps/web` 的内容反向依赖（删除 apps/web 后 content+compiler 校验仍成立的证据）。

## 3. 输出要求

产出 `AUDIT_REPORT.md`（放仓库根，不覆盖其他文件）＋对话内摘要：
1. **总判定**：PASS / PASS-with-notes / FAIL。
2. **门槛表**：Handoff 十条 Release Gates 与 04_ACCEPTANCE A–I 逐项 ✅/❌/⚠️，附证据（命令输出、截图、文件行号）。
3. **发现清单**：按 `blocker / major / minor / note` 分级；每条含复现步骤与建议。
4. **内容抽查表**：上述 D 项逐条的三方一致性结果。
5. **对生产报告的勘误**：任何与事实不符的主张。

## 4. 已知的、不应计为缺陷的事项（但仍请核实其真实性）

- 计算器：用户明示不做，主仓库应无残留（worktree/分支已删除）。
- TOC 侧栏、/figure/<id>/ 路由、ContextNote 旁注、insight 折叠：设计内未启用项，见 KNOWN_LIMITATIONS。
- 外链巡检大量不可达：本机网络所致，规则为只报告不阻断。
