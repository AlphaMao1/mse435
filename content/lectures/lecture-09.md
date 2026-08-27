---
schema: mse435/v1
type: lecture
id: lecture-09
course: mse435-spring-2026
lecture: 9
week: 9
date: 2026-05-29
slug: ai-in-life-sciences
title: 应用：生命科学中的 AI
title_en: Applications, AI in Life Sciences
speakers:
  - name: Eric Kauderer-Abrams
    organization: Anthropic
    role: guest
  - name: Josh Meier
    organization: Chai Discovery
    role: guest
  - name: Apoorv Agrawal
    role: moderator
language: zh-CN
status: canonical
summary: 以分子设计与通用科研 Agent 为两条路线，解释 AI 在药物研发中已经改变了什么、现实实验和临床为何仍然重要，以及工具公司与药物资产之间的价值边界。
topics:
  - ai-for-science
  - drug-discovery
  - wet-lab
  - agent-services
  - value-capture
reading_ids:
  - w09_m01
  - w09_m02
source_manifest: ../sources/manifest.json
updated: 2026-08-25
---

# 应用：生命科学中的 AI

> AI 是否正在把药物发现从大规模试错变成工程设计？这节课把专业分子模型和通用科研 Agent 放在同一条研发链上，讨论计算速度提高以后，靶点、实验、临床与资产所有权为什么反而更重要。

## 人物与公司：两种不同的 AI 科研路线

**Josh Meier / Chai Discovery**  
Josh 有蛋白质建模与 AI 研究背景，是 Chai Discovery 联合创始人之一。Chai 训练面向分子结构与药物设计的专业模型，希望把“给定目标与约束 → 直接生成候选分子”做成类似**分子计算机辅助设计（molecular CAD）**的系统。公司当前商业路线以向药企提供平台和定制模型为主，不自行承担全部临床开发。[^no-priors]

**Eric Kauderer-Abrams / Anthropic**  
Eric 代表的是另一种路线：用**前沿通用模型（frontier general model）**处理跨领域科研认知，再通过**产品层（product layer）**连接数据、专业软件、实验系统和监管流程。Anthropic 自建的**湿实验室（wet lab）**主要用于内部真实使用测试（dogfooding）和评估，让 Claude 暴露失败模式；这不意味着 Anthropic 已经转成一家药企。[^anthropic]

这两个背景决定了课堂后半部分的分歧：Josh 更相信可以横向复用的专业设计平台，Eric 更愿意追问“如果 AI 让小团队直接拥有药物项目变得容易，为什么只收工具费？”

## 先建立一条人话版的新药研发链

生命科学是前八课中最陌生的应用领域之一。理解课堂之前，先需要一张最小地图：

<!-- mse435:block
id: l09-drug-development-chain
type: figure-spec
status: design-required
origin: editor
-->

`理解疾病 → 选择靶点 → 选择药物类型 → 设计分子 → 实验优化 → 候选药 → 非临床开发 → 人体试验 → 监管审批与生产`

课堂给出的传统数量级是：从想法到获批药物往往需要 **10–15 年**。这个漫长周期并不由单一瓶颈造成，而是多段实验、开发、临床和监管过程串联的结果。[^lecture]

- **理解疾病**：弄清疾病由什么机制引起；
- **选择靶点**：决定干预哪一个蛋白或生物过程；
- **选择药物类型**：小分子、抗体、核酸药物等适合不同问题；
- **设计分子**：寻找能够以合适方式作用于靶点的分子；
- **实验优化**：验证结合、功能、稳定性、选择性、安全和可制造性；
- **候选药**：从大量实验结果中选出值得进入临床的少数项目；
- **非临床开发（preclinical）**：在进入人体前完成更多药理、安全、毒理、制造与开发准备；它远不只是“设计一个分子”；
- **人体试验**：证明安全、剂量和真实疗效；
- **审批与生产**：完成监管、规模化制造和商业化。

几个课堂高频词也值得提前区分：

- **抗体（antibody）**：能够高度特异识别目标的大型生物分子，是药物类型之一；
- **小分子药（small molecule）**：体积更小的化学分子，能进入一些抗体难以进入的位置，设计与人体行为也不同；
- **结合分子（binder）**：能抓住目标的分子，`能结合 ≠ 是药`；
- **候选药（development candidate）**：经过多轮优化、真正准备进入正式开发的分子；
- **湿实验（wet lab）**：拿真实蛋白、细胞、材料等做物理实验，与纯计算模拟相对；
- **效应大小（effect size）**：药物造成的真实改善幅度。效果越强，通常越容易从噪声中识别；
- **替代指标（surrogate endpoint）**：用较早指标预测长期疗效，只有在证据和监管认可充分时才能缩短试验；
- **研发外包机构（CRO）**：替药企执行实验、开发或临床工作的外部服务商。Agent 可调用线下服务的讨论，很大一部分就发生在这一层；
- **靶点拥挤（target crowding）**：大量公司围绕少数已经验证的靶点重复开发。它提醒我们，“为已知靶点设计分子”和“找到新的正确靶点”是两件事。

AI 加速其中一个环节，并不意味着整条链同步加速。课堂的核心价值，就在于它没有把“设计出一个能结合靶点的分子”误写成“已经做出一款药”。

## 两条路线：直接设计分子，或组织完整科研工作

Josh Meier 把 Chai 描述为生命科学里的计算机辅助设计系统。给定靶点结构和约束，模型直接生成此前不存在的抗体、纳米抗体或其他结合分子。它试图把传统上依赖大规模筛选和多轮人工优化的环节，改造成少量候选的计算设计。

Eric Kauderer-Abrams 代表另一条路线。Anthropic 并不只训练一个专业分子模型，而是希望 Claude 能够贯穿科研和药物开发：查论文、分析实验数据、调用结构模型、设计下一步实验、处理监管文件，并通过产品、工具和工作流连接专业系统。[^lecture][^anthropic]

<!-- mse435:block
id: l09-two-routes
type: figure-spec
status: design-required
origin: editor
-->

| 路线 | 输入 | AI 主要作用 | 输出 |
|---|---|---|---|
| Chai：专业分子设计 | 靶点结构、表位和分子约束 | 直接生成候选分子 | 少量待实验验证的分子 |
| Anthropic：通用科研 Agent | 科研问题、论文、数据、工具和流程 | 组织完整研究工作并调用专业模型 | 分析、实验方案和下一步行动 |

两条路线并不互斥。通用 Agent 可以在外层理解问题、调用工具并组织流程，专业模型在内层完成最需要领域结构的计算。长期边界仍会变化，但当前已经能看到这种互补关系。

课堂中特别容易误读的一点是 Anthropic 的湿实验室。Eric 明确把它放在**内部使用与评估沙盒**的位置：只有让 Claude 真正进入实验流程，才能知道模型在哪些步骤会失败、工具接口缺什么、权限和记录怎样设计。它首先是产品研发基础设施，不是 Anthropic 自建药物管线的声明。

## 从“看见结构”到“创造分子”

蛋白质由氨基酸序列组成，最终折叠成三维结构。结构预测模型主要回答：给定序列，它可能形成什么形状；分子设计则反过来问：为了作用于某个目标，应该创造怎样的新序列和结构。

No Priors 对 Josh 的访谈把这一区别概括成从 prediction 走向 design。[^no-priors] 预测使研究者更容易“看见”生物分子，生成模型则希望直接提出可以制造和实验的候选物。

这一步之所以重要，是因为传统抗体发现常依赖巨大的候选库，再通过实验筛出少量命中。若模型能把候选压缩到几十个，实验的角色会从海量搜索转向验证高质量设计。

## Chai-2 的结果究竟证明了什么

Chai-2 的预印本对 52 个不同靶点进行抗体或纳米抗体设计，每个靶点和分子格式最多选择 20 个候选进入实验。结果中，26 个靶点至少获得一个实验结合分子；所有设计合计的候选级结合命中率为 15.5%，其中 VHH 为 20.0%，scFv 为 13.7%。从计算设计到湿实验验证的流程在两周以内完成。[^chai2]

<!-- mse435:block
id: l09-chai2-evidence
type: figure-spec
status: design-required
origin: external
source: https://www.biorxiv.org/content/10.1101/2025.07.05.663018v1
-->

| Chai-2 抗体实验 | 结果 |
|---|---:|
| 目标数量 | 52 |
| 每目标/格式测试候选 | 不超过 20 |
| 至少获得一个结合分子的目标 | 26 / 52 |
| 所有抗体设计的平均结合命中率 | 15.5% |
| VHH（纳米抗体格式）命中率 | 20.0% |
| scFv（单链抗体片段格式）命中率 | 13.7% |
| 设计到湿实验结果 | 少于两周 |

这里有两个容易混淆的分母：

- `26 / 52` 是**靶点级成功率**：一半靶点至少有一个结合分子；
- `15.5%` 是**候选级实验结合命中率**：所有测试设计中有多少表现出结合。

15.5% 不是候选药成功率，更不是临床成药率。实验使用的是结合检测，证明分子能够和目标发生预期结合；它还没有回答分子是否在细胞和人体中产生正确功能，是否安全、稳定、可制造，也没有回答这个靶点本身是否值得做药。

这组结果真正支持的是一个更窄、也更有价值的判断：

> **蛋白质结合分子的发现开始从大规模盲筛，转向少量计算设计加真实实验验证。**

它把搜索空间压缩了，却没有消除药物研发的其他环节。

## 能结合目标，距离真正药物还有多远

一个结合分子成为药物，至少要继续通过三道关：

1. **靶点是否正确**：干预这个蛋白，是否真的能改善疾病；
2. **分子是否合格**：是否具有正确功能、选择性、稳定性、安全性和制造条件；
3. **人体中是否有效**：真实患者是否获益，长期风险是否可接受。

AI 可以非常高效地为错误靶点设计分子。课堂因此把“新靶点发现”单独列为未解决问题。行业研究显示，药物研发仍高度集中在少数已知靶点；2024 年进入全球研发管线的新生物靶点约 30 个。这个数字描述进入管线的产业活动，不是说人类一年只能发现 30 个靶点。[^targets]

靶点选择、疾病机制和真实生物反馈，仍然限制着模型设计能够创造的最终价值。

## 更好的药，能不能让临床也更快

Josh 提出一个重要机制：如果药物真实效果更大，临床试验更容易从噪声中识别差异，可能需要更少患者或更短观察时间。Eric 又补充了两条路径：更早的可靠替代指标，以及临床运营、数据处理和监管材料的自动化。

这些机制说明，上游分子质量提高可能向后传导，而不是只节省发现阶段的时间。

但临床仍有不能纯靠计算压缩的部分：

- 人体安全需要真实观察；
- 患者招募受疾病发生率和入组条件限制；
- 慢性病和长期副作用需要时间；
- 监管需要可追溯证据；
- 生产和质量体系必须稳定。

Eric 关于“完整研发周期可能压缩到五年以内”的说法，适合作为讲者预测，而不是当前行业事实。

<!-- mse435:block
id: l09-under-five-years
type: speaker-prediction
origin: course
speaker: Eric Kauderer-Abrams
time: 00:20:00-00:25:15
-->

> **讲者预测**
>
> 如果模型能力、实验设计、早期指标和临床运营同时进步，Eric 认为一部分药物项目未来可能在五年以内完成完整研发。课堂同时承认，安全、患者和生物过程仍有自己的时间尺度。

## 设计能力提高以后，哪些科学问题仍然没有解决

课堂没有把 Chai-2 的进展外推到“药物设计已经解决”。Josh 和 Eric 都列出了几类明显的下一层难题：

1. **抗体之外的药物类型（modality）**：小分子、核酸和其他药物形式具有完全不同的化学与生物约束，当前工程化程度不一致；
2. **新靶点发现**：为已知正确靶点设计更好分子，与发现新的、真正因果有效的疾病靶点是两个问题；
3. **多约束设计**：真实药物必须同时满足效力、选择性、稳定性、安全、制造等大量条件，未来更像设计复杂“分子机器”，而不是只优化一个结合分数。

这一节非常重要，因为它决定了 AI 价值链下一步会往哪里迁移：当 binder 设计越来越便宜，正确靶点、高质量实验和多目标优化的相对价值会上升。

## AI 越强，现实实验可能越多

直觉上，计算设计变好以后，实验似乎应该减少。Josh 提出的反面更有意思：当每个实验候选的预期价值提高，研究团队可能会提交更多值得测试的设计，实验总量反而上升。

这和芯片课程中的需求反弹很相似。单次实验更高效，不等于实验支出下降；它可能扩大值得探索的项目集合。

同时，现实反馈速度会变成越来越显眼的约束：

- 代码测试可以在秒或分钟内返回；
- 蛋白表达、结合检测和细胞实验常需要天或周；
- 动物实验和临床结果需要月或年。

模型提出假设越来越快，并不会让现实世界学习速度同比例提高。AI 会把瓶颈从“想不到候选”推向“怎样快速、可靠地获得真实结果”。

## 把现实服务做成 Agent 可以调用的接口

课堂中，Eric 设想 Agent 通过网页、邮件或接口向外部实验室下单，再读取结果继续下一轮研究。这不只是一种生命科学工具，也是一种更一般的服务形态。

<!-- mse435:block
id: l09-agent-callable-services
type: user-insight
origin: user+external
-->

> **Alpha Mao 观点｜现实服务开始成为 Agent 可以购买的能力**
>
> 过去依赖电话、邮件、报价和人工协调的服务，可以被重做成一条标准交易接口：发现服务、提交数字输入、获得价格、创建订单、追踪状态、读取结构化结果，再根据结果发起下一轮任务。

2026 年，Adaptyv Bio 发布了面向人和 AI Agent 的湿实验 API；Emerald Cloud Lab 更早已经把大量实验仪器放到统一软件系统中。按需制造、配送和其他标准化服务也具备相似基础。[^adaptyv][^ecl]

但“有 API”不等于已经适合 Agent。真正可调用的现实服务至少需要：

- 输入能够数字化和参数化；
- 服务范围、价格和交期相对清楚；
- 执行状态能够追踪；
- 结果可以验证并结构化返回；
- 异常能够升级给人；
- 预算、身份、授权和责任边界明确。

因此，现实服务接口不只是一个 `do_task()`。它同时是交易接口、结果验证接口和授权接口。

这种机制可能扩展到检测、加工、物流和维修，但成熟速度会很不均匀。输入越模糊、现场判断越多、错误越不可逆，越难直接交给 Agent。

### `Pipeline in a person`：最小有效研发组织会不会缩小

Eric 进一步提出了一个比“实验室 API”更强的公司边界变化：如果一个人或极小团队可以用通用 Agent 做文献、分析和项目管理，用 Chai 一类专业模型做分子设计，再通过外部 CRO / wet-lab 服务完成真实实验，那么过去必须在大型 biotech 内部配置的一部分能力可以被外部调用。

这并不意味着一个人可以独立完成临床药物研发。它更准确地指出：**早期药物项目的最小有效组织规模可能下降**。内部团队可以更小，但会更依赖标准接口、外部服务、预算授权和真实结果验证。

这也是为什么“AI 工具公司是否应该自己拥有药物资产”突然变成一个现实商业问题：如果组织成本下降得足够多，纵向进入资产的门槛也会下降。

## 通用科研 Agent 怎样连接专业流程

Anthropic 的课前材料展示了 Claude 对单细胞 RNA 测序数据执行质量控制的流程：模型读取数据、运行专门分析步骤、生成图表并解释结果。它不是让通用模型凭语言直觉替代生物信息学，而是把领域工具、脚本、连接器和可复用技能接到 Agent 上。[^anthropic]

<!-- mse435:block
id: l09-claude-scrna-qc
type: figure
origin: assigned-reading
asset: ../assets/l09/claude-scrna-qc.png
source: https://www.anthropic.com/news/claude-for-life-sciences
provenance: publisher-original
alt: Claude 执行单细胞 RNA 测序质量控制的分析流程
-->

![Claude 执行单细胞 RNA 测序质量控制的分析流程](../assets/l09/claude-scrna-qc.png)

*图 1：Anthropic 指定材料中的示例。它说明通用 Agent 如何调用专业分析流程，不证明所有生命科学任务都已达到人类专家水平。*

这也帮助理解 Chai 与 Anthropic 的关系：专业模型可以持续变强，通用 Agent 则负责理解问题、连接系统、保存上下文和决定何时调用哪个模型。真正的产品往往由多种能力组合，而不是单一模型包办。

## 横向工具，还是自己拥有药物资产

课堂后半部分出现了一个明确分歧。

Josh 为 Chai 的横向平台模式辩护：同一设计能力可以服务许多药物项目，把模型价值扩散到整个行业，同时避免为每一款药承担十年以上的临床风险。

Eric 则提出相反的公司边界：如果 AI 和外部实验服务显著降低了做药所需的团队规模和资本，只收工具费可能把最大上行留给药企；小型 AI 公司也可能直接拥有药物项目。

Chai 自己当前更接近横向平台：公开合作已经覆盖 Lilly、Pfizer、Novartis、argenx 等药企，Pfizer 还获得了平台、模型早期访问和基于自身数据/流程的定制能力。这说明“卖工具”并不是简单卖一个 SaaS seat，而可能深入到客户的模型、数据和具体药物项目。[^chai-business]

外部案例显示，现实并不是二选一。公司可以组合：

1. 标准软件许可；
2. 基于客户数据的定制部署；
3. 单个项目合作与研发费；
4. 里程碑和销售分成；
5. 自有药物管线。

Schrödinger、Isomorphic Labs 等公司都采用不同程度的混合模式。越接近最终药物资产，上行越大，资本、时间和失败风险也越高；越偏横向平台，能力复用和现金流更稳定，但能否从最终药物成功中获得足够价值取决于合同、知识产权和客户关系。[^schrodinger][^isomorphic]

<!-- mse435:block
id: l09-tool-vs-asset
type: user-insight
origin: user+external
-->

> **科学价值创造不等于公司价值捕获。**
>
> 一个模型对药物成功贡献很大，不代表工具公司天然拥有药物资产的上行；反过来，直接做药可以获得更大收益，也意味着公司必须承担靶点、实验、临床、监管和融资风险。最优边界取决于能力能否跨项目复用，以及下游风险是否值得内部化。

课堂没有替两种路线选出唯一赢家，这种不确定性应当保留。

## 一个值得保留的反例：生物系统是多层深栈，一次设计会不会过度乐观

课堂最后的现场问答对 Chai 的长期愿景提出了一个很重要的挑战：生物系统是极深的多层系统，分子层面的好结果未必能一路传导到**细胞 → 组织 → 生物体 → 患者 → 临床结果**。即使模型规模扩张持续提高能力，所谓“一次设计 / 零样本设计（zero-shot）就接近最终药物”是否过度乐观？

Josh 的回答仍然主要依赖规模扩张（scaling）的经验：过去结构预测和设计任务已经多次出现随数据、模型和计算增长而跨阈值的能力，他认为更复杂的任务也可能继续发生类似变化。但他并没有给出能够关闭这个问题的证据。

这类问答不应该被删掉，因为它保留了课堂里最重要的反证：**上游 benchmark 和实验 hit rate 的提高，能否跨越整个 biology stack，仍然是开放问题。**

## 精选课堂问答

<!-- mse435:block
id: l09-qa-two-routes
type: qa
origin: course
time: 00:02:59-00:10:09
-->

### Chai 与 Anthropic 分别在做什么？

Chai 把靶点和约束直接转成候选分子；Anthropic 希望用通用模型、产品和工具贯穿科研、药物开发、临床和监管。一个更接近专业 CAD，一个更接近科研操作系统。

<!-- mse435:block
id: l09-qa-drug-chain
type: qa
origin: course
time: 00:10:09-00:17:02
-->

### 为什么设计出 binder 仍然离药物很远？

因为结合只是分子的一项性质。靶点、功能、稳定性、安全、制造和人体疗效都必须分别验证。AI 可以缩小搜索空间，不能跳过这些问题。

<!-- mse435:block
id: l09-qa-clinical
type: qa
origin: course
time: 00:17:03-00:25:15
-->

### 分子设计变好，会不会让临床试验也更短？

可能。更大的真实疗效、更早的可靠指标和更高效的临床运营，都能降低验证难度。但安全和疾病自然过程仍然需要时间。

<!-- mse435:block
id: l09-qa-experiments
type: qa
origin: course
time: 00:35:09-00:39:54
-->

### AI 进步以后，实验室的工作会减少吗？

未必。更高质量的设计提高每次实验的预期价值，也可能让团队愿意测试更多候选。实验的角色从盲目筛选转向高价值验证，数量和重要性都可能上升。

<!-- mse435:block
id: l09-qa-business-boundary
type: qa
origin: course
time: 00:25:31-00:30:23
-->

### AI 公司应该卖工具，还是自己做药？

Josh 强调横向复用和分散临床风险，Eric 强调拥有最终资产的上行。现实公司通常在软件、合作和自有管线之间组合，没有一个对所有团队都成立的答案。

## 课前材料怎样进入这节课

Anthropic 的《Claude for Life Sciences》建立了通用科研 Agent 的产品路线：模型能力、连接器、技能和领域工作流共同构成科研工具。No Priors 对 Chai 的访谈则解释了为什么分子设计从结构预测走向生成，以及 Chai 为什么选择服务整个药物生态而不是只做自有管线。[^anthropic][^no-priors]

两份材料分别代表通用平台和专业模型，课堂把它们放到同一研发链上比较。

## 小结

生命科学显示了 AI 应用中最重要的一条边界：生成候选变快，不等于现实学习同步变快。

Chai-2 已经证明，少量计算设计可以在真实实验中产生显著比例的结合命中；通用科研 Agent 也开始把论文、数据、专业模型和工作流连接起来。随之而来的新瓶颈是靶点选择、实验周转、临床验证和资产所有权。

因此，AI 没有把整条药物链变成软件。它改变了各环节的相对难度：搜索和设计更便宜以后，真实反馈和最终资产会变得更重要。谁创造科学价值、谁控制工作流、谁承担下游风险，以及谁拥有药物本身，仍然是四个不同的问题。

## 来源

[^lecture]: Stanford Online, *Eric Kauderer-Abrams (Anthropic) & Josh Meier (Chai Discovery): Applications, AI in Life Sciences*, 2026-05-29, https://www.youtube.com/watch?v=nWKiJHKIZfo
[^anthropic]: Anthropic, *Claude for Life Sciences*, 2025-10-20, https://www.anthropic.com/news/claude-for-life-sciences
[^no-priors]: No Priors, *Chai Discovery: Building AI Models to Design Drugs*, Episode 121, https://www.youtube.com/watch?v=rFFi2Guv2nU
[^chai2]: Chai Discovery Team et al., *Zero-shot antibody design in a 24-well plate*, bioRxiv, https://www.biorxiv.org/content/10.1101/2025.07.05.663018v1
[^targets]: L.E.K. Consulting analysis summarized in Mabion, *Gaps in Biopharma Drug Development Strategy*, https://www.mabion.eu/science-hub/science-news/biopharma-drug-development-clinical-diversification/
[^adaptyv]: Adaptyv Bio, *Introducing the Adaptyv Wet-Lab API*, https://www.adaptyvbio.com/blog/adaptyv-api
[^ecl]: Emerald Cloud Lab, https://www.emeraldcloudlab.com/
[^schrodinger]: Schrödinger, *Fourth Quarter and Full-Year 2025 Financial Results*, https://ir.schrodinger.com/press-releases/news-details/2026/Schrdinger-Reports-Fourth-Quarter-and-Full-Year-2025-Financial-Results/default.aspx
[^isomorphic]: Isomorphic Labs, *Two Pharmaceutical Collaborations*, https://www.isomorphiclabs.com/articles/isomorphic-labs-kicks-off-2024-with-two-pharmaceutical-collaborations
[^chai-business]: Chai Discovery 2026 年公开的企业合作与 Pfizer license 资料，见 https://www.chaidiscovery.com/ 及 https://www.businesswire.com/news/home/20260602498831/en/Chai-Discovery-Announces-License-Agreement-with-Pfizer-to-Accelerate-Drug-Discovery-with-AI
