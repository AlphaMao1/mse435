---
schema: mse435/v1
type: lecture
id: lecture-03
course: mse435-spring-2026
lecture: 3
week: 3
date: 2026-04-17
slug: ai-factories-at-gigawatt-scale
title: 基础设施：建设吉瓦级 AI 工厂
title_en: Infrastructure, Building AI Factories at Gigawatt Scale
speakers:
  - name: Chase Lochmiller
    organization: Crusoe
    role: guest
  - name: Apoorv Agrawal
    role: moderator
language: zh-CN
status: canonical
summary: 把 AI 资本开支还原成电力、建筑、冷却、网络和计算设备，并解释成本、上线时间、任务位置与人的稀缺性如何共同决定 AI 工厂的经济性。
topics:
  - ai-factory
  - energy
  - data-centers
  - bottlenecks
  - digital-labor
reading_ids:
  - w03_m01
  - w03_m02
source_manifest: ../sources/manifest.json
updated: 2026-08-25
---

# 基础设施：建设吉瓦级 AI 工厂

> 大型科技公司投入的数千亿美元，最后会变成怎样的现实资产？这节课从一个吉瓦级数据中心园区出发，把“算力”拆回电力、建筑、冷却、网络、芯片和施工人员，并说明 AI 工厂不能只比较每兆瓦造价。

## 人物与公司：为什么这堂课由 Crusoe 来讲

**Chase Lochmiller** 是 Crusoe 联合创始人兼 CEO。他有 MIT 数学/物理、Stanford 计算机与 AI、量化交易以及加密计算/能源背景。这个履历和 Crusoe 的公司路径高度相关：公司早期不是从传统云计算起家，而是把油田原本被放空燃烧的天然气转成现场电力，用来运行计算设备；随后逐步进入 GPU Cloud、AI 数据中心和托管模型服务。

因此，Chase 看 AI 基础设施的视角和传统云厂商不同。他首先问的是：**哪里有可交付能源，怎样最快把它变成可售算力，以及怎样提高每一兆瓦电力最终承载的收入（Revenue/MW）。**

这也解释了课程为什么大量使用 Abilene、现场燃气发电、模块化机房和 Revenue/MW，而不是从“云区域应该离用户多近”开始。

## 本课在回答什么

AI 经常被描述成模型、算法或 token，但任何一次模型训练和推理，最后都要落到一个物理系统中：电从哪里来，怎样送进机房，GPU 如何联网，热量怎样排走，设备何时能够上线，出现故障时怎样恢复。

Chase Lochmiller 用 Crusoe 在美国建设大型 AI 基础设施的经验，回答了三个相互连接的问题：

1. 一座 AI 工厂由哪些资产组成，为什么每兆瓦会如此昂贵？
2. 资本和芯片都在快速增加时，真正限制产能的瓶颈为什么会转向电力、设备和熟练工？
3. 数据中心怎样从出售 GPU 时间，继续向模型服务和 token 收入扩张？

课程结束后，这些问题又延伸到任务应该放在哪里，以及 AI 工厂是否正在把过去属于人的认知能力转化成可由资本复制的生产能力。

## 数千亿美元资本开支（Capex）最后会变成什么

课堂开场先给出一个非常大的数量级：Apoorv 当时估算五大超大规模云厂商（hyperscaler）**2026 年总资本开支**合计接近 **6500 亿美元**，并把它作为 AI 与数据中心建设浪潮的尺度背景。这个数字并不等于每一美元都直接用于 AI；课堂真正追问的是，如此大的资本开支进入现实世界以后，到底买了什么？

Chase 的答案非常具体：GPU 只是其中一项。钱还会变成土地、变电站、燃气轮机、变压器、开关设备、冷却系统、网络、建筑材料，以及数千名电工、焊工和管道工。

因此，AI boom 不只体现在模型榜单或软件收入里，也会直接改变电力设备、施工和工业供应链的相对稀缺性。

## 从电力到 token

课堂把 AI 的生产函数写成 `Data + Algorithms + Compute + Energy + Data Centers`。把它落到工程现场，可以进一步展开成一条连续生产链：

`发电与电网 → 土地与建筑 → 变电与配电 → 冷却 → GPU / CPU / 内存 / 网络 → 模型服务 → token`

任何一环没有按期交付，纸面上的芯片采购量都不能变成可售算力。

### 四条最值得保留的基础链

为了让后面的成本和瓶颈有物理意义，可以把 AI 数据中心拆成四条链：

**1. 供电链**

`发电 → 高压输电 → 园区变电站 → 中压开关设备 → 变压器 → 415/480V → UPS / 电池 / 备用电源 → PDU / 母线 → 机架电源 → GPU/CPU`

每一级都增加资本开支、损耗、热和可靠性要求。到了 GW 级，哪怕 1% 的额外损耗也对应约 10MW。

**2. 散热链**

`GPU / CPU / HBM → cold plate → 机架冷却液 → CDU → 设施水路 → chiller / dry cooler / cooling tower → 环境`

因此“液冷”不是给 GPU 加一根水管，而是从机架到设施端的一整套热交换系统。

**3. 网络链**

`GPU↔GPU → 机架内 scale-up → 机架间 scale-out → 集群/园区 → 存储与前端网络`

大模型训练把整个园区变成一台逻辑计算机。这里的“多数据中心资源池”和“一个训练任务跨站点同步”不是一回事。

**4. Agent / 状态链**

`用户/API → CPU orchestration / sandbox → 模型推理 → context / KV / database / tools → 下一次模型调用`

Agent 时代 CPU、存储和数据库会重新变重要；任务选址也不再只看用户延迟，还要看工具和动态状态在哪里。


<!-- mse435:block
id: l03-ai-factory-components
type: figure
origin: course
asset: ../assets/l03/ai-factory-components.png
source: https://www.youtube.com/watch?v=GcCGzfKdCd0
provenance: secondary-reconstruction-from-official-video
alt: AI 工厂由数据、算法、计算、能源和数据中心共同组成
-->

![AI 工厂由数据、算法、计算、能源和数据中心共同组成](../assets/l03/ai-factory-components.png)

*图 1：课堂画面的二次恢复。它提醒读者，模型能力依赖一整套共同运行的物理和软件系统。*

<!-- mse435:block
id: l03-electrons-to-intelligence
type: figure
origin: course
asset: ../assets/l03/electrons-to-intelligence.png
source: https://www.youtube.com/watch?v=GcCGzfKdCd0
provenance: secondary-reconstruction-from-official-video
alt: 从电子到 token 再到智能服务的价值链
-->

![从电子到 token 再到智能服务的价值链](../assets/l03/electrons-to-intelligence.png)

*图 2：Crusoe 用“从电子到智能”描述自己从能源、数据中心、云到模型服务的扩张路径。*

这种拆解有一个直接的经济含义：所谓“算力短缺”很少只等于“GPU 不够”。GPU 到货以后，还要等待变压器、开关设备、冷却系统、网络、许可、施工和并网。一个新的环节被解决，瓶颈就会向下一个最慢环节移动。

## 为什么把计算搬到能源旁边

传统数据中心通常先靠近用户、城市和网络节点，再寻找电力。吉瓦级 AI 训练改变了这个顺序：持续输送 1GW 电力，需要电网、发电和多年建设；把数据提前搬到能源充足地区，往往比把如此大的电力送到原有城市节点更现实。

Crusoe 的 **Abilene, Texas** 项目正是这种“能源优先”逻辑。课堂给出的规划规模约 **2.1GW**，其中包括 Oracle / OpenAI Stargate 相关容量和 Microsoft 的后续扩张；项目还涉及约 **350MW** 现场燃气发电、不同阶段的 **200MW / 1GW** 级变电站，以及建设高峰约 **9000 名工人**。这些数字把“AI 工厂”从抽象云服务变成了一个接近大型工业园区的工程。[^lecture]

单个园区可以跨多栋建筑组成一个高性能计算域，训练任务在后端网络上协同运行。园区的选址首先由电力、土地和建设条件决定，而不是由最终用户所在城市决定。

但“把计算搬到能源旁边”只适用于一部分任务。

<!-- mse435:block
id: l03-workload-location
type: figure-spec
status: design-required
origin: editor
-->

| 任务类型 | 对位置的容忍度 | 主要原因 |
|---|---:|---|
| 大规模训练 | 中等 | 数据可提前搬运，但单个训练任务需要紧密同步，不能任意跨远距离站点拆分 |
| 批处理、评测、后台任务 | 较高 | 对实时响应不敏感，可以错峰或靠近廉价能源 |
| 在线推理 | 较低 | 用户延迟、排队与容量共同影响体验 |
| 频繁调用数据库和工具的 Agent | 更低 | 任务持续读取动态状态，位置更受数据与系统接口约束 |

课程后续对推理、Agent 和状态位置的讨论，使这个结论更完整：计算可以搬，任务依赖的实时状态未必能搬。

### Quanah：数据中心也可以变成电力系统的一部分

Crusoe 在 Quanah 描述的下一步不是单纯“找一块便宜电的地”，而是让园区同时拥有 wind / solar / battery / gas 与电网连接：风光富余时给数据中心供电或向电网售电，能源不足时再从电网或燃气补充。

这样一来，AI 园区从一个被动的大负荷，逐渐变成 `发电 + 储能 + 可调计算负荷` 的双向电力参与者（prosumer）：既消费电，也可以在部分时段向电网提供电力或负荷灵活性。这也是为什么 AI 数据中心和传统互联网机房的能源逻辑开始分叉。


<!-- mse435:block
id: l03-electrons-bits-photons
type: user-insight
origin: user
-->

> **搬电子、搬比特，还是搬光子**
>
> AI 基础设施的地理选择，可以理解成三种移动成本的比较：把电力送到计算中心，把数据和任务搬到能源侧，或者用高速光互联扩大一个计算域。不同任务对延迟、同步和状态的要求不同，因此没有一种移动方式在所有场景下最优。

这个抽象比“数据中心应该建在哪里”更一般。它把能源、网络和任务结构放到同一个经济选择中。

## 一兆瓦 AI 工厂到底有多贵

课堂用每兆瓦拆解资本开支。Chase 给出的美国项目估算中，数据中心建筑、供电和现场发电合计约 **1920 万美元/MW**，课堂口头取整为 2000 万美元/MW。课堂给出的成本拆解（BOM）具体是：

| 设施 + 供电项目 | 约成本（$M/MW） |
|---|---:|
| 熟练施工劳动力（Labor） | 4.7 |
| 设计、管理等软成本（Soft costs） | 1.5 |
| 现场燃气发电 | 3.0 |
| 机房配套与安装（Fitout） | 2.6 |
| Electrical | 1.8 |
| Mechanical | 1.7 |
| Materials | 3.9 |
| **合计** | **19.2** |

最大单项不是 GPU，而是资本化的现场熟练工。电工、焊工、管道工供给短期无法像资本一样迅速增加，燃气轮机、变压器和开关设备也存在多年扩产周期。[^lecture]

<!-- mse435:block
id: l03-cost-build-up
type: figure
origin: course
asset: ../assets/l03/cost-build-up.png
source: https://www.youtube.com/watch?v=GcCGzfKdCd0
provenance: secondary-reconstruction-from-official-video
alt: 每兆瓦数据中心与现场发电设施的成本构成
-->

![每兆瓦数据中心与现场发电设施的成本构成](../assets/l03/cost-build-up.png)

*图 3：Chase 针对特定美国项目的课堂估算，不是全球行业均值。*

IT 部分又需要约 **4000 万美元/MW**。课堂的数量级拆分是：

| IT 项目 | 约成本（$M/MW） |
|---|---:|
| GPU | 30 |
| 网络 | 4 |
| CPU + Storage | 3 |
| 部署 / 机房配套等 | 余项 |
| **IT 合计** | **约 40** |

因此完整 AI Factory 约 **5900–6000 万美元/MW**。这一页也是课堂首次把完整 IT 成本拆解放在一起，数字本身会随 GPU 代际、功率密度和采购价变化，但它很清楚地显示：当前一兆瓦 AI 负载的主要资本仍在计算设备，而不是房屋本身。

这个拆分主要用于显示成本边界：一兆瓦 AI 负载背后，建筑和供电约占三分之一，IT 设备约占三分之二；只比较 GPU 价格会遗漏大量必要资产。

### 中美设施成本：先把我们已经算出的数量级写出来

中国公开项目其实给了相当直接的对照。润泽科技 2026 年问询回复列出的多个数据中心 / AIDC 项目，单位功率投资大约在 **1908–2480 万元/MW**；其中润泽佛山二期 B-1 智算中心规划 **112.5MW IT 功率、总投资 25.09 亿元**，对应约 **2230 万元/MW**。[^runze]

把 Chase 的美国课堂口径 **$19.2M/MW** 先按 **7.2 元人民币/美元**做粗换算：

`19.2 × 7.2 ≈ 1.38 亿元/MW`

于是原始样本直接给出一个非常大的数量级差：

- 美国 Abilene 设施 + 供电课堂估算：约 **1.38 亿元/MW**
- 中国公开数据中心 / AIDC 项目：约 **1900–2500 万元/MW**
- 不做口径调整的 raw ratio：约 **5.5–7.3 倍**

这个结果不能被一句“口径不同所以不能比较”抹掉。更有价值的做法，是继续问**为什么差这么大**。

这个 5.5–7.3 倍里混合了多种真实差异，至少要拆成几层看：**供电边界**（Abilene 含现场燃气发电，中国样本更多依赖既有电网）；**施工与设备价格**（美国熟练工、部分电气和机械设备更贵）；**土地与公共基础设施**；**交付速度和冗余要求**（为更快 time-to-power 付出的溢价）；以及**融资与建设期利息**。这些因素并不都朝同一方向。润泽 B-1 的公开总投资包含工程费、土地、其他建设费、预备费和建设期利息，但**不包含客户服务器/GPU 本身**。[^runze]

因此，当前能下的方向性结论是：

> **公开样本显示，设施与供电这一层的建设成本在中美之间可能存在数倍差距，而且差距远大于芯片本身的价格差。**

这恰好是值得研究的经济结构：美国 AI Factory 的特殊高成本，可能很大一部分来自电力自建、施工劳动力和 time-to-power 溢价，而不是 GPU。

## 瓶颈会不断迁移

比某个单一成本数字更有解释力的，是瓶颈怎样移动。

早期最稀缺的是先进 GPU；芯片供给改善后，电力和并网成为约束；再往后，变压器、燃机、冷却设备、许可和熟练工开始卡住建设。资本可以迅速宣布，很多物理供给却需要几年扩产。

<!-- mse435:block
id: l03-bottleneck-migration
type: course-claim
origin: course
time: 00:07:36-00:10:03
-->

这是一种很一般的经济规律：当系统必须同时具备多个互补投入时，产出由最慢的必要环节限制。解决一个瓶颈不会让约束消失，只会让下一项稀缺投入变得显眼。

模块化数据中心也是针对这一问题的回应。把更多工作从项目现场移到工厂制造，可以减少现场劳动力、缩短工期，并让原本难以开发的电力点位更快投入使用。

Crusoe 的 **Spark** 模块化方案在课堂里给了很具体的规格：约 **500kW 风冷模块 / 2MW 液冷模块**。Chase 称，在其项目条件下这种工厂化方法可以降低约 **30–50% facility cost**。这属于公司运营者的估算，不能当成行业统一降本率，但它说明了为什么“制造机房”可能比“每个项目现场重新施工”更适合高增长阶段。

模块化不能消除电力、网络和设备供给，只是重新安排建设方式；在美国主要对冲熟练工短缺，在中国更可能体现为标准化和交付速度。

## AI 工厂不能只比较造价

如果两个项目都是 6000 万美元/MW，其中一个两年后通电，另一个一年后通电，它们的经济性并不相同。在算力紧缺、模型需求快速增长时，提前一年上线可能比节省几个百分点的建设成本更有价值。

McKinsey 对 Chase 的课前访谈给了一个很直观的例子：一项 **100MW** 数据中心 RFP 有 32 家竞标者，其他方案最快也要略多于 **2.5 年**；Crusoe 报出 **12 个月**，最后 **11 个月交付**。这个案例不能证明 Crusoe 在所有项目都能复制同样速度，但它把 通电时间（time-to-power）的经济价值从抽象概念变成了可感知的时间差。[^mckinsey]

更完整的判断至少包括：

- **单位建设成本**：每 MW 需要投入多少；
- **上线时间**：何时真正拥有可交付容量；
- **利用率**：GPU 能否持续被有价值的任务占用；
- **经济寿命**：旧设备还能以什么价格服务哪些任务；
- **每 MW 收入**：只出租芯片，还是继续提供模型和 API 服务；
- **资本与融资成本**：建设期利息、设备更新和剩余价值。

旧 GPU 不会在下一代芯片发布时立即归零。课堂提到 H100 价格在 Agent 需求增长后重新上升，说明旧设备仍可能找到合适任务。

课程后的资料又给了一个更长的资产寿命证据：A100 在 2020 年发布，而 CoreWeave 在 2026 年第二季度业绩电话会上披露，一份新签 A100 合同延续到 **2029 年**。这至少证明部分 GPU 在第 9 年仍可能有明确合同价值。更合理的工作区间是 **6–8 年常见经济寿命 + 9 年以上长尾**，而不是把会计折旧年限直接当成真实报废年限。[^coreweave-a100]

这会直接影响数据中心利润：设备完全折旧后如果仍有高利用率，EBIT 会显著改善；但电力、维护、网络、机房折旧和未来 replacement capex 仍然存在。因此判断旧算力时要同时看 EBIT、现金流和替换资本开支。

更准确的长期判断是：旧芯片的价格和差异化会下降，但按期交付的大规模电力、网络、运维和可用容量仍可能稀缺。

## 从出租 GPU 到出售模型服务

只出租芯片时，Crusoe 课堂估算的年收入约为 1500 万美元/MW；如果进一步托管模型、维护服务并提供 API，收入可能提高到 1500 万至 3000 万美元/MW。对应的运营成本约为 100 万至 200 万美元/MW，未必包含全部软件研发和销售费用。[^lecture]

用前面的约 6000 万美元/MW 总资本开支做最粗的收入除法，1500 万美元/MW/年对应约 **4 年**，3000 万美元/MW/年对应约 **2 年**。这只是课堂用于展示商业模式差异的 revenue-basis payback；真正投资回报还要扣除利用率、电费、运维、融资、税、设备更新和残值。

<!-- mse435:block
id: l03-iaas-economics
type: figure
origin: course
asset: ../assets/l03/revenue-iaas.png
source: https://www.youtube.com/watch?v=GcCGzfKdCd0
provenance: secondary-reconstruction-from-official-video
alt: 只出租 GPU 的每兆瓦资本开支、收入和运营成本
-->

![只出租 GPU 的每兆瓦资本开支、收入和运营成本](../assets/l03/revenue-iaas.png)

*图 4：课堂中的 IaaS 路径。约四年“回收期”是收入除以资本开支的简化表达，不等同于完整投资回报。*

<!-- mse435:block
id: l03-managed-ai-economics
type: figure
origin: course
asset: ../assets/l03/revenue-managed-ai.png
source: https://www.youtube.com/watch?v=GcCGzfKdCd0
provenance: secondary-reconstruction-from-official-video
alt: 增加模型托管和 API 后每兆瓦收入可能提高
-->

![增加模型托管和 API 后每兆瓦收入可能提高](../assets/l03/revenue-managed-ai.png)

*图 5：向模型托管和 API 延伸后的课堂估算。收入提高的同时，公司也进入新的软件、销售、模型风险和客户关系。*

这解释了基础设施公司为什么想向上扩张：同一兆瓦电力和芯片，如果能够承载更高价值的服务，收入和资本回报会明显提高。

但纵向扩张不是免费的。出租标准算力可以保持相对中立；经营模型和 API 则需要软件团队、客户支持、模型选择、质量责任和更复杂的销售。客户也可能担心基础设施供应商与自己竞争。更高收入对应新的能力和风险，而不是所有数据中心公司的统一处方。

## 延伸研究：当资本可以复制认知能力

<!-- mse435:block
id: l03-digital-labor
type: external-research
origin: user+external
-->

> **人为什么是一种稀缺生产要素？**
>
> 劳动具有经济价值，一个根本原因是有些必要生产能力只能由人提供。工业机器、计算机和 AI 可以放在同一条自动化连续谱中理解：资本不断扩大自己能够完成的任务集合，每解决一组原本依赖人的任务，人的比较优势和经济瓶颈就向剩余任务迁移。

传统机械化不仅替代体力，也吸收了部分工匠知识；计算机进一步自动化了可明确写成规则的信息任务。AI 的变化在于，它开始进入过去难以形式化的非例行认知任务：写作、编程、分析、设计、客服和部分判断。

Acemoglu 与 Restrepo 的任务框架把自动化理解为任务从劳动转给资本。它会产生替代压力，但成本下降、产出扩大和新的人类任务又可能创造新的劳动需求。因此，“自动化了多少任务”不能直接推出就业和工资结果。长期结果取决于旧任务转移与新任务创造之间的速度。[^tasks]

AI 可能更深的地方，是人力资本的可复制性开始改变。过去，一个优秀工程师或分析师的能力高度依附于个人；要把能力扩大十倍，通常要招募、培养和管理更多人。部分能力被编码进模型、Agent 和软件以后，同一套能力可以通过更多计算资源反复运行。过去只能通过雇佣劳动获得的认知服务，开始可以通过资本开支扩大供给。

这让 AI 工厂不只是生产 token 的设施，也可能是生产“可复制认知能力”的资本设备。

### 瓶颈迁移与人的稀缺性

自动化 90% 的任务，并不等于劳动价值下降 90%。如果剩下 10% 是整个生产过程不可缺少的薄弱环节，人仍然可以拥有很高的边际价值。宏观经济学中的 weak-link / Baumol 约束正是在说明：整体增长可能由那些必要但生产率提高最慢的部分限制。[^weak-links]

过去的技术革命中，人能够不断转向机器尚不能完成的新任务，因此社会变富的同时，多数人仍然可以通过劳动参与增长。真正值得担心的极端情况，不只是 AI 自动化更多认知任务，而是它开始参与科研、工程设计和技术改进——也就是帮助发现并解决下一个瓶颈。若这种能力也能随资本复制，过去“人总能退守到新的稀缺任务”的机制可能被削弱。[^growth-ai]

于是，Digital Labor 最深的问题不是“哪个职业会消失”，而是：

> **随着资本不断跨过新的能力边界，还有多少经济上必要的生产瓶颈必须由人承担？**

如果关键能力仍然只能由人提供，劳动会围绕新的稀缺任务重新组织；如果多数必要生产能力都可以由资本提供，而模型、算力和分发又高度集中，生产率增长就可能与大多数人的议价能力和劳动收入脱钩。

这不等于实际工资必然下降。总产出可以增长，新任务也可以出现，资本所有权和税收制度还会改变分配。但“技术让社会更富”本身，不再足以保证多数人以劳动者身份同比例分享收益。

## 精选课堂问答

<!-- mse435:block
id: l03-qa-bottleneck
type: qa
origin: course
time: 00:07:36-00:10:03
-->

### 芯片之后，下一项瓶颈会是什么？

Chase 的回答是，瓶颈会在芯片、电力、土地、设备和劳动力之间移动。大规模系统需要所有投入同时就绪，最慢的一项决定实际交付速度。

<!-- mse435:block
id: l03-qa-energy-first
type: qa
origin: course
time: 00:10:04-00:18:40
-->

### 为什么先找能源，再决定数据中心位置？

因为吉瓦级电力难以快速输送，许多训练和后台任务却可以提前搬运数据。能源优先选址降低了电网约束，但对实时、强状态依赖的任务并不普遍适用。

<!-- mse435:block
id: l03-qa-cost
type: qa
origin: course
time: 00:18:41-00:32:55
-->

### 一兆瓦的 6000 万美元花在了哪里？

约三分之一进入建筑、供电、发电和冷却，约三分之二进入 GPU、网络、CPU、存储和机房设备。施工劳动力本身是重要成本与瓶颈。

<!-- mse435:block
id: l03-qa-economics
type: qa
origin: course
time: 00:38:21-00:41:15
-->

### 这怎样成为一门好生意？

只出租 GPU 的收入上限较低，向模型托管和 API 延伸可以提高每 MW 收入。但简化“回收期”没有包含完整融资、折旧、软件团队和利用率风险，最终仍要看整个资产生命周期。

## 课前材料怎样进入这节课

《A Primer on AI Data Centers》提供了供电、冷却、网络和建设许可的系统地基，使课堂中的每兆瓦成本有了上下文。McKinsey 对 Chase 的访谈则补充了 Crusoe 从利用搁浅能源到大型 AI 园区的公司路径，以及快速通电为什么具有经济价值。[^primer][^mckinsey]

两份材料共同把“AI 基础设施”从芯片采购扩展成一个长期建设和运营问题。

## 小结

AI 工厂的经济性不能压缩成 GPU 单价或每兆瓦建设成本。真正决定价值的是：电力与设备能否按期就绪，工作负载是否适合这个位置，芯片能否维持利用率，以及同一兆瓦最终出售的是原始算力还是更高价值的模型服务。

这节课也提供了一个更一般的观察：技术不断解决一个瓶颈，再把约束推向下一个环节。对 AI 产业如此，对劳动也可能如此。只要有关键生产能力仍然只能由人提供，人就保持稀缺性；当认知能力越来越能够通过 AI 工厂复制，所有权和分配问题会变得与技术效率同样重要。

## 来源

[^lecture]: Stanford Online, *Chase Lochmiller (Crusoe): Infrastructure, Building AI Factories at Gigawatt Scale*, 2026-04-17, https://www.youtube.com/watch?v=GcCGzfKdCd0
[^primer]: Generative Value, *A Primer on AI Data Centers*, https://www.generativevalue.com/p/a-primer-on-ai-data-centers
[^mckinsey]: McKinsey, *The AI infrastructure of the future — How Crusoe powers and transforms AI with stranded energy*, https://www.mckinsey.com/capabilities/tech-and-ai/our-insights/the-ai-infrastructure-of-the-future
[^tasks]: Daron Acemoglu and Pascual Restrepo, *Automation and New Tasks: How Technology Displaces and Reinstates Labor*, NBER Working Paper 25684, https://www.nber.org/papers/w25684
[^weak-links]: Charles I. Jones and Christopher Tonetti, *Past Automation and Future A.I.: How Weak Links Shape Growth*, https://web.stanford.edu/~chadj/JonesTonetti_Automation.pdf
[^growth-ai]: Philippe Aghion, Benjamin F. Jones and Charles I. Jones, *Artificial Intelligence and Economic Growth*, NBER Working Paper 23928, https://www.nber.org/papers/w23928
[^runze]: 润泽科技 2026 年重大资产重组/问询回复披露：佛山二期 B-1 规划 2,500 个 45kW 液冷机柜、112.5MW IT 功率，总投资 250,907 万元，约 2,230 万元/MW；同表可比项目约 1,908–2,480 万元/MW。https://money.finance.sina.com.cn/corp/view/vCB_AllBulletinDetail.php?id=12412635&stockid=300442
[^coreweave-a100]: CoreWeave, Q2 2026 Earnings Call Transcript, Investor Relations（公司披露 A100 新合同延续至 2029；A100 于 2020 年推出）, https://investors.coreweave.com/financials/quarterly-results/
