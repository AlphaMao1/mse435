---
schema: mse435/v1
type: lecture
id: lecture-05
course: mse435-spring-2026
lecture: 5
week: 5
date: 2026-05-01
slug: infrastructure-and-capstone-case
title: Sachin Katti：基础设施与综合案例
title_en: Sachin Katti (OpenAI), Infrastructure & Capstone Case
speakers:
  - name: Sachin Katti
    organization: OpenAI
    role: guest
  - name: Apoorv Agrawal
    role: moderator
language: zh-CN
status: canonical
summary: 从“纸面算力”到可用智能，解释 Agent 任务图、完整任务成本、异构算力与集中式推理，并区分当前基础设施稀缺和长期价值迁移。
topics:
  - usable-compute
  - agent-economics
  - heterogeneous-compute
  - inference-location
  - open-weights
reading_ids:
  - w05_m01
  - w05_m02
  - w05_m03
source_manifest: ../sources/manifest.json
updated: 2026-08-27
---

# Sachin Katti：基础设施与综合案例

> 签下更多 GPU 或数据中心合同，为什么还不等于拥有更多可用智能？当 Agent 把一次推理扩展成模型、CPU、工具、存储和网络组成的任务图，基础设施的经济单位也要从每个 token 上移到完整任务。

## 人物与视角：从无线系统到 OpenAI 基础设施

**Sachin Katti** 曾任 Stanford 电气工程与计算机科学教授，研究无线通信、网络与系统，也曾在 Intel 负责网络与边缘计算，之后进入 OpenAI 领导基础设施工作。这个背景决定了他看算力时不会停在 GPU 数量，而会追问芯片、内存、网络、电力、供应链和软件怎样协同。[^lecture]

课堂因此同时跨越三个尺度：一项模型调用内部的延迟与成本，一个大集群能否按期上线，以及长期利润最终落在芯片、基础设施还是应用。

## 本课在回答什么

1. 纸面上的 GPU 数量怎样变成真正可用的算力？
2. Agent 为什么让“每个 token 的价格”不再是完整成本单位？
3. GPU、CPU、存储、网络与专用加速器如何组成异构任务图？
4. 谁掌握把任务放到合适资源上的信息和控制权？
5. 为什么当前推理仍偏向大型集中数据中心？
6. 基础设施当前稀缺与长期价值向应用移动能否同时成立？

## 算力容量与收入同步增长说明了什么

课堂开场用 OpenAI 历史算力容量与年化经常性收入（ARR）同步增长的图，说明供给受限阶段里，可用算力会同时影响研究进展和产品供应。[^lecture]

<!-- mse435:block
id: l05-compute-arr
type: figure-spec
status: design-required
origin: course+editor
-->

课堂展示过一张 OpenAI 历史算力容量与年化收入（ARR）同步增长的图；下面的重绘版沿用课堂的时间轴与结构，仅作示意，“同步变化”与“因果关系”需要分开读：

图里可以合理读出的结论是：当模型训练和产品都被供给约束时，更多可用算力能释放更多实验与服务能力。不能直接读出的则是固定的 `收入 = 算力 × 常数`。利用率、模型质量、产品需求和价格都会改变关系。

## 签下合同只是开始：什么叫“可用算力”

一份 GPU 采购或数据中心合同只是名义容量。真正可运行还需要：

`芯片 → HBM/内存 → 互联与网络 → 服务器与机架 → 电力 → 冷却 → 建筑 → 调度与软件 → 生产运维`

任何一环延迟，芯片都可能停在仓库、机架或未通电的数据中心里；供电和冷却波动还会让设备降频。L3 已经详细拆过每兆瓦成本，L5 更关注**整套系统什么时候能提供稳定的计算服务**。

<!-- mse435:block
id: l05-usable-compute
type: course-claim
origin: course
time: 00:09:06-00:17:56
-->

因此，大型基础设施项目的关键指标不只有“总共买了多少 GPU”，还包括：

- 何时通电并完成部署；
- 多少设备能同时进入同一网络与调度系统；
- 能否稳定达到设计功率和温度；
- 软件栈是否支持目标模型；
- 出现故障后能否快速恢复。

这也是 Stargate 讨论里“time to compute”比名义总量更重要的原因。Sachin 给出的 **1GW、约 70B 美元、约 50 万颗 GPU** 都是特定项目的课堂数量级，用来说明上线规模，不应当作所有园区的行业均值。

## Agent 把一次模型调用变成任务图

单次聊天大致是一次主要模型调用；推理模型可能在内部执行更长计算；Agent 则会把任务拆成一连串不同资源上的动作：

<!-- mse435:block
id: l05-agent-task-graph
type: figure-spec
status: design-required
origin: editor
-->

`模型判断 → 搜索/数据库 → CPU 或虚拟机执行 → 读取结果 → 再次模型调用 → 工具/API → 验证或重试`

这条链里不只有 GPU：

- CPU 负责 orchestration、代码运行、浏览器和沙箱；
- 存储保存文件、上下文与中间状态；
- 数据库与外部 API 提供动态信息；
- 网络决定工具调用和跨服务延迟；
- 不同模型分别承担规划、分类、语音、视觉或高速生成。

Agent 不是“一次调用更贵”，而是把一个用户任务扩张成一张具有分支、失败和循环的资源图。

## 从每个 token 的成本到完成任务的成本

Sachin 提出三种同时发生的优化：token 更便宜、每个 token 更有能力、完成任务所需 token 更少。对产品而言，最终还要把更多成本放进同一分母：

`完成任务成本 = 模型计算 + CPU/工具 + 网络/存储 + 状态移动 + 延迟成本 + 失败重试`

如果一个 Agent 以 10 美元成本完成原本价值 500 美元的工作，它使用了更多 token 也可能是好经济；如果它以 1 美元成本反复失败，单位 token 再便宜也没有意义。

<!-- mse435:block
id: l05-task-cost-tail
type: user-insight
origin: user
-->

> **Agent 经济性不能只看平均成本。**
>
> 同一个名义任务可能一次完成，也可能反复搜索、调用工具、走错路径和重试。产品需要同时观察每任务成本分布、失败尾部、预算上限和异常接管，而不只是一个平均 `cost / completed task`。

这会直接影响定价。按月订阅、按 token、按调用和按结果收费，对成本尾部的承担方式完全不同。

## 异构算力出现以后，谁把任务放到正确资源上

高速生成、长上下文、输入处理、CPU 执行和不同模型调用适合不同资源。异构化不仅来自性能，也来自供应风险：超大买方不愿把先进制造、封装和芯片供给全部押在一种架构上。

但“把每个任务分给最合适的芯片”需要不同层的信息：

| 层级 | 最了解什么 | 可能控制什么 |
|---|---|---|
| 芯片 / 编译器 | 算子、内存、通信和执行成本 | kernel 与设备选择 |
| 集群 / 模型服务 | 实例、容量、排队、模型质量 | 路由、batching、扩缩容 |
| Agent / 应用 | 用户目标、任务价值、预算、结果 | 是否继续推理、换模型或调用工具 |

<!-- mse435:block
id: l05-layered-control
type: user-insight
origin: user
-->

> **异构 AI 工厂的控制权更可能分层。**
>
> 硬件层知道怎样便宜地执行，应用层知道什么结果值得花钱。长期更可能出现分层接口和反馈，而不是一个统一控制平面掌握全部决策。

这也意味着价值不只取决于谁拥有 GPU，而取决于谁能把执行成本、模型质量和任务结果连起来。

## 为什么推理目前仍集中在大型数据中心

边缘推理听起来可以减少网络延迟，但前沿模型、长上下文和大规模利用率仍支持集中部署。

课堂给出一个重要数量级：长输入的首 token 延迟（TTFT）可能达到 **400–500ms**，其中大部分来自输入处理；应用服务器和网络往返可能只有几十毫秒。此时把服务器向用户移动几百公里，并不能解决主要瓶颈。

<!-- mse435:block
id: l05-ttft
type: figure-spec
status: design-required
origin: editor
-->

`网络往返 → 排队与路由 → 输入处理/prefill → 首 token → 逐字生成`

Cerebras 等系统把生成速度显著提高以后，网络、输入处理、工具调用和前端渲染会变得更显眼。加速一个环节不会让延迟消失，而会暴露下一环节。

当前更可靠的分工是：

- 大型前沿模型、长上下文和高利用率任务继续集中；
- 小模型、隐私、本地设备、低延迟控制和依赖本地状态的任务形成边缘例外；
- 集中与边缘按 workload 分层，而不是一次性收敛到某一端。

## 内存层级、芯片周期与下一轮瓶颈

课堂认为今天的 AI 系统仍较原始：昂贵计算单元旁边只有有限高带宽内存，远端存储和不同速度的内存层级尚未被充分组织。未来系统可能像传统计算一样形成更复杂的缓存、内存和存储层次，让不同状态放在不同成本的位置。

芯片设计又有约三年的周期。今天定义的架构，需要面对几年后模型原语、数据格式与 workload 的变化。AI 已经参与 kernel、布局和系统优化，但“AI 设计下一代芯片”仍要经过物理验证、制造与供应链。

## 当前看好基础设施，长期价值仍可能向上移动

<!-- mse435:block
id: l05-five-layer-cake
type: figure
origin: course
asset: ../assets/l05/ai-five-layer-cake.png
source: https://www.youtube.com/watch?v=4k53z3Ysjg0
provenance: reconstructed-frame-from-official-video
alt: 能源、芯片、基础设施、模型与应用组成的 AI 五层结构
-->

![能源、芯片、基础设施、模型与应用组成的 AI 五层结构](../assets/l05/ai-five-layer-cake.png)

*图 1：课堂展示的 “AI 5-Layer Cake”。它用于说明当前基础设施层与长期应用层可以处于不同价值阶段，不代表五层边界永久固定。*

Sachin 同时持有两项判断：

1. 当前先进制造、电力、冷却、设备和可用容量仍然稀缺；
2. 长期利润可能更多进入平台、应用和最终任务。

两者处在不同时间尺度，并不矛盾。基础设施在超级周期前期先获得收入，随后单位成本下降、供给扩张，价值才可能向更靠近用户结果的位置迁移。

<!-- mse435:block
id: l05-open-weights
type: user-insight
origin: user+external
-->

> **开放权重会把一部分资本开支分给生态。**
>
> 第三方云、推理平台和企业可以承担部署、GPU、电力与运维，模型原厂不必独自供应全部推理容量。开放 checkpoint 还可以成为继续训练的起点，因此扩散的不只是廉价 API，也可能是模型研发能力。

开放模型与闭源前沿更像交替变化：成熟能力快速商品化，最新能力保留阶段性时间溢价。Cursor Composer 2/2.5 基于 Kimi K2.5 checkpoint 的案例说明，开放模型可以成为下游训练的起点。[^composer]对普通下游公司而言，几个月的技术领先可能短于产品导入、销售与收入反馈周期；对已有分发的模型公司，时间窗口则更可能兑现。

## 精选课堂问答

<!-- mse435:block
id: l05-qa-industrial-compute
type: qa
origin: course
time: 00:09:06-00:17:56
-->

### 什么叫工业规模的可用算力？

不是采购清单上的 GPU，而是芯片、网络、电力、冷却、建筑和软件同时就绪，并能长期稳定运行的系统。

<!-- mse435:block
id: l05-qa-task-cost
type: qa
origin: course
time: 00:07:10-00:21:30
-->

### 为什么 Agent 时代不能只优化每个 token 的价格？

因为一次任务还包含 CPU、搜索、工具、状态、网络与失败重试。最终经济单位应当是成功完成任务的完整成本和价值。

<!-- mse435:block
id: l05-qa-heterogeneous
type: qa
origin: course
time: 00:21:30-00:27:44
-->

### 为什么多种芯片会长期共存？

不同阶段和模型适合不同资源，供应链也不宜集中于单一架构。问题从“最好的一颗芯片”转向谁能组织异构系统。

<!-- mse435:block
id: l05-qa-edge
type: qa
origin: course
time: 00:27:44-00:33:34
-->

### 推理为什么不全部搬到用户附近？

前沿模型和长上下文的输入处理、排队和利用率优势可能大于网络距离收益。小模型、隐私和本地状态构成例外。

<!-- mse435:block
id: l05-qa-time-to-compute
type: qa
origin: course
time: 00:43:23-00:44:46
-->

### Stargate 的核心是算力数量还是上线时间？

名义容量只有按期通电、联网并进入生产才有价值。对供给受限阶段，time-to-compute 是重要经济变量。

## 课前材料怎样进入这节课

OpenAI 与 Broadcom 的对话用于说明模型、芯片和系统协同设计；Sachin 在 OCP 的演讲补充开放异构系统、网络和供应链视角；《The Supply and Demand of AI Tokens》则提供前沿智能供给稀缺和资本投入的经济背景。三份材料分别支撑协同设计、开放系统和供需逻辑，不被强行合成同一公司宣传。[^broadcom][^ocp][^tokens]

## 小结

真正限制 AI 的不是一份算力合同，而是整条物理与软件系统何时成为可用容量。Agent 又把一次推理扩展成模型、CPU、工具、网络和状态组成的任务图，使成本单位从 token 上移到完成任务。

异构算力需要分层调度；集中和边缘按任务分工；当前基础设施稀缺与长期价值向应用迁移可以同时发生。最重要的判断不再是“需要多少 GPU”，而是：何时上线、怎样利用、完成什么任务、由谁掌握结果反馈。

## 来源

[^lecture]: Stanford Online, *Sachin Katti (OpenAI): Infrastructure & Capstone Case*, 2026-05-01, https://www.youtube.com/watch?v=4k53z3Ysjg0
[^broadcom]: OpenAI, *OpenAI x Broadcom — The OpenAI Podcast Ep. 8*, https://www.youtube.com/watch?v=qqAbVTFnfk8
[^ocp]: Sachin Katti, *Scaling AI at the Speed of Openness: From Silicon to Systems*, https://www.youtube.com/watch?v=vjB7Nd8NvT0
[^tokens]: *The Supply and Demand of AI Tokens*, https://www.youtube.com/watch?v=LF3aUIM57uw
[^composer]: Cursor, *A technical report on Composer 2* and *Introducing Composer 2.5*, https://cursor.com/blog/composer-2-technical-report ; https://cursor.com/blog/composer-2-5
