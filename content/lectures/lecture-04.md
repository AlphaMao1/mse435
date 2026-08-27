---
schema: mse435/v1
type: lecture
id: lecture-04
course: mse435-spring-2026
lecture: 4
week: 4
date: 2026-04-24
slug: enterprise-ai-and-service-as-software
title: Ali Ghodsi：基础设施、企业 AI 与服务软件化
title_en: Ali Ghodsi (Databricks), Infrastructure, Enterprise AI, and Service As a Software
speakers:
  - name: Ali Ghodsi
    organization: Databricks
    role: guest
  - name: Apoorv Agrawal
    role: moderator
language: zh-CN
status: canonical
summary: 从模型能力与企业生产率的断层出发，解释企业语境、流程重构和软件各层壁垒，并讨论应用价值、开放权重与公司竞争优势如何重新分布。
topics:
  - enterprise-ai
  - organizational-context
  - workflow-redesign
  - software-economics
  - competitive-advantage
reading_ids:
  - w04_m01
  - w04_m02
source_manifest: ../sources/manifest.json
updated: 2026-08-27
---

# Ali Ghodsi：基础设施、企业 AI 与服务软件化

> 模型已经能写代码、总结文档、回答专业问题，为什么企业生产率没有同步跃升？这节课把问题从“模型是否足够聪明”转向企业语境、流程和软件结构：真正的价值往往要等组织重新设计怎样完成工作以后才出现。

## 人物与公司：为什么 Databricks 会这样看企业 AI

**Ali Ghodsi** 是 Databricks 联合创始人兼 CEO，早期参与 UC Berkeley AMPLab 与 Apache Spark。Databricks 的产品位置处在企业数据、分析、机器学习与 AI 基础设施之间，因此 Ali 观察的不是单一聊天产品，而是模型怎样进入既有数据系统、权限结构和生产流程。[^lecture][^solomon]

这也解释了课堂的两条主线：一条是企业内部“John/Jane”式语境为什么难以被通用模型直接取代；另一条是软件生成变便宜以后，数据、流程与竞争优势怎样重新分布。

## 本课在回答什么

1. 企业缺少的是更强模型，还是组织内部语境？
2. 为什么单个任务变快，公司的整体生产率仍可能不变？
3. Databricks 的连接器案例为什么必须重构流程，才从 9 个月走到一季度完成 7 个？
4. 软件生成成本下降以后，哪些壁垒会削弱，哪些仍然沉重？
5. 应用侧价值增加以后，独立应用、模型公司和平台公司谁能获得利润？

## 模型能力与企业价值之间的断层

Ali 用“我们已经拥有 AGI”表达他对模型能力的强判断，但课堂最重要的不是 AGI 定义，而是随后出现的反差：模型在公开评测和通用任务上很强，企业中却仍有大量试点无法转成可测量的利润影响。

课堂引用的 MIT Project NANDA 报告研究了约 300 个公开部署、52 次访谈和 153 份高管调查，并用“约 95% 企业 GenAI 试点没有可测量 P&L 影响”概括落地断层。这个数字适合说明**试点多、企业级价值少**的方向，不是所有企业项目的精确失败率。[^nanda]

<!-- mse435:block
id: l04-enterprise-gap
type: figure-spec
status: design-required
origin: editor
-->

`通用模型能力 → 企业语境 → 流程与工具 → 权限与责任 → 真实业务结果`

如果只把第一项变强，后面几项不变，企业生产率就不会按模型 benchmark 同比例提高。

## 企业语境不是一堆文档

Ali 用公司里的 “John” 或 “Jane” 说明一种常见知识：他们知道客户当前发生了什么、某项规则有哪些例外、过去为什么作出某个决定、谁能批准、不同系统怎样对应，以及哪些信息已经过期。

这类语境至少包括：

- 当前业务状态，而不是静态百科；
- 历史决定和例外；
- 系统之间的关系；
- 权限、责任和组织边界；
- 对信息新旧与可靠性的判断。

客服案例进一步说明长尾问题的结构。简单问题已经被 FAQ、知识库和一线人员解决，真正转到专家手里的往往是跨系统、带例外且信息不完整的问题。把文档全部放进向量数据库，可以改善检索，却不自动恢复这些动态状态与隐含规则。

<!-- mse435:block
id: l04-software-path
type: user-insight
origin: user
-->

> **软件可以理解为预先封装的一条任务路径。**
>
> 它避免用户直接面对几乎无限的计算机操作空间。AI 能降低界面和固定流程的生成成本，但企业工作仍需要状态、系统集成、可靠性与现实执行；这些内容并不会因为“可以自然语言下指令”而自动消失。

所谓“屎山代码”只是语境难题的极端形式：历史补丁、客户例外、过时接口和组织决策都被固化在系统里。它重要，但不能把企业语境缩窄成技术债。

## 单个任务变快，不等于公司生产率提高

电动机替换蒸汽机以后，工厂没有立刻获得全部效率收益；企业后来重新设计厂房与生产线，才真正利用分布式动力。计算机进入办公室也经历类似过程：如果只把原流程中的一个步骤数字化，组织结构和审批顺序不变，整体收益会被其他环节吞掉。

<!-- mse435:block
id: l04-workflow-redesign
type: course-claim
origin: course
time: 00:16:25-00:20:37
-->

AI 也是如此。生成一段代码可能只需几分钟，但需求是否正确、测试环境是否可用、异常由谁处理、上线后谁负责，都可能继续按旧速度运行。企业生产率取决于**整条流程的互补环节**，不是最快的单项工具。

## 连接器案例：两天原型为什么不能直接上线

Databricks 过去开发一个生产级连接器，大约需要三个季度。模型后来可以在两天内生成一个看起来可用的原型，但原型缺少生产要求：需求细节、测试覆盖、异常处理、兼容性和长期维护。

团队没有把剩余七八个月简单归咎于“模型不够强”，而是重新设计工作：

| 旧流程 | 新流程 |
|---|---|
| 需求排队后交给单个工程师 | 产品与工程快速反复澄清需求 |
| 实现、测试按顺序进行 | 测试环境与实现并行推进 |
| 等待共享测试资源 | 部分测试工作外包或自动化 |
| 单人对完整连接器负责 | 多人共同覆盖接口、测试和上线 |
| 一个连接器约 3 个季度 | 一个季度完成 7 个连接器 |

<!-- mse435:block
id: l04-connectors
type: course-claim
origin: course
time: 00:20:37-00:25:04
-->

这个案例的结论不是“AI 写代码快了 21 倍”。真正的跃升来自代码生成与需求、测试、协作和责任重构同时发生。它也为后面 L8 的问题提供了地基：生成软件和投入生产不是同一件事。

## 软件各层的成本下降速度不同

Chris Paik 的《The End of Software》提出一个激进判断：当自然语言可以生成针对个人和任务的界面，传统 SaaS 将被拆解。课堂没有简单接受或否定，而是把软件拆成不同层。[^paik]

| 软件层 | AI 当前影响 | 仍然沉重的部分 |
|---|---|---|
| 界面、表单、演示 | 生成和替换最快 | 视觉一致性、用户研究、可靠交互 |
| 常规数据模型、后端、工作流 | 已大量进入生成范围 | 与真实业务规则保持一致 |
| 历史数据、系统集成、异常处理 | 可辅助迁移和编码 | 既有状态、长尾例外、跨系统责任 |
| 身份、权限、安全、审计 | 能生成配置和建议 | 授权、责任、合规与长期治理 |
| 系统记录（system of record） | 上层体验可被重做 | 数据真实性、交易状态和组织依赖 |

因此，软件行业不会一起消失，也不会原样保留。生成成本下降会重新分配哪些能力值得付费、哪些能力能形成长期壁垒。

## 竞争优势怎样被重新检查

课程后的讨论使用 Hamilton Helmer 的 7 Powers 作策略检查，但不把七项平均展开。L4 最值得保留的是三项发生明显变化的力量。

### 1. 切换成本：表面变轻，深层仍重

AI 降低 UI、常规代码和部分迁移脚本的成本；但历史数据、系统记录、权限、审批和跨系统工作流仍可能很难迁移。AI 助手本身还会积累长期对话、偏好、项目背景和协作方式，形成新的**语境切换成本**。这首先是单用户历史沉淀，不自动等于网络效应。

### 2. 反向定位：真正难复制的是商业模式

“加一个 AI 功能”往往容易被既有公司复制。更有意义的反向定位是从按席位收费转向按结果或完成工作收费。如果 incumbent 完整复制会主动破坏旧利润池、渠道和组织方式，新进入者才可能形成真正的 counter-positioning。

### 3. 数据/经验网络效应：日志多还不够

客户多、调用多、日志多并不足以形成 Power。更值得观察的是 Agent 是否在真实工作流中持续产生：

`任务 → 状态 → 动作 → 修正 → 结果`

这些经验只有在结果可观测、评价可靠、能归因、有权使用，并能改善其他用户的 Agent 时，才可能形成网络经济。它属于谁也不能预设：模型、应用、系统记录平台和客户分别控制不同片段。

<!-- mse435:block
id: l04-seven-powers
type: user-insight
origin: user+external
-->

> **AI 不是让所有竞争优势消失，而是改变 Power 的来源。**
>
> 开发固定成本下降，算力规模经济可能增强；高风险任务中的品牌与信任仍重要；独占数据、算力、分发和牌照仍可能成为 Cornered Resource；标准流程更容易复制，但异常处理、评价体系和组织学习仍可能形成 Process Power。

## 价值向应用移动，由谁获得

Ali 用 Cloud Software 与 AI 收入三角表达长期判断：价值最终更多向应用和具体任务移动。课堂原图值得保留，因为它把 L1 的问题带到企业应用。[^lecture]

<!-- mse435:block
id: l04-value-stack
type: figure
origin: course
asset: ../assets/l04/cloud-ai-value-stack.png
source: https://www.youtube.com/watch?v=sRvrXL83N-c
provenance: secondary-reconstruction-from-official-video
alt: Cloud Software 与 AI 收入三角比较
-->

![Cloud Software 与 AI 收入三角比较](../assets/l04/cloud-ai-value-stack.png)

*图 1：课堂画面的二次恢复。它表达 Ali 对长期收入向应用移动的判断，不是统一审计口径。*

这张图需要同时保留三个边界：

- 统计的是估算收入，不是完整社会价值；
- 应用层最终更大，不代表今天能事前识别独立应用赢家；
- 模型、云和平台公司也可以向上进入应用。

<!-- mse435:block
id: l04-value-firm
type: user-insight
origin: user
-->

> **应用层价值与公司价值捕获是两件事。**
>
> 一项任务的价值更靠近应用和结果，并不意味着当前独立 App 公司自动获胜。模型公司、数据平台和云厂商都可能通过分发、客户关系、系统状态和纵向扩张获得这部分价值。

## 开放权重会把模型业务变成低利润 Token 工厂吗

Ali 预测开放模型会给前沿模型定价带来压力，使模型层更接近少数玩家、大规模、较低利润的 Token 工厂。课程结束后的研究给出更细的答案：[^open-gap]

- 已经成熟的能力会随着开放模型扩散而迅速降价；
- 新的闭源前沿仍可能保留几个月的能力溢价；
- Meta 可以开放模型扩大生态，因为主要收入不来自 API；
- DeepSeek 等公司可以同时开放权重并销售原厂服务；
- 开放 checkpoint 还可以成为第三方继续训练的起点。

开放权重因此同时压低成熟能力价格、扩大推理与训练市场、降低企业专门化门槛，并让企业数据、评价和产品相对更重要。它不保证 model layer 最终只有一种低利润均衡。

## 精选课堂问答

<!-- mse435:block
id: l04-qa-context
type: qa
origin: course
time: 00:02:24-00:07:36
-->

### 通用模型为什么不能直接替代公司里的 John 或 Jane？

因为他们掌握的不只是文档，而是当前状态、历史例外、权限与跨系统关系。企业价值需要模型进入这些动态语境。

<!-- mse435:block
id: l04-qa-software-dead
type: qa
origin: course
time: 00:07:36-00:13:57
-->

### 软件会不会因为 AI 生成代码而消失？

部分界面、常规代码和迁移成本会下降，但数据、品牌、信任、权限和系统依赖仍可能形成壁垒。不同软件层会出现不同结果。

<!-- mse435:block
id: l04-qa-productivity
type: qa
origin: course
time: 00:16:25-00:25:04
-->

### 为什么模型两天生成连接器，企业仍要重构流程？

原型不等于生产系统。团队只有同时改变需求、测试、协作和责任分工，才把单点加速转成整体产出。

<!-- mse435:block
id: l04-qa-value
type: qa
origin: course
time: 00:25:04-00:32:28
-->

### 如果价值向应用移动，投资者应该直接押注应用公司吗？

课堂长期看好应用价值，但也承认赢家难提前识别，平台公司能跨层扩张。产业层判断不能直接替代公司分析。

## 课前材料怎样进入这节课

Chris Paik 的《The End of Software》提供“可生成界面与定制软件”这一激进外部观点，正文用它检验软件不同层的替代速度，而不是把整篇文章当作课堂结论。Ali 与 David Solomon 的对话补充 Databricks 的企业数据平台、开放生态和公司战略背景。[^paik][^solomon]

## 小结

企业 AI 的价值断层不能只归结为“缺少内部文档”。模型能力需要进入动态语境、真实流程、权限和结果，才会转化成公司生产率。连接器案例说明，最大的收益往往来自重做整个工作系统，而不只是让某个任务更快。

软件生成会削弱部分进入门槛和切换成本，却不会让历史数据、系统记录、权限、异常处理和长期治理同步消失。应用价值增长也不自动决定公司赢家。更可靠的方法是逐层检查：什么变便宜了，什么仍然控制状态和结果，以及 incumbent 是否愿意复制新的商业模式。

## 来源

[^lecture]: Stanford Online, *Ali Ghodsi (Databricks): Infrastructure, Enterprise AI, and Service As a Software*, 2026-04-24, https://www.youtube.com/watch?v=sRvrXL83N-c
[^paik]: Chris Paik, *The End of Software*, https://docs.google.com/document/d/103cGe8qixC7ZzFsRu5Ww2VEW5YgH9zQaiaqbBsZ1lcc/edit?tab=t.0
[^solomon]: Goldman Sachs, *Ali Ghodsi in conversation with David Solomon*, https://www.youtube.com/watch?v=WLrRhc6hig4
[^nanda]: MIT Project NANDA, *The GenAI Divide: State of AI in Business 2025*, July 2025, https://nanda.media.mit.edu/ai_report_2025.pdf
[^open-gap]: Stanford HAI, *AI Index 2026 — Technical Performance*; Epoch AI, *Open–closed model performance gap*, https://hai.stanford.edu/ai-index/2026-ai-index-report/technical-performance ; https://epoch.ai/data-insights/open-closed-eci-gap
