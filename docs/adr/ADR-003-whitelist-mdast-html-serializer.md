# ADR-003｜Markdown → HTML 采用白名单自研序列化器

状态：Accepted · 2026-08-27

## 背景

Content Compiler 需要"可执行 HTML 结构性不可能出现"的安全性质，同时要为表格滚动、响应式图片、脚注回链注入固定 class 与无障碍属性。rehype-sanitize 默认白名单较宽，还需额外插件才能达到同样的属性注入效果。

## 决策

Compiler 用 remark-parse + remark-gfm 解析 mdast，但 HTML 输出使用自研白名单序列化器（packages/content-compiler/src/serialize.ts）：

1. 只有显式 switch 分支能产生标签；文本一律 HTML escape；
2. 任何 `html` 节点（原始 HTML）若非空即产生 error 级 diagnostic 并丢弃——Canonical Markdown 中除 `mse435:block` 注释外不应存在其他原生 HTML；
3. 链接仅接受 http(s)、站内相对路径、mailto 与纯锚点；属性经 escAttr 输出；
4. 图片统一输出受控 `<img>`，外链 URL 只进入 Source Registry 不执行任何第三方资源；
5. GFM 表格外包一层 `tabindex=0 role=region aria-label` 的滚动容器，`<pre>` 同样处理，满足 WCAG 可聚焦滚动区要求；
6. 脚注引用渲染为 `<sup><a class="fn-hook" data-fn>`，定义编号按全文首次引用顺序重排。

## 后果

- Article Model 中的 `html` 字段可直接由 renderer 以 `set:html` 使用而无需二次消毒；
- 换 renderer（Astro → 其他）时安全语义不变，因为安全性固化在编译产物而非模板层；
- 代价是 Markdown 特性子集需要维护：当前支持标题/段落/列表/引用块/GFM 表格/围栏代码/强调删除线/链接图片/脚注/分隔线——已覆盖九课 Canonical Markdown 的全部用法（compiler 测试 + 九课 0 error 佐证）。新语法需求出现时先加测试再加分支。
