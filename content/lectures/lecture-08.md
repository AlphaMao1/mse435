---
schema: mse435/v1
type: lecture
id: lecture-08
course: mse435-spring-2026
lecture: 8
week: 8
date: 2026-05-22
slug: coding-ai-and-future-of-software
title: Guillermo Rauch：应用、AI 编程与软件的未来
title_en: Guillermo Rauch (Vercel), Applications, Coding AI and the Future of Software
speakers:
  - name: Guillermo Rauch
    organization: Vercel
    role: guest
  - name: Apoorv Agrawal
    role: moderator
language: zh-CN
status: canonical
summary: 从编程 Agent 与 Agent Cloud 出发，解释软件不同层的成本如何下降，以及部署、状态、权限、系统记录和真实运行为什么仍然决定产品价值。
topics:
  - coding-agents
  - agent-cloud
  - software-production
  - permissions
  - platform-strategy
reading_ids:
  - w08_m01
  - w08_m02
  - w08_m03
source_manifest: ../sources/manifest.json
updated: 2026-08-27
---

# Guillermo Rauch：应用、AI 编程与软件的未来

> 当写代码变得很便宜，软件真正稀缺的部分是什么？这节课从 vibe coding、部署和 Agent Cloud 出发，说明第一版代码只是一种原材料；真实状态、系统集成、权限、治理和长期运行仍然决定软件能否成为产品。

## 人物与公司：Vercel 为什么从部署看 AI 编程

**Guillermo Rauch** 是 Vercel 创始人兼 CEO，也是 Next.js 等开发者生态的重要推动者。Vercel 的核心位置不是训练基础模型，而是把代码变成可访问、可扩张的线上产品：构建、部署、网络、运行时和开发者体验。[^lecture][^stripe]

因此，Guillermo 对 AI 编程的核心判断不是“代码会不会自动生成”，而是：**新想法怎样进入真实用户和真实反馈。** 官方课程页日期为 **May 22**，开场画面显示 **May 21, 2026**；本文沿用课程页日期，来源层保留差异。

## 本课在回答什么

1. 编程 Agent 会把软件创作者扩大到什么范围？
2. 为什么部署和真实用户反馈仍然重要？
3. Agent workload 与传统网页服务有什么不同？
4. 哪些软件可以快速生成和丢弃，哪些状态与治理会保留？
5. Agent 为什么更容易选择某些软件模块？
6. Vercel 向 Gateway、Sandbox 和 Agent 基础设施扩张，能否形成长期优势？

## 写代码的人正在扩大，代码本身不再是完整产品

Guillermo 把软件创建者从 JavaScript 开发者逐步扩展到业务用户，再扩展到自主 Agent。Karpathy 的“vibe coding”描述了这种现象：用户主要通过自然语言表达意图，接受模型生成的大量代码，而不逐行理解。[^vibe]

这个现象确实降低了第一版软件的成本，但不能直接推出“一句话就能生成可靠产品”。Vercel 的课堂数据强调，编程 Agent 推动了部署次数增长；只有代码部署到真实用户面前，团队才能看到性能、错误、使用和商业反馈。

<!-- mse435:block
id: l08-code-to-product
type: user-insight
origin: user
-->

> **生成软件的成本不等于投入生产的成本。**
>
> 第一版代码、界面和演示可以极快生成；状态迁移、系统集成、权限、验证、部署、维护和现实执行仍然存在。写出代码只是生产链的一段。

## 从网页云到 Agent 云

传统网页服务通常在毫秒内处理请求并返回页面或 API 结果；Agent 任务可能持续几秒、几分钟甚至数小时，并反复调用模型、工具与执行环境。

<!-- mse435:block
id: l08-traditional-agent-cloud
type: figure
origin: course
asset: ../assets/l08/traditional-agent-cloud.png
source: https://www.youtube.com/watch?v=HA7lZd7zk3M
provenance: secondary-reconstruction-from-official-video
alt: 传统云与 Agent Cloud 的运行方式比较
-->

![传统云与 Agent Cloud 的运行方式比较](../assets/l08/traditional-agent-cloud.png)

*图 1：课堂画面的二次恢复。Agent Cloud 的差异不只是请求更长，而是需要持续状态、工具调用、执行与失败处理。*

Agent workload 带来新的基础设施要求：

- 长时间运行和恢复；
- 持续保存中间状态；
- 访问文件、网络、数据库和外部工具；
- 安全地运行不可信代码；
- 控制并发、速率与预算；
- 当任务失败或偏离时接管。

Guillermo 将 Vercel 的机会概括为三类：给编程 Agent 提供基础设施、帮助开发者构建 Agent，以及让 Agent 自动操作基础设施。

<!-- mse435:block
id: l08-agentic-infrastructure
type: figure
origin: course
asset: ../assets/l08/agentic-infrastructure.png
source: https://www.youtube.com/watch?v=HA7lZd7zk3M
provenance: secondary-reconstruction-from-official-video
alt: Agentic Infrastructure 的三角结构
-->

![Agentic Infrastructure 的三角结构](../assets/l08/agentic-infrastructure.png)

*图 2：这是 Vercel 对自身战略的公司框架，不等于 Agent 基础设施最终只有一个平台层。*

## Gateway、Sandbox 和真实执行权限

AI Gateway 负责模型路由、故障切换、缓存和观察；Sandbox 允许 Agent 安装依赖、运行代码和测试结果。两者解决的是模型输出怎样进入可控运行环境。

但 Agent 一旦获得文件、网络、凭证和工具，问题就不再只是“模型会不会做”。生产系统还必须决定：

- 这个 Agent 是谁；
- 可以读取和修改什么；
- 一次最多花多少钱、运行多久；
- 哪些高影响动作必须审批；
- 失败后怎样撤销；
- 谁能审计并承担责任。

现实企业平台已经开始使用独立 Agent 身份、最小权限、时间限制、审批、审计和回滚。权限不是所有任务的唯一瓶颈，却是一项独立的生产条件。[^agent-identity]

<!-- mse435:block
id: l08-permission
type: user-insight
origin: user+external
-->

> **模型会做，不等于组织允许它做。**
>
> 企业必须把读取、操作、预算、对外承诺和例外处理权编码进系统，Agent 才能真正执行。能力与授权属于不同层。

## 软件各层的成本正在以不同速度下降

课堂用两个案例对照软件边界：一次销售沟通的定制演示可以在需求变化后直接丢弃；Salesforce 的展示层可以重做，但数据库、流程和系统记录继续保留。

<!-- mse435:block
id: l08-software-layers
type: figure-spec
status: design-required
origin: editor
-->

| 软件层 | 当前生成速度 | 仍然困难的部分 |
|---|---:|---|
| 展示、表单、短期演示 | 很快 | 用户研究、可靠交互、品牌一致性 |
| 常规后端、数据表、工作流 | 快速进入生成范围 | 正确业务规则、异常处理 |
| 历史数据与跨系统集成 | 可大量辅助 | 既有状态、迁移和责任边界 |
| 身份、权限、安全、审计 | 可生成配置 | 授权、风险、合规和问责 |
| 长期运行与系统记录 | 部分自动化 | 真实性、可恢复性、持续维护 |

这一区分比“SaaS 会不会消失”更有解释力。不同软件类别会出现不同结果：一次性内部工具可能接近按需生成；交易、财务、医疗或大型企业系统则继续依赖可信数据和治理。

## Software 2.0 与今天的编程 Agent 有什么不同

Karpathy 2017 年的《Software 2.0》讨论一部分软件如何从人工编写规则，转向由数据训练得到的神经网络参数。[^software20]

<!-- mse435:block
id: l08-software-2-0
type: figure
origin: assigned-reading
asset: ../assets/l08/software-2-0.png
source: https://karpathy.medium.com/software-2-0-a64152b37c35
provenance: publisher-original-via-author-rss
alt: Software 2.0 文章中的模型训练示意图
-->

![Software 2.0 文章中的模型训练示意图](../assets/l08/software-2-0.png)

今天的 Agent 又增加一层：模型不仅成为程序的一部分，还会直接生成和修改 Software 1.0 代码、调用工具并操作基础设施。两者共同降低软件生产成本，但生产可靠性仍需要外部系统。

## Agent 为什么会选择某些软件模块

Guillermo 用 Vercel、Next.js、Tailwind 与 shadcn 说明，Agent 可能更偏好自己“熟悉”和容易使用的技术。这个现象可以拆成四条可观察路径：

1. **训练先验**：模型训练数据中出现得多；
2. **实时召回**：搜索和文档容易找到；
3. **理解成本**：接口、局部代码和示例容易读懂；
4. **运行验证**：生成以后容易测试并判断质量。

<!-- mse435:block
id: l08-module-selection
type: figure-spec
status: design-required
origin: editor
-->

`训练中熟悉 → 搜索可见 → 接口可理解 → 结果可验证 → 更高复用概率`

不应把所有机制都叫“AI SEO”。真正的竞争发生在文档、接口设计、可组合性、运行质量和既有生态共同形成的选择概率。

## Vercel 为什么向相邻层扩张

AI Gateway 可以复用 Vercel 已有网络、流量管理和计算能力；Sandbox 可以复用部署环境里的虚拟化与运行时经验。表面上公司同时进入模型路由、Agent 执行和自动化基础设施，实际新增资本和能力并不相同。

| 新能力 | 主要复用 | 真正新增 |
|---|---|---|
| AI Gateway | 网络、路由、观察、客户入口 | 多模型策略和提供商故障处理 |
| Sandbox | 构建/部署环境、虚拟化 | 长任务隔离、安全策略、Agent 工具 |
| Self-driving cloud | 运维数据、部署动作 | 授权、自动决策、异常责任 |

这可以解释 Vercel 为什么扩张，却不能单独证明它拥有不可替代的平台位置。公司长期优势还取决于客户入口、状态、数据、分发和替代性。

## 有用的智能要经过很厚的产品层

模型输出需要部署、域名、安全、治理、状态和真实工作流，才能成为用户愿意付费的产品。这里的“产品层”不是简单包装，而是把通用能力变成可重复结果。

L4 将软件理解为预先封装的任务路径；L8 又显示，AI 可以快速生成更多路径，但现实系统仍需要记录状态、限制权限、处理例外并维护服务。软件价值从固定代码向任务组织与可信运行迁移。

## Agent 正在打破按人类速度设定的系统参数

部署频率、并发、速率限制、审批吞吐量和预算上限，过去大多按人类团队速度设计。Agent 可以同时运行大量任务，使旧参数失效。

同一个任务的模型调用、工具使用和失败重试差异很大，因此基础设施需要：

- 总预算池与单任务上限；
- 并发与速率控制；
- 异常成本提醒；
- 高影响动作审批；
- 重试、停止和人工接管。

这与 L5 的成本尾部相连：Agent Cloud 不只要提高吞吐，也要防止失控的资源消耗和操作范围。

## 中美企业基础不同，会怎样影响 Agent 采用

课程后的专项研究提出一个重要边界：AI 可以降低“软异质性”——界面、表单、定制脚本和部分流程的开发成本；它不会自动消除“硬基础”——系统记录、数据质量、身份权限、交易状态和跨系统集成。

当企业软件标准化程度较低、数据分散时，Agent 可能更容易先从轻量工具、人工协同和局部流程切入；但要进入高价值自动化，仍需要补齐数据与权限基础。强本地模型和开放权重可以降低对统一闭源云栈的依赖，却不替代企业内部工程。

## 精选课堂问答

<!-- mse435:block
id: l08-qa-saas
type: qa
origin: course
time: 00:24:07-00:28:29
-->

### SaaS 会被按需生成的软件取代吗？

展示、短期演示和部分工作流会更容易生成；系统记录、历史数据、权限和长期运行仍可能保留。不同软件层不会同步变化。

<!-- mse435:block
id: l08-qa-disposable
type: qa
origin: course
time: 00:28:29-00:32:09
-->

### 什么软件可以生成后直接丢弃？

一次性演示和短期内部工具更适合；承担持续业务状态、交易和责任的系统需要长期维护。

<!-- mse435:block
id: l08-qa-selection
type: qa
origin: course
time: 00:32:09-00:36:41
-->

### Agent 为什么更容易使用某些框架和组件？

训练先验、可检索文档、低理解成本和容易验证的结果共同影响选择，而不只是品牌曝光。

<!-- mse435:block
id: l08-qa-value-layer
type: qa
origin: course
time: 00:36:41-00:43:57
-->

### 模型之上的价值在哪里？

部署、网络、隔离执行、安全、状态和真实工作流把模型能力转成产品；公司优势仍取决于这些能力能否复用并形成客户控制。

<!-- mse435:block
id: l08-qa-human-parameters
type: qa
origin: course
time: 00:43:57-00:47:00
-->

### 为什么原有速率限制和计费参数会失效？

它们按人类交互频率设计；Agent 可以长时间、多并发运行，需要新的预算、审批和异常控制。

## 课前材料怎样进入这节课

Karpathy 的 vibe coding 帖子只用于定义自然语言驱动软件生成的现象；《Software 2.0》提供从手写规则到训练模型的历史背景；Stripe 与 Guillermo 的访谈补充开发者体验、开源分发和平台战略。三份材料共同解释软件生产变化，但都不替代生产可靠性的现实检验。[^vibe][^software20][^stripe]

## 小结

AI 正在把软件生成的低成本从界面扩展到数据模型、后端和工作流，但真实状态、系统集成、权限、安全和长期运行仍然决定产品是否成立。Agent Cloud 需要更长运行、隔离环境、预算控制和故障恢复，它不是传统网页云的简单加速版。

软件行业更可能按层次重新组合，而不是整体消失或原样保留。第一次代码生成越便宜，企业越需要区分哪些能力可以随时重做，哪些数据、责任和运行系统必须长期可信。

## 来源

[^lecture]: Stanford Online, *Guillermo Rauch (Vercel): Applications, Coding AI and the Future of Software*, official course date 2026-05-22, https://www.youtube.com/watch?v=HA7lZd7zk3M
[^vibe]: Andrej Karpathy, *vibe coding* post, 2025-02-02, https://x.com/karpathy/status/1886192184808149383
[^software20]: Andrej Karpathy, *Software 2.0*, 2017-11-11, https://karpathy.medium.com/software-2-0-a64152b37c35
[^stripe]: Stripe, *A conversation with Vercel's Guillermo Rauch*, 2025-12-10, https://www.youtube.com/watch?v=faaRYgijQ-w
[^agent-identity]: Microsoft, *Least privilege for AI agents* and *Microsoft Entra Agent ID*, https://learn.microsoft.com/en-us/security/zero-trust/sfi/least-privilege-for-ai-agents ; https://learn.microsoft.com/en-us/entra/fundamentals/what-is-entra
