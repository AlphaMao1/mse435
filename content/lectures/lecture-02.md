---
schema: mse435/v1
type: lecture
id: lecture-02
course: mse435-spring-2026
lecture: 2
week: 2
date: 2026-04-10
slug: gpu-economy
title: 芯片：GPU 经济学
title_en: Silicon — The GPU Economy
speakers:
  - name: Brad Gerstner
    organization: Altimeter
    role: guest
  - name: Sunny Madra
    organization: Groq
    role: guest
  - name: Apoorv Agrawal
    role: moderator
language: zh-CN
status: canonical
summary: 从一枚 token 的计算与数据移动出发，解释推理市场、异构硬件、单位成本下降与总算力增长，以及 NVIDIA、自研芯片和独立芯片公司的不同竞争条件。
topics:
  - gpu-economy
  - inference
  - accelerators
  - heterogeneous-compute
  - custom-silicon
reading_ids:
  - w02_m01
  - w02_m02
source_manifest: ../sources/manifest.json
updated: 2026-08-27
---

# 芯片：GPU 经济学

> L1 说明，AI 每增加一次使用仍要消耗真实算力。L2 继续向下拆解：一枚 token 的成本不只取决于芯片有多少算术单元，还取决于权重、上下文和中间数据怎样移动，以及谁能把硬件、软件、内存和供给组织成可用系统。

## 人物与立场：这是一堂带有强烈投资与公司视角的课

**Brad Gerstner** 是 Altimeter 创始人兼 CEO，也是 OpenAI、Anthropic、NVIDIA、Cerebras、Groq 等相关公司的投资者或董事背景人物。他在课堂中承担的是宏观价值与资本开支判断：如果 AI 能影响一部分知识工作，潜在价值池足够大，数千亿美元算力投资就可能有经济基础。这个判断是一种强技术乐观的投资先验，不等于对具体公司回报的证明。[^lecture][^brad]

**Sunny Madra** 是连续创业者，曾负责 Groq 的商业化与 GroqCloud；课堂频繁引用 Groq 的性能、市场与合作主张。**Jonathan Ross** 虽未到场，却是理解公司路线的关键人物：他参与过 Google 第一代 TPU，随后创办 Groq，希望把专用 AI 加速能力带到 Google 之外。公司数据需要保留，因为它解释机制，但不能当作独立 benchmark。

还有一处必须纠正的事实口径：课堂口语把 NVIDIA 与 Groq 的后续关系称作“收购”。课程结束后的核验显示，2025 年 12 月双方签订的是**非独家推理技术授权协议**，Jonathan Ross、Sunny Madra 等加入 NVIDIA，Groq 公司与 GroqCloud 继续独立运营。正式笔记采用这一结构，而不是沿用课堂口误。[^groq-license]

## 本课在回答什么

1. 推理为什么从训练的附属环节，变成一个独立而庞大的硬件市场？
2. GPU、TPU、Groq LPU、Cerebras 等架构，究竟在优化计算，还是数据搬运与系统组织？
3. 输入处理与逐字生成为什么对硬件有不同要求？
4. 单位推理成本不断下降，为什么总算力投入仍可能增加？
5. NVIDIA、云厂商自研芯片和独立芯片创业公司，分别靠什么成功？

## 推理为什么现在才成为独立市场

线上搜索、语音和翻译很早就有大量推理需求；Google 第一代 TPU 本身也主要服务推理。缺少的不是 workload，而是一个足够大的**商用独立市场**。开发者训练模型时已经围绕 GPU/CUDA 建好工具链，推理最自然的选择仍然是沿用同一平台。

Groq 很早就押注推理，但公司直到第九年仍面临生存压力。市场真正转折来自两件事：

- **云/API 抽象降低了采用阻力**：客户不必采购新硬件、重建机房或迁移完整软件栈，只需调用 GroqCloud 的模型接口；
- **推理时计算与 Agent 增加了每项任务的调用量**：模型不再只生成一次答案，而会反复思考、搜索、调用工具、执行代码和重试。

<!-- mse435:block
id: l02-token-demand
type: calculation
origin: course+editor
-->

一项任务的总需求可以先写成：

`总 token 需求 = 用户数 × 每用户任务数 × 每任务 token 数`

Reasoning 和 Agent 首先改变的是最后一项。即使用户数不变，一个任务也可能从一次模型调用变成几十次、几百次调用。推理市场因此不能只按“有多少人在聊天”来估计。

## AI 芯片既是计算机器，也是数据搬运机器

模型在芯片眼中不是一段自然语言，而是几类数据和计算依赖：

- **权重（weights）**：推理时大体固定的模型参数；
- **激活值（activations）**：当前输入在每一层形成的中间结果；
- **KV cache**：历史 token 的注意力状态，长上下文和连续生成会不断读取；
- **计算图（compute graph）**：矩阵乘法、注意力、MLP、归一化、路由等操作以及它们的先后依赖。

真正昂贵的往往不只是乘法数量，而是能否及时把权重、激活值与 KV cache 从内存送到计算单元，并在多颗芯片之间同步。因此，AI 加速器可以概括成：

> **数学计算机器 + 数据搬运机器。**

<!-- mse435:block
id: l02-token-data-path
type: figure-spec
status: design-required
origin: editor
-->

`高带宽内存 → 芯片缓存/寄存器 → 计算单元 → 芯片间互联 → 下一层计算`

GPU 的优势不只在 Tensor Core。高带宽内存（HBM）、NVLink/NVSwitch、CUDA、编译器、通信库和调度系统共同决定大模型能否高效运行。Cerebras 通过晶圆级芯片减少跨封装通信；TPU 和其他 ASIC 把更多硅面积集中到机器学习常用操作；Groq 则把调度尽量提前交给编译器，并依赖片上 SRAM 与确定性执行降低延迟。

## 输入处理和逐字生成为什么适合不同硬件

一次大模型推理通常可以粗分为两段：

| 阶段 | 主要特征 | 更敏感的资源 |
|---|---|---|
| 输入处理（prefill） | 整段输入可并行处理，权重可被多个 token 复用 | 算力、并行度、吞吐量 |
| 逐字生成（decode） | 每次只生成下一个 token，依赖此前状态，串行性强 | 内存带宽、KV cache、低延迟 |

<!-- mse435:block
id: l02-prefill-decode
type: course-claim
origin: course
time: 00:14:40-00:21:54
-->

同一次请求内部，prefill 与 decode 也不一定由同一种处理器完成得最好。这就是 GPU + 专用处理器、不同内存体系和异构调度的现实动机。

Groq 的价值主张是：编译器在运行前就把操作、内存读取和芯片间通信排成确定时序，硬件按计划执行，减少动态调度和缓存不确定性。Sunny 在课堂上称，特定 GPU + Groq 原型在相同功耗下可产生约 **2.5 倍 token**。这是一项**异构系统与特定 workload 的公司主张**，不是“LPU 普遍比 GPU 快 2.5 倍”的独立结论。

## 降低成本不是只等摩尔定律

课堂将推理成本下降拆成供应链、工程和电力。现实改善来自多条路线叠加：

- 制程、封装和芯片面积；
- HBM 与片上存储；
- 芯片间互联；
- 量化与更低精度数据格式；
- 编译器、kernel 和批处理；
- 模型结构与每项任务需要的计算量；
- 数据中心利用率和电力成本。

量化尤其不能被写成“无损压缩”。原生混合精度训练、权重量化、激活量化和 KV cache 量化影响不同；同一模型在不同服务商上的体验差异，也可能来自上下文长度、推理预算、采样参数、batching 与 serving engine，而不只来自位宽。

课堂给出“推理成本一年下降约 90%、两年半下降约 99%”的公司/讲者数量级。它适合说明下降速度很快，不应升级为所有模型、所有任务都遵循的统一曲线。[^lecture]

## 单位成本下降，为什么总资本开支仍会增长

单位成本下降与总投入增长并不矛盾。更完整的关系是：

`实际容量需求 = 总任务需求 ÷ 系统效率`

如果效率提高 10 倍，但用户、任务、推理长度与 Agent 循环合计增长 30 倍，实际容量仍会增长 3 倍。反过来，如果效率改善快于新需求，部分任务的总投入也可能下降。

<!-- mse435:block
id: l02-jevvons-boundary
type: user-insight
origin: user
-->

> **效率反弹不是必然定律。**
>
> 更低成本会打开新任务，也会增加 reasoning 和 Agent 的调用深度；但是否出现总需求上升，取决于新增任务价值、价格弹性和效率提升的相对速度。不能把“Jevons effect”写成所有 AI 任务的必然结果。

课堂从“answers”转向“actions”的说法提供了另一种观察方式。一个回答也许只值几分钱；完成一段客服流程、生成可部署软件或执行交易，可能愿意支付更高价格。此时最有意义的指标不再是“最少 token”，而是：

`每一美元推理成本创造了多少可计价任务价值`。

## 好芯片还需要软件、供给和采用路径

一颗芯片的实验性能不是完整产品。真正进入生产还要同时解决：

- 新模型和新算子的适配速度；
- 编译器、框架和调试工具；
- 大规模供货与良率；
- 云端 API、SLA 与故障恢复；
- 客户迁移成本；
- 多代硬件与模型的兼容性。

GroqCloud 的意义正在这里：它把硬件差异包装成开发者熟悉的模型接口，绕过了“先采购设备再迁移软件”的最重环节。但云化也建立了新的门槛——模型覆盖、容量、价格、可靠性和全球交付。

<!-- mse435:block
id: l02-optionality
type: user-insight
origin: user
-->

> **支持下一代模型的速度具有选择权价值。**
>
> 专用架构在当前任务上效率很高，仍可能因为模型原语、稀疏性、动态路由或内存模式变化而失去优势。通用平台看似浪费一部分效率，却为未知的下一代 workload 购买了适配选择权。

## NVIDIA、自研芯片和独立公司的三种经济模式

### NVIDIA：出售整个平台

NVIDIA 的护城河已经不只是 GPU/CUDA。它还包括 HBM、互联、整机与机架、供应链、开发工具、模型支持和大规模系统交付。课堂提到的“100×文化”也不是每一代单卡都提高 100 倍，而是要求团队跨内存、控制器、互联、编译器和系统重新寻找数量级改善。

### 云厂商自研芯片：依靠内部需求成功

Google、Amazon、Microsoft 等公司不需要先建立一个面对全市场的新平台。只要自研芯片能降低内部成本、保证供给、优化自身 workload 或增强与供应商谈判能力，就可能创造价值。自用芯片与商用平台的成功条件不是同一场比赛。

### 独立芯片公司：必须覆盖平台整合优势

独立公司需要同时证明：

1. 某类任务存在足够大的性能或成本优势；
2. 优势足以覆盖迁移和重新验证成本；
3. 软件、供货和云端交付能持续跟上新模型；
4. 目标任务足够大、足够稳定；
5. 公司能在现有平台吸收其技术前建立长期客户关系。

<!-- mse435:block
id: l02-startup-threshold
type: user-insight
origin: user
-->

> **“平台很强”不能提前排除新架构。**
>
> 如果某个快速增长的关键任务上存在难以复制的数量级优势，独立平台仍可能成立。真正需要比较的不是一颗芯片与另一颗芯片，而是产品优势是否足以覆盖整个生态与迁移成本。

Groq 与 NVIDIA 的非独家授权正好说明竞争边界可以重组：专用架构被现有平台吸收，核心人才进入大公司，同时独立推理服务继续存在。现实通常不是“新芯片彻底取代 NVIDIA”或“NVIDIA 消灭所有专用架构”两种极端。

## 精选课堂问答

<!-- mse435:block
id: l02-qa-market-arrival
type: qa
origin: course
time: 00:11:39-00:14:39
-->

### 为什么推理技术很早就存在，商业市场却很晚才形成？

早期开发者沿用训练平台做推理，独立硬件需要采购、迁移和验证。模型 API 与 GroqCloud 降低了采用摩擦，reasoning 和 Agent 又显著提高每项任务的 token 需求，专用效率才获得足够经济价值。

<!-- mse435:block
id: l02-qa-heterogeneous
type: qa
origin: course
time: 00:14:40-00:21:54
-->

### 输入处理和逐字生成为什么可能由不同机器承担？

输入处理并行度高，更依赖计算吞吐；逐字生成串行且频繁读取权重与历史状态，更依赖内存带宽和低延迟。同一请求天然可能适合异构系统。

<!-- mse435:block
id: l02-qa-cost-capex
type: qa
origin: course
time: 00:50:56-00:52:41
-->

### 每个 token 越来越便宜，为什么 GPU 和资本开支还在增长？

总支出由单位价格与数量共同决定。效率降低单位成本，但新任务、长推理和 Agent 循环增加数量；两者谁更快，决定总需求方向。

<!-- mse435:block
id: l02-qa-nvidia
type: qa
origin: course
time: 00:52:41-00:55:10
-->

### NVIDIA 长期怎样平衡份额与利润率？

课堂判断是 NVIDIA 的竞争单位已从单颗 GPU 移到系统与平台。它必须在高毛利、扩大市场和应对自研芯片之间动态选择，而不是依靠一个固定价格策略。

## 课前材料怎样进入这节课

Brad Gerstner 的访谈提供了投资方法和宏观技术乐观背景，帮助读者理解他为什么愿意用巨大知识工作价值池来解释 AI Capex；它不用于证明 2026 年芯片市场的具体事实。Jonathan Ross 的访谈则补足 Groq 的技术起点、自研芯片、旧设备寿命和独立芯片公司所面对的时间门槛。[^brad][^ross]

两份材料共同说明：芯片经济学既是架构问题，也是采用、供给、资本和平台问题。

## 小结

推理市场的扩张不只来自更多用户，更来自每项任务内部出现更多模型调用。AI 芯片竞争也不只看算术峰值，而是看数据移动、内存、互联、编译器、软件生态和供应能力怎样组成完整系统。

GPU 的通用性具有适配未来模型的选择权；专用芯片在稳定高价值任务上仍可能凭显著效率成立；云厂商自研芯片又可以依靠内部需求创造价值。单位成本下降和总资本开支增长可以同时发生，但不是必然。最终应分别分析 workload、系统和公司经济模式，而不是用“GPU 对 ASIC”概括整场竞争。

## 来源

[^lecture]: Stanford Online, *Silicon — The GPU Economy*, 2026-04-10, https://www.youtube.com/watch?v=BBl8bNJP6ds
[^brad]: Acquired, *Altimeter (with Brad Gerstner)*, https://www.youtube.com/watch?v=npBC3R-dOr0
[^ross]: 20VC, *Groq Founder Jonathan Ross: OpenAI & Anthropic Will Build Their Own Chips & Will NVIDIA Hit $10TRN*, https://www.youtube.com/watch?v=VfIK5LFGnlk
[^groq-license]: Groq, *Groq and Nvidia Enter Non-Exclusive Inference Technology Licensing Agreement to Accelerate AI Inference at Global Scale*, 2025-12-24, https://groq.com/newsroom/groq-and-nvidia-enter-non-exclusive-inference-technology-licensing-agreement-to-accelerate-ai-inference-at-global-scale
