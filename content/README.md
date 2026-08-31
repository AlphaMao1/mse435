# Stanford MS&E 435｜九课 Canonical Markdown

本目录保存网站的公开内容真源。九篇 Markdown 可以脱离前端独立阅读；前端不得改写、截断或重新归属正文内容。

## 目录

- `lectures/lecture-01.md` 至 `lecture-09.md`：九课完整笔记；
- `assets/`：进入正文的公开图像；
- `sources/manifest.json`：录像、指定阅读、图像与延伸研究来源；
- `MANIFEST.json`：内容文件与校验值清单。

## 内容规则

- 课堂内容、指定阅读、Alpha Mao笔记和延伸研究必须能够区分；
- 结论先于口径说明，必要限制紧跟其所约束的数字或判断；
- 人物、公司、案例、数字和推导不得为了版式被删除；
- Markdown 是单一内容真源，渲染层不得反向改变正文。

## 当前基线

- 9 / 9 课；
- 45 个语义块，ID 全局唯一；
- 20 个公开图像资产；
- 85 条来源；
- 62 组脚注；
- 24 个 `user-insight`，均以「Alpha Mao笔记」署名；
- 编译诊断为 0 error / 0 warning。

运行 `pnpm compile` 可以重新生成 Article Model、来源注册表和诊断结果。
