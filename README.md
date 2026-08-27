# Stanford MS&E 435｜Web Edition（中文课程编校版）

把 Stanford MS&E 435《Economics of the AI Supercycle》（Spring 2026）九节课编辑成的**中文 Web 原生课程编校版**：第一次阅读像研究出版物，需要核验时显露 Source / Method / Data，真正复杂的机制才进入可探索 Explainer。

North Star、产品定义、设计冻结与技术架构的完整说明见 `Handoff` 包（`00_NORTH_STAR.md` / `01_PRODUCT_TARGET.md`）；本 README 只讲怎么跑。

## 架构

```text
content/lectures/*.md + assets + sources/manifest.json   ← 内容真源（不可被前端改写）
        ↓  packages/content-compiler（TypeScript + unified/remark-gfm + 白名单序列化 + Zod）
build/content-model/*.json                              ← Article Model / Source Registry / manifests
        ↓  apps/web（Astro 5 静态输出，零框架运行时）
apps/web/dist                                           ← 可部署到任意静态主机
        ↓  pagefind --site dist                         ← 中文全文搜索索引（构建后）
```

关键边界（详见 `docs/adr/`）：

- **Compiler 先于框架**：Astro 只消费 JSON 契约，从不解析 Canonical Markdown；删除 `apps/web` 不影响内容与校验。
- **Canonical Markdown 独立可读**：标准 Markdown + HTML 注释语义块，不使用 MDX/JSX。
- **渐进增强**：交互全部 vanilla TS；未用 JS 时表格/公式/Q&A 完整可读。

## 常用命令

```bash
pnpm install                # 安装全部 workspace 依赖

pnpm compile                # 编译九课 → build/content-model/
pnpm --filter @mse435/content-compiler test          # compiler 单元测试

pnpm --filter @mse435/web dev      # 本地开发（先编译再 astro dev）
pnpm build                         # 编译 + 静态构建 + Pagefind 索引 → apps/web/dist

# 本地预览 dist（任选其一）
npx serve apps/web/dist
node tests/e2e/scripts/static-server.mjs apps/web/dist 4321

# QA
cd tests/e2e && npx playwright test      # 路由/响应式溢出/axe/交互/独立性 全量回归
node tests/e2e/scripts/screenshots.mjs   # 生成全页截图 → screenshots/
node tests/e2e/scripts/audit-report.mjs  # JS 体积预算报告 → tests/qa/js-budget.json
node tests/e2e/scripts/link-audit.mjs    # 外链巡检（只报告，不阻断）→ tests/qa/external-links.json
```

## 目录

```text
content/                    # Canonical Markdown 九课 + 20 资产 + Source Manifest（真源）
packages/content-schema/    # Zod：frontmatter / 语义块 / Article Model / Source Registry
packages/content-compiler/  # 独立编译器与 CLI（含单元测试）
packages/design-tokens/     # 冻结 Design Tokens（JSON/CSS 同源）
apps/web/                   # Astro static renderer
tests/e2e/                  # Playwright QA + 截图 + 审计脚本
docs/adr/                   # 架构决策记录
screenshots/                # golden pages 桌面 + 移动全页截图
tests/qa/                   # accessibility / js-budget / external-links 报告
```

## 发布产物

`apps/web/dist/` 是纯静态目录（HTML/CSS/JS/图片/Pagefind 索引），可直接部署到 Cloudflare Pages、Vercel、Netlify、GitHub Pages 或任意对象存储——没有服务端依赖，也没有托管商格式绑定。

## 维护守则

1. 内容问题登记 `CONTENT_ISSUES.md`，禁止为版式需求修改 `content/lectures/*.md`；
2. 新语义块类型必须先进 content-schema 与 compiler 测试；
3. 视觉改动后重跑 `screenshots.mjs` 并对比 L1/L3/L9 三张永久基准页（desktop+mobile）；
4. 性能预算作为发布门槛：普通页面交互 JS <10 KB gzip，单 island <60 KB gzip，framework 运行时 = 0。
