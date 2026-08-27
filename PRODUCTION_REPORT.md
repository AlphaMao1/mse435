# PRODUCTION REPORT｜MS&E 435 Web Edition v1

日期：2026-08-27 · 执行：本地 Coding Agent（ZCode），按 `02_AGENT_MASTER_PROMPT.md` P0–P7 顺序完成

## 1. 结果总览

| Gate | 结果 |
|---|---|
| 1. Content gate | ✅ 9/9 lectures 编译通过，0 error / 0 warning |
| 2. Provenance gate | ✅ Course / Assigned Reading / User / External / Editor 归属在 DOM 结构与标签中保留 |
| 3. Golden-page gate | ✅ L1/L3/L9 桌面 + 移动全页截图通过（见 screenshots/） |
| 4. Responsive gate | ✅ 320 / 390 / 768 / 1440 全部页面无横向溢出（自动化） |
| 5. Accessibility gate | ✅ axe critical/serious = 0；键盘可达；reduced-motion 生效 |
| 6. JS budget gate | ✅ 最重页面交互 JS 2.48 KB gzip；framework 运行时 = 0 KB |
| 7. Source gate | ✅ 76 条 Source Registry；内部 source 路由与回链由编译器生成并校验 |
| 8. Visual regression gate | ✅ Course Home / L1 / L3 / L9(±explainer) / Source Detail 基线已产出 |
| 9. No-template-drift gate | ✅ L1（数据论证）/L3（工程系统+宽图+explainer）/L9（科学解释链）构图不同、系统同一 |
| 10. Canonical independence gate | ✅ 内容独立目录 + 编译器可脱离 app 校验（测试固化） |

数量基线：9 lectures · 104 semantic blocks（全局唯一）· 20 个原图资产 · 52 组脚注 · 13/13 figure-spec 已实现可视化 · Q&A 39 · User Insight 20。

## 2. 关键实现

- **独立 Content Compiler**（TypeScript + unified/remark-gfm + Zod + 白名单序列化器）：frontmatter 校验、`mse435:block` 语义解析与所有权规则、脚注重排、资产/内链/来源解析、Article Model + Source Registry + figure/search manifests + diagnostics 输出。11 个单元测试覆盖规范要求的所有错误条件。
- **静态 Renderer**（Astro 5 static）：Course Home、9× Lecture、76× Source Detail、Search/Browse 单入口、About、404。版式严格按冻结 Design System：单一 master grid，Reading/Context/Wide Figure/Explainer Stage 四种语义宽度切换，移动端重排而非缩放。
- **证据层**：每个 figure/spec 有 takeaway 与来源行；SourceQuick 桌面浮层 / 移动底部卡；Source Detail 页含 metadata → 支撑的正文块 → 原始链接/资产。
- **搜索**：Pagefind Extended 构建后索引（zh-CN 分词）， Browse 列表来自 compiler 的 search-records.json，空索引时优雅降级为浏览模式。
- **13 个 figure-spec 全部正式绘制**：其中 l03-workload-location 为唯一 Explainer Stage（任务选择器 + 静态表格完整降级）；chai2-evidence 明确区分两个分母；compute-arr 遵守"同步变化 ≠ 因果公式"且不虚构数值轴；drug-chain 标注 10–15 年传统基线并在移动端转纵向。

## 3. 测试与审计

- Compiler：11/11 通过（frontmatter、重复/畸形块、非法 origin/type、缺资产/alt、未定义脚注、raw HTML 阻断、Registry 稳定 ID、payload/flow 分离、结构快照）。
- Playwright：24/24 通过（路由全量、四档宽度溢出、axe golden pages、控件命中尺寸、SourceQuick→Detail、脚注快速来源 + Esc 返回、explainer JS/无 JS 双态、内容独立性）。报告：`tests/qa/accessibility.json`、`controls-target-size.json`。
- JS 预算：`tests/qa/js-budget.json`——88 页实测，无 React/Vue/Svelte 运行时痕迹，最重页 2.48 KB gzip。
- 外链巡检：`tests/qa/external-links.json`——56 条 URL。多数不可达项为**本机网络环境所致**（YouTube/Stanford 等域名 TLS 直连被重置；McKinsey/OpenAI/businesswire 反爬 403；biorxiv/coreweave 限流 429），非死链结论需在正常网络复核；按计划只报告不阻断。

## 4. 视觉校准记录（相对 Gate 3.5 冻结板的落地修正）

- `.prose-h2` 一度重置水平 margin 导致标题跳列——修复后 master grid 全线对齐；
- 图片资产同步路径错误导致首版破图——修正 sync 脚本基准后 OK；
- figure payload 曾把图片段重复序列化进图注位——编译器现剥离独立图片段落，正文与图形不重复；
- 三个 spec 表格滚动容器补齐焦点属性；晚段药物链不再用透明度压对比度；
- SourceQuick 委托关闭逻辑曾误吞刚打开的面板——已区分触发器冒泡。

## 5. 交付物清单

源代码 repo（本目录）、pnpm-lock.yaml、`apps/web/dist/` 静态产物、compiler outputs（build/content-model/*）、测试与 QA 报告（tests/qa/*）、golden 截图包（screenshots/）、`PRODUCTION_STATUS.md`、`KNOWN_LIMITATIONS.md`、`CONTENT_ISSUES.md`（本轮为空）、ADR 001–003、构建/预览/测试命令（README.md）。

## 6. 第二轮｜面向陌生读者的内容审查（2026-08-27）

按"对外公开、零上下文可读"标准对内容与渲染文本重审，结论：

**过程残留清零**。全量模式扫描（Dossier/Study Pack/语义块/figure-spec/frontmatter/v1v2/轮次/会话与工具痕迹/占位符）在可见正文中仅命中三类问题并已修复：L6/L7/L8 的日期记账句（去除 frontmatter 等私有词汇，事实保留）、L5 的"编辑图说明"绘图指令段（改写为读者引出句）、L7 一处论文体自指；`mse435:block` 注释层按规范本就不进入阅读视图。

**术语先行检查通过**：抽查 prefill/KV cache/Tensor Core/HBM/NVLink/TTFT/ARR/checkpoint/system of record/VHH/scFv/CRO/target crowding 等，全部在首次出现处有中文地基或同位解释；跨课引用使用编号+主题（课程含目录语境）。

**依赖清晰性**：关键数字→脚注→Source Registry 链路自动校验；每个图形的来源行/折叠数据表/alt 描述齐备；prev-next 与搜索深链测试覆盖。

**重审中发现并修复的严重回归**（详见 CONTENT_ISSUES.md 渲染层部分）：figure 类块的后续正文未渲染、claim 块被转义为字面 HTML、两个 spec 视觉改写了原文表格、表头 uppercase 扭曲原文。为此新增 **9 课 × 桌面/移动「文本零丢失」自动化门槛**——今后任何布局分支漏掉内容都会在 CI 直接失败。

测试规模由 24 增至 **42 项，全部通过**（第 3/4 轮保持 42 项全绿）。

## 7. 第三轮｜整体美观度提升（2026-08-27）

对照参考系逐项校准后落地的改进（全部服务于内容本身，未触碰冻结规则——无 hero、Cardinal 仅作身份色、无彩虹卡片）：

| 改进 | 参考系依据 | 说明 |
|---|---|---|
| 自托管子集衬线 | DESIGN_SYSTEM §3 允许项；Stripe Press 的出版物确定性 | 从九课语料自动裁出 Noto Serif SC 三个字重（共约 300 KB），裸 Windows 不再回退宋体 |
| 标题尺度与行距 | Works in Progress 的 confident headline | 主标最大 46px / 行高 1.24，层级更清晰 |
| 章节编号 | 学术期刊/WIP 章节语法 | `01/02…` Cardinal 等宽小号前置，仅装饰计数、不进入 DOM 文本 |
| 引言体升级 | Quanta pull-quote | 导语引块改用衬线 + 意大利度，保留 Cardinal 左缘条 |
| 首屏问题组前移 | Design System LectureHeader 契约（2–4 questions） | "本课在回答什么"的问题列表提前至头部，数据仍来自 Canonical 正文，零新增主张 |
| 规格图图版化 | OWID/出版物的 figure plate | spec-frame 增加「编辑图 + 图题」头部栏，横向滚动只作用于图形窗格 |
| 细节修正 | — | 脚注命中区改绝对定位扩展（不再撑行高）、footer 纸带底色、表格行 hover、prev/next 微浮动 |

JS 预算复测不变（最重页 2.50 KB gzip）；42 项测试全绿；截图包已重出。

## 8. 第四轮｜图像身份 + 课堂图片查看体验（2026-08-27）

- **人物与机构视觉身份**：九课讲者 6/9 取到真实照片（GitHub 公开头像），其余 3 位使用设计字章；10 家机构中 9 家取到官方标志/收藏图标；全部带来源记录与 About 页用途声明。首页目录与每课头部以低饱和芯片呈现。
- **图片完整性**（用户报告"被裁剪"）：根因修复如 CONTENT_ISSUES 渲染层增补 §2——intrinsic-size 封顶、低清降档、lightbox（42 项测试中的交互断言覆盖开关/键盘）、横滚渐隐提示。
- **归属署名**：按用户要求将用户观点显式署名为「Alpha Mao 观点」（正文 3 处 + 渲染层补标），About/页脚同步（CONTENT_ISSUES C-04）。

## 9. 剩余事项

进入发布前建议执行一次 Acceptance Gate 0「陌生读者测试」（真人只看站点复述一课），以及在外链可达网络重跑 link-audit。除此之外，04_ACCEPTANCE_CRITERIA.md 中 A–I 各项均可勾选。
