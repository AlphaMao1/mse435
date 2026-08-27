# Stanford MS&E 435｜九课 Canonical Markdown 完整包

本目录是 Stanford MS&E 435 Spring 2026《Economics of the AI Supercycle》的完整公开内容层。

九篇 Lecture 均已经从权威 Dossier、文章结构页、User Notes、Assigned Readings、补充研究、课堂 Q&A 与图像资产反向核查。Canonical Markdown 是正文的单一事实来源；未来前端只负责呈现，不重新判断内容重要性，也不能为了版式删除有价值内容。

## 目录

- `SPEC.md`：Canonical Markdown 内容与语义规范；
- `lectures/lecture-01.md` 至 `lecture-09.md`：九课完整公开笔记；
- `assets/`：已进入公开内容的原图、课堂恢复图和阅读材料图；
- `sources/manifest.json`：九课官方录像、Assigned Readings、公开资产与外部研究映射；
- `COVERAGE_MATRIX.md`：九课 Dossier → Markdown 反向覆盖矩阵；
- `CONTENT_COMPLETENESS_AUDIT.md`：九课内容完整性统一验收；
- `VALIDATION_REPORT.md` / `.json`：schema、语义块、脚注、资产与来源验证结果；
- `MANIFEST.json`：交付包文件、大小与 SHA-256 清单。

## 九课状态

| Lecture | 标题 | 状态 |
|---:|---|---|
| 01 | 生成式 AI 经济学导论 | Canonical / 审核通过 |
| 02 | 芯片：GPU 经济学 | Canonical / 审核通过 |
| 03 | 基础设施：建设吉瓦级 AI 工厂 | Canonical / 审核通过 |
| 04 | Ali Ghodsi：基础设施、企业 AI 与服务软件化 | Canonical / 审核通过 |
| 05 | Sachin Katti：基础设施与综合案例 | Canonical / 审核通过 |
| 06 | Yash Patil：智能——解锁企业内部知识 | Canonical / 审核通过 |
| 07 | Tuhin Srivastava：推理——构建推理云 | Canonical / 审核通过 |
| 08 | Guillermo Rauch：应用、AI 编程与软件的未来 | Canonical / 审核通过 |
| 09 | 应用：生命科学中的 AI | Canonical / 审核通过 |

## 内容原则

- Markdown 本身必须可以独立阅读；
- Caveat 不能替代结论：有数据、计算和方向性判断时，先展示结果，再解释口径；
- Course / Assigned Reading / User / External Research / Editor 的来源归属必须可识别；
- 人物、公司、案例、数字、必要术语、用户推导和精选 Q&A 不得无声消失；
- 完整逐字稿、全部 Q&A、未选图和研究过程继续留在 Study Packs / Dossier 来源层；
- `figure-spec` 表示图的论证内容已确定，正式视觉需要按照冻结的 Design System 重画，而不是内容仍未决定。

## 统一验证

当前自动验证结果：

- 9 / 9 Lecture；
- 104 个语义块，ID 全局唯一；
- 20 个公开资产文件，所有引用路径存在；
- 52 组脚注引用，定义完整；
- Source Manifest 覆盖九课；
- 0 error / 0 warning。

## 下一阶段

Stage 3 的 Design System 与技术架构已经冻结。九课内容完成后，生产前端可以按以下边界开始实现：

`Canonical Markdown + Assets + Source Manifest → Independent Content Compiler → Article Model + Source Registry → Static Renderer`

内容层不绑定 Astro、React、Svelte 或任何部署平台；Article Model 与 Source Registry 是前端可替换的兼容边界。
