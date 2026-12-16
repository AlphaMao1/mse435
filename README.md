# Stanford MS&E 435｜中文 Web 编校版

**简体中文** | [English](README.en.md)

**在线阅读**：<https://alphamao1.github.io/mse435/>

Stanford MS&E 435《Economics of the AI Supercycle》（Spring 2026）九课中文 Web 版。页面把课堂主线、指定阅读、Alpha Mao笔记和延伸研究组织成可连续阅读、可检索、可下钻来源的静态课程网站。

## 架构

```text
content/lectures/*.md + assets + sources/manifest.json
        ↓  content-compiler
build/content-model/*.json
        ↓  Astro 静态渲染
apps/web/dist
        ↓  Pagefind
可直接部署的静态网站
```

- Canonical Markdown 是内容真源，前端只消费编译后的 Article Model。
- 网站不包含 React、Vue 或 Svelte 运行时；交互使用少量 vanilla TypeScript。
- 表格、脚注、来源和正文在关闭 JavaScript 后仍可阅读。

## 本地运行

```bash
pnpm install
pnpm compile
pnpm --filter @mse435/content-compiler test
pnpm --filter @mse435/web typecheck
pnpm build
pnpm test:e2e
```

预览构建产物：

```bash
node tests/e2e/scripts/static-server.mjs apps/web/dist 4321
```

然后访问 `http://127.0.0.1:4321/`。

## GitHub Pages

仓库包含 `.github/workflows/deploy-pages.yml`。推送到 GitHub 的 `main` 分支后，工作流会自动：

1. 校验内容并构建静态网站；
2. 根据仓库名设置 GitHub Pages 子路径；
3. 上传 `apps/web/dist`；
4. 发布到 `https://<GitHub 用户名>.github.io/<仓库名>/`。

首次使用时，在 GitHub 仓库的 **Settings → Pages → Build and deployment** 中把 Source 设为 **GitHub Actions**。

## 目录

```text
content/                    # 九课 Markdown、20 个图像资产、来源清单
packages/content-schema/    # 内容与 Article Model schema
packages/content-compiler/  # 独立内容编译器
apps/web/                   # Astro 静态网站
tests/e2e/                  # 完整性、交互、响应式与视觉回归测试
tests/qa/                   # 自动生成的机器检查结果
screenshots/                # 视觉回归基准图
docs/adr/                   # 仍然有效的架构决策
```

## 当前基线

- 9 课；
- 45 个语义块；
- 85 条来源；
- 62 组脚注；
- 24 段 Alpha Mao笔记；
- 20 个图像资产。

---

代码与构建工具链采用 [MIT License](LICENSE) 开源；课程原始教学内容版权归原课程作者与 Stanford 所有。

*更多开源项目见 [github.com/AlphaMao1](https://github.com/AlphaMao1)。*
