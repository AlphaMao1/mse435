---
schema: mse435/v1
type: lecture
id: lecture-07
course: mse435-spring-2026
lecture: 7
week: 7
date: 2026-05-15
slug: building-the-inference-cloud
title: Tuhin Srivastava：推理——构建推理云
title_en: Tuhin Srivastava (Baseten), Inference, Building the Inference Cloud
speakers:
  - name: Tuhin Srivastava
    organization: Baseten
    role: guest
  - name: Apoorv Agrawal
    role: moderator
language: zh-CN
status: canonical
summary: 从一次线上请求的完整路径出发，解释模型如何变成稳定推理服务，以及独立推理平台、开放模型、多云容量与自持 GPU 的长期边界。
topics:
  - inference-serving
  - posttraining
  - multi-cloud
  - model-deployment
  - platform-boundary
reading_ids:
  - w07_m01
  - w07_m02
source_manifest: ../sources/manifest.json
updated: 2026-08-27
---

# Tuhin Srivastava：推理——构建推理云

> 一个模型文件怎样变成稳定、低延迟、可以自动扩张的线上服务？这节课把推理拆成请求路由、运行环境、硬件、监控、容量和故障恢复，并追问云厂商与应用之间是否会长期存在独立的“推理云”。

## 人物与公司：Baseten 位于模型和云之间

**Tuhin Srivastava** 是 Baseten 联合创始人兼 CEO。Baseten 为企业提供模型训练后优化、部署和生产推理服务，位于应用公司、模型供给和多家云/集群之间。这个产品位置决定了课堂立场：Tuhin 强调独立推理层的性能、可靠性和多云价值，同时也是这一市场的直接参与者。[^lecture][^interview]

官方课程页日期为 **May 15**，课堂开场画面显示 **May 14, 2026**；本文沿用课程页日期，来源层保留差异。

## 本课在回答什么

1. 生产推理比“运行一次模型”多了哪些环节？
2. 应用公司为什么不直接使用大型云厂商或前沿模型 API？
3. 什么情况下值得从前沿接口转向开放或定制模型？
4. 训练后优化与线上推理为什么可能连成同一产品？
5. 多云容量与自持 GPU 怎样影响可靠性、成本和资本风险？
6. 独立推理平台怎样跨越多轮模型与硬件变化？

## 一个 AI 产品背后可能同时运行多个模型

Abridge、Wispr Flow 等产品并不是“调用一个大模型”这么简单。语音识别、说话人分离、文本生成、分类、质量控制和定制任务可能由不同模型完成；这些模型还需要共同满足延迟、可靠性、隐私和成本要求。

因此，生产推理的对象不是一张模型权重文件，而是一个持续运行的服务系统。

## 从请求到返回：生产推理的完整路径

Baseten 的课前材料把一次推理请求拆成标准链条：[^inference-explained]

<!-- mse435:block
id: l07-request-lifecycle
type: figure
origin: assigned-reading
asset: ../assets/l07/inference-request-lifecycle.png
source: https://www.baseten.co/blog/ai-inference-explained/
provenance: publisher-original
alt: 一次 AI 推理请求从进入服务到返回结果的完整路径
-->

![一次 AI 推理请求从进入服务到返回结果的完整路径](../assets/l07/inference-request-lifecycle.png)

*图 1：请求进入以后，还要经过路由、模型服务、运行环境、硬件和运维系统。*

可以把它进一步概括为：

`请求进入 → 路由与排队 → 选择模型/实例 → 加载运行环境 → 硬件执行 → 监控与故障切换 → 返回结果`

同一个模型在不同 batching、量化、硬件、编译器和运行环境下，会产生不同的吞吐量、首 token 延迟和成本。生产推理优化的不是“模型理论速度”，而是端到端服务表现。

## 为什么可能出现独立推理层

Tuhin 给出的产品价值包括：

- 针对模型和硬件做性能优化；
- 从多个云和集群获得容量；
- 故障切换与高可用；
- 安全、私有部署和观察能力；
- 训练后优化、部署与开发工具的一体化。

<!-- mse435:block
id: l07-platform-position
type: figure
origin: course
asset: ../assets/l07/baseten-platform.png
source: https://www.youtube.com/watch?v=Qh7Oxvo5sJI
provenance: secondary-reconstruction-from-official-video
alt: Baseten 平台连接模型、训练后优化、推理运行时和多云容量
-->

![Baseten 平台连接模型、训练后优化、推理运行时和多云容量](../assets/l07/baseten-platform.png)

*图 2：课堂画面的二次恢复。它显示 Baseten 自己对产品边界的定义，不能单独证明该层长期独立。*

企业可以自己搭建这些能力，也可以使用 hyperscaler 的相邻产品。独立平台的理由不是“云厂商做不到”，而是专项公司可能更彻底地围绕新架构重做产品，并把多个云的容量包装成一致体验。

## Snowflake / Databricks 类比能说明什么

Snowflake 和 Databricks 都是在大型云厂商已经拥有数据库、存储和计算产品时成长起来的。它们的成功说明：

- 底层技术范式变化时，专项公司可能围绕新架构设计更完整的产品；
- hyperscaler 没有经济必要消灭所有上层公司，第三方成功仍会增加底层云消费；
- 技术公共化以后，公司必须继续把付费价值向上移动。

但 AI 推理与当年的数据云存在重要差异：模型、硬件和 serving architecture 变化更快。一轮性能优化可能在下一代模型或 compiler 出现后过期。

<!-- mse435:block
id: l07-platform-durability
type: user-insight
origin: user+external
-->

> **独立推理平台的核心问题不是今天比云厂商快多少。**
>
> 真正需要判断的是：它提供的性能、可靠性、模型管理、容量聚合和开发体验，能否跨越多轮模型、硬件与服务架构变化继续存在。一次架构领先不自动形成十年平台。

## 什么时候从前沿接口转向开放或定制模型

一个常见路径是：先用最强前沿模型寻找产品市场匹配；任务稳定、调用量增大以后，再把部分 workload 转向开放或定制模型。

| 阶段 / 条件 | 更常见选择 | 原因 |
|---|---|---|
| 产品探索、低频、需求变化快 | 前沿闭源 API | 能力最强，集成快，避免提前优化 |
| 任务稳定、高频、成本敏感 | 开放或定制模型 | 降低成本、控制延迟、针对任务优化 |
| 私有数据、合规要求高 | 托管私有部署或自建 | 控制数据、环境和审计 |
| 团队缺少基础设施能力 | 完整推理平台 | 购买运行与运维能力 |

开放模型不是永远追不上，也不是稳定完全追平。更像是开放权重周期性逼近，新的闭源前沿再拉开距离。[^open-gap]企业因此可以同时购买两种价值：探索期购买最新能力，稳定任务则转向足够好的开放或定制模型。

开放 checkpoint 还可以成为继续训练的起点，而不只是廉价 API。它把模型研发门槛与一部分推理资本开支分给生态。

## 训练后优化和推理为什么会连在一起

客户先定义自己的评价标准、提供数据并选择基础模型；平台执行训练后优化，再把结果部署到线上推理。客户决定“什么是好”，平台负责把训练、验证和运行连接起来。

<!-- mse435:block
id: l07-eval-posttrain-deploy
type: figure-spec
status: design-required
origin: editor
-->

`客户任务与评价 → 数据/错误样本 → 训练后优化 → 部署 → 线上结果 → 新评价`

这里的信任边界很重要。数据可以留在客户私有环境，第三方仍可能参与运行和优化；但谁能看到输入、结果和最终业务 outcome，决定它能积累什么经验。

## 硬件效率还要经过模型适配与软件生态

输入处理和逐字生成可能适合不同硬件，专用芯片在稳定 workload 上可以显著提高效率。但硬件价值还要经过：

- 模型是否及时支持；
- compiler / kernel 是否成熟；
- 量化与 batching 是否保持质量；
- 能否获得足够容量；
- 故障和监控是否进入生产体系。

NVIDIA 的优势包括新模型适配速度和软件生态，也包括供给与系统整合。专用芯片的效率优势必须覆盖迁移和未来变化成本。L2 的“选择权价值”在推理平台这里变成实际路由问题：平台需要在效率与兼容未知任务之间取舍。

## 多云容量不是把远距离 GPU 拼成一台机器

Baseten 把不同云和集群看成多个资源池，在请求级别选择可用容量、价格和地区。这不等于把跨洲 GPU 组合成一个低延迟同步训练集群。

<!-- mse435:block
id: l07-multicloud
type: course-claim
origin: course
time: 00:29:21-00:38:47
-->

多云的价值主要在：

- 某个云缺货时切换；
- 按地区或客户要求选择环境；
- 在不同价格和硬件之间路由；
- 聚合多个客户的峰谷需求，提高整体利用率。

全球需求聚合可以平滑部分峰值，但不能消除所有同时爆发的需求，也不能把不同模型和硬件视为完全可替代。

## 软件公司为什么开始考虑持有 GPU

当容量长期紧张，纯软件平台可能通过预购或持有 GPU 保证供给，并保留更多毛利。但它也会承担：

- 资本开支和融资；
- 折旧与代际风险；
- 利用率不足；
- 电力、机房和运维责任；
- 某种硬件不再适合主流模型的风险。

这和云 API 的轻资产模式形成连续谱。是否值得持有容量，取决于需求稳定性、客户合同、成本优势和公司是否真的能持续提高利用率。

## 推理市场会长期保留多种交付方式

课程与后续材料共同支持一个相对明确的结论：不同任务不会自动收敛到同一种推理方式。

- 前沿闭源 API 服务探索和能力敏感任务；
- 开放 API / 托管推理服务稳定高频任务；
- 私有部署满足数据与控制要求；
- 企业自建适合规模足够大、团队能力足够强的情况。

价格、硬件和模型能力会移动边界，但任务频率、控制要求与组织能力的差异长期存在。

<!-- mse435:block
id: l07-supply-prediction
type: speaker-prediction
origin: course
speaker: Tuhin Srivastava
-->

> **讲者预测｜推理需求会长期处于供给受限状态**
>
> Tuhin 判断 reasoning、Agent 和新应用会使推理需求持续超过供给。这是平台经营者的方向判断；效率提升、需求弹性和资本开支回落都可能改变均衡，因此不作为本文最终结论。

## 精选课堂问答

<!-- mse435:block
id: l07-qa-independent-layer
type: qa
origin: course
time: 00:03:21-00:08:28
-->

### 应用公司为什么需要独立推理平台？

一个产品常运行多个模型，还需要路由、监控、扩缩容、故障切换和多云容量。独立平台把这些能力包装成服务，但客户也可以自建或购买云厂商方案。

<!-- mse435:block
id: l07-qa-custom-model
type: qa
origin: course
time: 00:08:28-00:16:04
-->

### 前沿模型持续变强，企业为什么还要开放或定制模型？

探索期优先能力；任务稳定、规模扩大后，成本、延迟、合规和可控性会推动部分 workload 专门化。

<!-- mse435:block
id: l07-qa-posttraining
type: qa
origin: course
time: 00:16:04-00:26:28
-->

### 训练后优化和推理平台的控制边界在哪里？

客户定义任务与评价，平台连接训练、部署和运行。数据可留在私有环境，但第三方仍需要足够观察能力完成优化。

<!-- mse435:block
id: l07-qa-capacity
type: qa
origin: course
time: 00:29:21-00:38:47
-->

### 多云和自持 GPU 分别解决什么问题？

多云提高容量可替换性与故障恢复；自持 GPU 提高供给保证和毛利，但增加资本、折旧和利用率风险。

## 课前材料怎样进入这节课

Baseten CEO 的 No Priors 访谈建立“先用前沿模型找到产品，再根据规模和任务决定是否定制”的路径；Baseten 的《AI Inference Explained》提供一次请求从路由到硬件的技术地基。两份材料都来自公司/创始人，适合解释产品架构，不足以单独证明独立推理层必然长期存在。[^interview][^inference-explained]

## 小结

模型权重只有进入路由、运行环境、硬件、监控和容量系统，才成为生产推理。独立推理平台的价值来自优化与运维，也始终面对 hyperscaler、自建和前沿模型原厂的相邻竞争。

不同交付方式会长期共存。更关键的公司问题是：平台能否跨越多轮模型、芯片和 serving architecture 的变化，继续控制客户关系、运行经验和可靠性，而不只依赖一时的速度优势。

## 来源

[^lecture]: Stanford Online, *Tuhin Srivastava (Baseten): Inference, Building the Inference Cloud*, official course date 2026-05-15, https://www.youtube.com/watch?v=Qh7Oxvo5sJI
[^interview]: No Priors, *Baseten CEO Tuhin Srivastava on Custom Models, and Building the Inference Cloud*, 2026-05-01, https://www.youtube.com/watch?v=XAbKflCncDo
[^inference-explained]: Madison Kanna / Baseten, *AI inference explained: The hidden process behind every prediction*, https://www.baseten.co/blog/ai-inference-explained/
[^open-gap]: Stanford HAI, *AI Index 2026 — Technical Performance*; Epoch AI, *Open–closed model performance gap*, https://hai.stanford.edu/ai-index/2026-ai-index-report/technical-performance ; https://epoch.ai/data-insights/open-closed-eci-gap
