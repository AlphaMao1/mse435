---
schema: mse435/v1
type: lecture
id: lecture-01
course: mse435-spring-2026
lecture: 1
week: 1
date: 2026-04-03
slug: economics-of-generative-ai
title: 生成式 AI 经济学导论
title_en: Intro to the Economics of Generative AI
speakers:
  - name: Apoorv Agrawal
    role: instructor
language: zh-CN
status: canonical
summary: 从“AI 的钱现在流向哪里”出发，解释基础设施先行、持续推理成本与跨层公司边界如何共同塑造生成式 AI 的收入和利润分布。
topics:
  - value-stack
  - inference-economics
  - vertical-integration
  - consumer-ai
reading_ids:
  - w01_m01
  - w01_m02
  - w01_m03
  - w01_m04
  - w01_m05
source_manifest: ../sources/manifest.json
updated: 2026-08-25
---

# 生成式 AI 经济学导论

> 生成式 AI 的应用增长很快，为什么目前最多的收入和利润仍然集中在芯片与基础设施？这节课从一张“倒三角”收入图出发，讨论产业所处的周期、AI 每次使用的持续成本，以及价值创造和公司获利为什么不能画上等号。

## 讲者与课程视角

**Apoorv Agrawal** 是本课程教师之一，也是 Altimeter 的投资人，此前长期在 Palantir 负责工程团队。这个背景很重要：L1 的出发点是投资与产业结构——资本正在投向哪里、哪些利润池可能只是周期性稀缺、哪些可能形成长期价值。[^lecture]

因此，课堂里的核心收入图不是官方统计，而是 Apoorv 自己持续更新的投资研究估算。它的价值主要在于给出数量级和结构，让我们可以讨论机制；读图时要把“作者估算”与上市公司审计口径分开，但不能因此把具体数字删掉。

## 本课在回答什么

云计算成熟以后，收入更多集中在应用软件；生成式 AI 在 2024 年和 2026 年呈现的却是相反形状：半导体和基础设施收入池更大，应用层虽然增长最快，体量仍然较小。

Apoorv 把这张图称为整门课的“结论先行”。但课堂真正要做的，不是接受图形，而是解释它为什么会形成：

1. 这只是产业早期的资本开支周期，还是 AI 本身具有不同于传统软件的成本结构？
2. 同一家公司同时做芯片、云、模型和应用时，产业层级还有多大解释力？
3. 即使价值最终更多发生在应用和具体任务中，利润会由谁获得？

这三个问题贯穿了后面的芯片、数据中心、模型、推理平台与应用课程。

## 一张“倒三角”收入图

课前材料比较了成熟云计算和生成式 AI 的收入分布。Apoorv 给出的 GenAI 估算大致是：

| 收入池 | 2024 | 2026 | 约增长倍数 | 两年绝对增量 |
|---|---:|---:|---:|---:|
| Apps | $5B | $60B | 12× | +$55B |
| Infra | $10B | $75B | 7.5× | +$65B |
| Semis | $75B | $300B | 4× | +$225B |

所以应用不是“没有增长”，恰恰是增速最快；问题在于半导体从极大的基数继续增长，绝对新增收入仍远高于应用。按上表粗算，三层新增收入合计约 $345B，其中 Semi 约占 65%。课堂口头曾用“约四分之三”作数量级描述，正式笔记应以图中数字计算为准。[^econ-2024][^econ-2026]

这组数字也解释了为什么只看增速会误判产业位置：一个很小的应用层可以增长十倍，却仍然小于从大基数增长四倍的芯片层。

两篇经济学 Reading 放在一起看，还有一个值得保留的时间修正。2024 年版本更乐观地预计应用层会在本十年内逐步翻到上方；到 2026 年，Apoorv 并没有放弃“价值最终更多走向应用”的方向判断，但把时间尺度明显拉长，更接近云计算经历的十年以上成熟周期。变化的不是方向，而是**翻转速度比最初预期慢**。[^econ-2024][^econ-2026]

<!-- mse435:block
id: l01-value-stack-2024
type: figure
origin: assigned-reading
asset: ../assets/l01/value-stack-2024.png
source: https://apoorv03.com/p/the-economics-of-generative-ai
provenance: publisher-original-rendered-capture
alt: 2024 年云计算与生成式 AI 收入分布比较
-->

![2024 年云计算与生成式 AI 收入分布比较](../assets/l01/value-stack-2024.png)

*图 1：Apoorv Agrawal / Altimeter 对 2024 年收入池的估算。它用于显示数量级和结构，不是官方行业统计。*

<!-- mse435:block
id: l01-value-stack-2026
type: figure
origin: assigned-reading
asset: ../assets/l01/value-stack-2026.png
source: https://apoorv03.com/p/the-economics-of-generative-ai-two
provenance: publisher-original-rendered-capture
alt: 2026 年云计算与生成式 AI 收入分布比较
-->

![2026 年云计算与生成式 AI 收入分布比较](../assets/l01/value-stack-2026.png)

*图 2：同一套估算在两年后的更新。应用增速最快，但半导体仍然贡献了最大的绝对增量。*

这张图至少同时包含三种力量。

第一，产业确实还早。模型和应用要增长，底层容量必须先建出来。第二，NVIDIA 在先进 AI 计算中拥有极强的定价与平台能力。第三，AI 的新增使用并不像传统软件分发那样接近零成本：每一次调用仍然要运行模型、读取权重、处理上下文并生成结果。

因此，倒三角既不是单纯的“泡沫图”，也不能直接当作产业终局。

## 基础设施收入为什么会先于应用出现

课堂里一个很关键的问题是：底部的大量收入，是否其实是在购买未来应用所需要的容量？

Apoorv 的回答是肯定的。芯片、数据中心和电力需要提前建设，而且通常服务多年；应用收入则随着产品形成、用户采用和商业模式成熟逐步出现。两者在时间上天然错位。他用铁路和早期云计算作类比：基础设施先铺开，随后的经济活动才有空间增长。

<!-- mse435:block
id: l01-capex-timing
type: course-claim
origin: course
time: 00:13:34-00:14:54
-->

这意味着当前半导体和基础设施收入中，有一部分不是服务今天的应用，而是在为未来几年的需求预建供给。即使最终应用成为更大的价值池，早期资本开支仍会先反映在底层公司的收入中。

但“先建后用”不能解释全部结构。传统云计算也经历过大规模建设，最后仍形成了软件收入更大的金字塔。AI 还多了一项更持久的差异：使用本身要持续消耗计算。

## 这张图本身还有测量偏差

应用层最难统计的部分，是大量 AI 能力已经被打包进原有软件收入。Salesforce Einstein、Microsoft Copilot、Adobe、ServiceNow、Palantir AIP 等产品，很多时候并不会在财报中单独披露“AI 增量收入”。因此，公开市场统计可能**低估既有软件公司内部已经发生的 AI 价值**。

反过来，图里又把 OpenAI、Anthropic 的模型/API 与最终用户产品一起放进 Apps，这会**高估真正第三方 end-app 的收入池**。

所以同一张图可能同时存在两个方向的误差：

- incumbent software 的 AI 收入被藏在旧产品里；
- foundation model / API 收入又被算进“应用”。

这也是后面我们为什么要把模型层单独拆出来分析。

## AI 的新增用户不是免费的

传统软件一旦开发完成，新增一个用户通常只增加很少的分发和服务器成本，因此成熟 SaaS 可以获得很高的毛利率。生成式 AI 每多服务一个用户、每多完成一次任务，都需要实际运行模型。模型更大、上下文更长、推理过程更复杂、Agent 调用次数更多时，计算消耗还会增加。

<!-- mse435:block
id: l01-recurring-compute-cost
type: course-claim
origin: course
time: 00:08:23-00:12:30
-->

Apoorv 在课堂上把这一点概括为：传统软件“写一次、分发无数次”，AI 则必须为新增使用继续烧 GPU。单位 token 的成本会下降，但总成本由多个变量共同决定：

`用户数 × 每用户任务数 × 每任务 token 数 × 每 token 计算量 ÷ 系统效率`

其中任何一个需求变量快速上升，都可能抵消单位效率改善。后面的芯片和推理课程会继续拆解这条公式。

因此，应用收入增长并不自动带来传统 SaaS 式利润。一个产品可以拥有很大收入，却因为推理成本、免费用户占比或高强度使用而仍然亏损。

## 收入分布和利润分布不是一回事

Apoorv 进一步把收入图换成了毛利润图。按他的估算，AI 半导体不仅收入池最大，毛利润集中度还更高；应用层则因为推理成本和商业化仍未成熟，利润占比明显低于收入占比。[^econ-2026]

<!-- mse435:block
id: l01-gross-profit-share
type: figure
origin: assigned-reading
asset: ../assets/l01/gross-profit-share.png
source: https://apoorv03.com/p/the-economics-of-generative-ai-two
provenance: publisher-original-rendered-capture
alt: 云计算与生成式 AI 毛利润分布比较
-->

![云计算与生成式 AI 毛利润分布比较](../assets/l01/gross-profit-share.png)

*图 3：毛利润口径比收入口径更集中在半导体。应用公司的真实利润还会受到折旧、算力合同、免费用户和收入确认方式影响。*

这也是为什么产业讨论不能只问“哪一层收入最大”。更重要的是：这一层需要投入多少资本、承担什么风险，以及公司有没有能力长期保留毛利。

这里还有一个会改变利润分布的变量：**超大规模云厂商（hyperscaler）的自研芯片（custom silicon / ASIC）**。Google TPU 等自研加速器意味着总计算需求可以继续增长，但原本支付给商用 GPU 供应商的一部分收入与利润被云厂商内部化。于是“全行业需要更多算力”与“商用半导体收入一定同比例增长”并不是同一件事；L2 会继续讨论这种平台与专用芯片竞争。[^lecture]

## 产业层级和公司边界并不重合

收入图把产业分成半导体、基础设施、模型与应用，现实公司却经常横跨多个层级。

Google 同时拥有 TPU、Google Cloud、Gemini 模型和消费应用；Amazon 有芯片、云和模型服务；Microsoft 既销售云，也通过产品和分发进入应用；NVIDIA 则从 GPU 扩展到整机、网络、云服务和行业软件。

课堂讨论 Google 时，Apoorv 建议按业务单元拆分：TPU 归入芯片，GCP 归入基础设施，Gemini 归入模型或应用。这个方法有助于理解收入来源，却不能告诉我们公司最后在哪里获利。纵向一体化的公司可以把某一层的优势带到另一层，也可能用一个层级补贴另一个层级。

<!-- mse435:block
id: l01-value-vs-firm-migration
type: user-insight
origin: user
-->

> **Alpha Mao 观点｜价值迁移不等于公司迁移**
>
> 应用和具体任务创造的价值增加，不等于今天的独立应用公司会自动成为赢家。模型公司、云厂商和基础设施平台都可以向上扩张，通过分发、客户关系、支付入口或纵向一体化获取应用价值。产业层级回答“价值在哪里产生”，公司分析还要回答“谁控制了获取这部分价值的路径”。

这也是后面多节课反复出现的主题：一个环节很重要，不代表经营这一环节的独立公司天然拥有长期竞争优势。

## 模型公司为什么应单独看

早期价值图常把 OpenAI 和 Anthropic 全部放入“应用”。这会混合两类不同业务：

- 向开发者和企业销售模型/API；
- 向最终用户销售 ChatGPT、Claude 等产品。

二者的客户、推理成本、分发方式和竞争结构并不相同。模型公司又可以同时向上做应用、向下做推理优化，因此在分析上最好把模型/API 与第三方最终应用分开，即使未来它们未必形成永久独立的产业层。

<!-- mse435:block
id: l01-open-weights
type: user-insight
origin: user+external
-->

> **Alpha Mao 观点｜开放权重不会把价值单向推到某一层**
>
> 开放模型增加替代供给，压低已经成熟的模型能力价格，也让第三方更容易部署、继续训练和专门化；与此同时，它扩大了推理基础设施和下游应用的市场。对算力有限的模型公司，开放还可以让云厂商和企业承担一部分推理资本开支。价值因此会在前沿模型、托管推理、企业专门化和最终产品之间重新分配，而不是简单“从模型流向应用”。[^open-gap]

长期 open/closed 的比例仍然不清楚，但机制已经足够明确：模型本身越容易获得，工作流、真实反馈、分发和客户关系的相对重要性越高。

## 用户规模已经出现，商业化仍在形成

课堂最后转向消费 AI。三篇课前材料实际给了一条比“用户很多”更完整的证据链：`触达 → 使用习惯 → 商业化`。[^consumer-1][^consumer-2][^consumer-3]

| 阶段 | 2026 年 Reading 中的代表性信号 | 它回答什么 |
|---|---|---|
| 触达（Reach） | AI App 合计已超过 10 亿周活；ChatGPT 约 9 亿周活 | 是否已经进入大众市场 |
| 存量 + 新增（Stock + Flow） | Stock 指已有用户基盘，Flow 指新增下载；ChatGPT 同时拥有很大的存量和持续新增 | 增长是一次性爆发，还是在继续积累 |
| 使用习惯（Habit） | ChatGPT 的 WAU/MAU 约 82%，第 4 周留存约 66%，并出现少见的“微笑曲线”——部分流失用户后来重新回来 | 用户是否把产品变成持续习惯 |
| 使用时间（Time） | SensorTower 移动端口径下，ChatGPT 约占消费 AI 总使用时间的 68%，单用户约 16 分钟/天 | 产品是否拥有足够的注意力与使用深度 |
| 商业化（Monetization） | 课堂/Reading 当时约 **95% 用户仍是免费用户** | 使用能否转成收入与利润 |

这些数据主要来自 SensorTower 的移动端估算，不能代表全部网页和企业使用；但方向很清楚：消费 AI 已经从“触达”走到“习惯”，商业化仍明显落后于使用。

广告之所以被 Apoorv 认真讨论，也不只是因为免费产品常见广告模式。对话天然包含更强的**意图**，登录账户提高**归因**能力，大规模高频用户又形成较好的**受众质量**；另一方面，助手如果为了广告收入扭曲推荐，损害的恰好是最重要的资产——**信任**。

因此需要区分两件事：

- **需求是否存在**：大量用户愿意反复使用；
- **经济价值是否兑现**：产品能否稳定完成用户愿意持续付费的工作，并以可持续成本提供服务。

<!-- mse435:block
id: l01-billable-task
type: user-insight
origin: user
-->

> **应用价值不必等到“完整替代一个人”才成立。**
>
> 更实际的判断单位，是产品能否稳定完成一项可计价任务：节省足够多时间、提高成功率、带来收入，或直接承担原本需要购买的服务。用户很多但任务价值低，商业化仍然困难；用户较少但任务价值高，也可能形成可观业务。

因此，消费 AI 的用户增长证明应用需求已经形成，却没有单独回答谁能收费、按什么方式收费，以及收入能否转成利润。

## 精选课堂问答

<!-- mse435:block
id: l01-qa-incremental-user
type: qa
origin: course
time: 00:08:23-00:12:30
-->

### 新增一个 AI 用户，为什么不像新增一个传统软件用户那么便宜？

Apoorv 认为，传统软件可以在开发完成后以很低的边际成本分发；AI 每次使用都需要运行模型。产业仍处早期、NVIDIA 占据强势位置和推理的物理成本，三者共同解释了当前倒三角。

<!-- mse435:block
id: l01-qa-capex-timing
type: qa
origin: course
time: 00:13:34-00:14:54
-->

### 底层收入是否在为未来应用提前购买容量？

是。芯片和数据中心按多年周期建设，应用收入却按当前产品进展逐步形成。这个时间错位使早期产业收入更偏向资本开支层。

<!-- mse435:block
id: l01-qa-stable-equilibrium
type: qa
origin: course
time: 00:16:00-00:18:16
-->

### 这张倒三角最终一定会翻过来吗？

Apoorv 的判断是，它可能比云计算时代维持得更久，因为 AI 的底层系统更难建设，而且新增使用持续消耗计算。课程结束后的更完整答案是：应用侧价值会增长，但最终形状还取决于单位计算成本、任务复杂度、公司跨层扩张和利润归属。

<!-- mse435:block
id: l01-qa-vertical-integration
type: qa
origin: course
time: 00:22:32-00:24:09
-->

### 历次技术周期的最大赢家为什么常常纵向一体化？

课堂列举 Google、Apple 和 Meta，讨论它们如何控制技术栈中的多个关键环节。这个历史并不证明纵向一体化必胜，却提醒我们：分析产业层级时，不能忽略公司跨层获取价值的能力。

## 课前材料怎样进入这节课

前两篇文章提供了课程的核心收入图、2024 到 2026 的更新、毛利润分布和产业阶段判断。后三篇消费 AI 文章补充了用户规模、参与度与时间份额，使课堂能够从“应用有没有用户”进一步走向“用户怎样转化成收入”。

五篇课前材料在正文中承担两项功能：前两篇建立“钱现在在哪里”的产业背景，后三篇说明应用需求已经出现、使用习惯正在形成，而商业化仍未完成。

## 小结

生成式 AI 当前的收入倒三角同时包含周期和结构：底层容量必须先建，形成资本开支的时间错位；每次使用又持续消耗算力，使 AI 不会自动复制传统软件的成本曲线。

但这张图不能直接预测公司赢家。应用价值增长、模型能力扩散和基础设施商品化会同时发生，模型、云和芯片公司也会沿价值链移动。真正需要持续区分的是三件事：价值在哪里创造，成本在哪里发生，以及谁控制了把价值转成利润的路径。

## 来源

[^lecture]: Stanford Online, *Stanford MS&E435 Economics of the AI Supercycle | Spring 2026 | Intro to the Economics of Generative AI*, 2026-04-03, https://www.youtube.com/watch?v=LNSvp-9b-J0
[^econ-2024]: Apoorv Agrawal, *The Economics of Generative AI*, https://apoorv03.com/p/the-economics-of-generative-ai
[^econ-2026]: Apoorv Agrawal, *The Economics of Generative AI: Two Years Later*, https://apoorv03.com/p/the-economics-of-generative-ai-two
[^consumer-1]: Apoorv Agrawal, *The State of Consumer AI, Part 1: Usage*, https://apoorv03.com/p/the-state-of-consumer-ai-part-1-usage
[^consumer-2]: Apoorv Agrawal, *The State of Consumer AI, Part 2: Engagement*, https://apoorv03.com/p/the-state-of-consumer-ai-part-2-engagement
[^consumer-3]: Apoorv Agrawal, *The State of Consumer AI, Part 3: Time is Money*, https://apoorv03.com/p/the-state-of-consumer-ai-part-3-time
[^open-gap]: Stanford HAI, *AI Index Report 2026 — Technical Performance*；Epoch AI, *Open models lag state-of-the-art closed models by 4 months*, 2026-05-29, https://hai.stanford.edu/ai-index/2026-ai-index-report/technical-performance ; https://epoch.ai/data-insights/open-closed-eci-gap
