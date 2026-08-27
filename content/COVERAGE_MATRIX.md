# L1–L9 Dossier → Canonical Markdown 反向覆盖矩阵

本表不是公开正文。它用于检查“有公开价值的内容是否在 Markdown 中有去向”，防止编辑压缩时无声丢失。

状态：
- **正文**：直接进入主文；
- **侧栏/展开**：内容必须存在于 canonical Markdown，前端可决定是否折叠；
- **来源层**：完整材料保留，但首版正文不复述；
- **不采用**：明确给出原因，不允许无声删除。

## L1｜生成式 AI 经济学导论

| Dossier / 学习内容 | Canonical Markdown 去向 | 状态 |
|---|---|---|
| Apoorv Agrawal：Altimeter 投资人、前 Palantir 工程背景 | `讲者与课程视角` | 正文 |
| 课程核心：AI 钱和利润现在在哪里 | 开场 + `本课在回答什么` | 正文 |
| 2024 Apps / Infra / Semis = 5 / 10 / 75B | 收入表 + 图 | 正文 |
| 2026 Apps / Infra / Semis = 60 / 75 / 300B | 收入表 + 图 | 正文 |
| 增长倍数 12× / 7.5× / 4× | 收入表 | 正文 |
| 新增收入 55 / 65 / 225B；Semi raw share ~65% | 收入表后的计算 | 正文 |
| 课堂口头“约 75%”与按图计算差异 | 数字说明 | 正文 |
| 2024 对应用层翻转速度更乐观；2026 延长到十年以上成熟周期 | 收入图后的时间修正 | 正文 |
| Capex 领先应用收入的周期错位 | `基础设施收入为什么会先于应用出现` | 正文 |
| AI 非零增量推理成本 | `AI 的新增用户不是免费的` | 正文 |
| Revenue vs Gross Profit | 毛利润章节 + 原图 | 正文 |
| Infra 折旧口径敏感 | 图注 / 利润章节 | 正文 |
| Salesforce / Microsoft / Adobe / ServiceNow / Palantir AI bundle 导致低估 | `这张图本身还有测量偏差` | 正文 |
| OpenAI / Anthropic model/API 被归 Apps 导致口径混合 | 测量偏差 + 模型公司章节 | 正文 |
| Google 按 TPU / GCP / Gemini 拆经济活动 | 公司边界章节 | 正文 |
| Layer economics != company economics | `价值迁移不等于公司迁移` | 侧栏/展开 |
| Foundation Model 是否应单独分析 | `模型公司为什么应单独看` | 正文 |
| Custom silicon 压缩 merchant semi rent | 毛利润章节后简述，详细路由 L2 | 正文 + 跨课 |
| Consumer AI Reach / Habit / Monetization | 消费 AI 章节 | 正文 |
| Stock + Flow：存量用户基盘与新增下载 | 消费 AI 证据表 | 正文 |
| WAU/MAU、Week-4 retention、smile curve | 消费 AI 证据表 | 正文 |
| Time share / time per user | 消费 AI 证据表 | 正文 |
| ~95% free-user 口径 | 消费 AI 章节 | 正文 |
| 广告机制：intent / attribution / audience quality / trust | 消费 AI 章节 | 正文 |
| “稳定完成可计价任务”作为应用价值判断 | User Insight | 侧栏/展开 |
| Open weights 对多层价值的影响 | User Insight | 侧栏/展开 |
| 13 组完整课堂 Q&A | 选四组进入正文；完整保留 source pack | 正文 + 来源层 |
| 5 篇 assigned readings | 按正文问题调用；不做五篇逐篇复述 | 正文 + 来源层 |
| Quiz / 非核心课堂互动 | 不进正文 | 来源层 |

## L3｜基础设施：建设吉瓦级 AI 工厂

| Dossier / 学习内容 | Canonical Markdown 去向 | 状态 |
|---|---|---|
| Chase Lochmiller 背景：MIT math/physics、Stanford CS/AI、quant、energy | `人物与公司` | 正文 |
| Crusoe：stranded flare gas compute → AI DC / cloud | `人物与公司` | 正文 |
| 2026E 五大 hyperscaler Capex ~650B | `数千亿美元 Capex 最后会变成什么` | 正文 |
| AI Production Function：Data + Algorithms + Compute + Energy + DC | `从电力到 token` + 原图 | 正文 |
| Power path | 四条基础链 | 侧栏/展开 |
| Thermal path | 四条基础链 | 侧栏/展开 |
| Network path | 四条基础链 | 侧栏/展开 |
| Agent / state path | 四条基础链 | 侧栏/展开 |
| Bottleneck migration | 独立章节 | 正文 |
| Abilene energy-first siting | 独立章节 | 正文 |
| McKinsey Reading：100MW RFP，其他最快 >2.5 年，Crusoe 11 个月交付 | `AI 工厂不能只比较造价` | 正文 |
| Abilene ~2.1GW 规划 | Abilene 案例 | 正文 |
| Oracle/OpenAI Stargate + Microsoft expansion | Abilene 案例 | 正文 |
| ~350MW onsite gas / 200MW–1GW substations | Abilene 案例 | 正文 |
| peak ~9000 workers | Abilene 案例 | 正文 |
| 不同工作负载的位置约束 | workload location 表 | 正文 |
| 搬电子 / 搬比特 / 搬光子 | User Insight | 侧栏/展开 |
| Quanah across-the-meter：generation + storage + flexible compute | `Quanah` | 正文 |
| Facility+Power BOM: 4.7 / 1.5 / 3.0 / 2.6 / 1.8 / 1.7 / 3.9 = $19.2M/MW | 成本表 + 图 | 正文 |
| IT BOM: GPU 30 / Network 4 / CPU+Storage 3 / others ≈ $40M/MW | 成本表 | 正文 |
| Full AI Factory ≈ $60M/MW | 成本章节 | 正文 |
| 中国 AIDC 公开样本 ~1908–2480 万元/MW | 中美比较 | 正文 |
| 润泽佛山 B-1 112.5MW / 25.09亿元 ≈ 2230万元/MW | 中美比较 | 正文 |
| $19.2M × 7.2 ≈ 1.38亿元/MW | 中美比较计算 | 正文 |
| raw ratio ~5.5–7.3× | 中美比较计算 | 正文 |
| 中美资产边界 / onsite generation / labor / public infra 差异 | 数字之后解释 | 正文 |
| Skilled construction labor scarcity | 成本 + bottleneck | 正文 |
| Crusoe Spark 500kW air / 2MW liquid | bottleneck 章节 | 正文 |
| Chase claims Spark reduces facility cost 30–50% | 公司估算标注 | 正文 |
| Old compute commodity / scale premium | GPU life 章节 | 正文 |
| A100 2020 → 2029 contract tail evidence | GPU life 章节 | 正文 |
| 6–8 年工作区间 + 9+ 年长尾 | GPU life 章节 | 正文 |
| Bare GPU rental ~$15M/MW/year | Revenue/MW | 正文 |
| managed AI up to ~$15–30M/MW/year | Revenue/MW | 正文 |
| 约 $60M/MW Capex 对 $15M / $30M Revenue/MW 的 4 年 / 2 年 raw payback | Revenue/MW | 正文 |
| simple revenue-payback != full IRR | 图注 + 正文一次说明 | 正文 |
| Vertical integration 提升 Revenue/MW 同时增加能力/中立性成本 | Revenue/MW | 正文 |
| Digital Labor：task automation → weak links → human scarcity → ownership | 完整长侧栏 | 侧栏/展开 |
| 15 组完整 Q&A | 精选四组；完整保留 pack | 正文 + 来源层 |
| 800VDC/SST/space DC 等技术远端问题 | 不影响首版主线 | 来源层 |

## L9｜应用：生命科学中的 AI

| Dossier / 学习内容 | Canonical Markdown 去向 | 状态 |
|---|---|---|
| Josh Meier：蛋白质建模 / AI 研究背景；Chai Discovery 联合创始人 | `人物与公司` | 正文 |
| Eric Kauderer-Abrams / Anthropic 路线 | `人物与公司` | 正文 |
| Chai = molecular CAD / specialized design | 人物 + 两条路线 | 正文 |
| Anthropic = general scientific agent + product layer | 人物 + 两条路线 | 正文 |
| Anthropic wet lab = dogfooding / eval sandbox，不是 pharma pipeline | 两条路线章节 | 正文 |
| 传统 drug development baseline ~10–15 年 | 开篇地基 | 正文 |
| 新药完整链：disease → target → modality → design → optimize → candidate → preclinical → clinical → approval | 开篇地基 | 正文 |
| target / modality / binder / candidate | 中文术语解释 | 正文 |
| antibody / small molecule / wet lab / effect size / target crowding | 中文术语解释 | 正文 |
| preclinical | 中文术语解释 | 正文 |
| surrogate endpoint | 中文术语解释 | 正文 |
| CRO | 中文术语解释 | 正文 |
| structure prediction → design | 独立章节 | 正文 |
| Chai-2 52 targets / <=20 designs | Chai-2 表 | 正文 |
| 26/52 target-level hit | Chai-2 表 | 正文 |
| 15.5% candidate-level binding hit; VHH 20%, scFv 13.7% | Chai-2 表 | 正文 |
| binder != drug | Chai-2 + 下一章 | 正文 |
| target crowding：2024 ~30 novel biological targets entered pipeline | target 章节 | 正文 |
| better effect size may reduce clinical sample/time | 临床章节 | 正文 |
| Eric <5-year development forecast | 明确讲者预测 | 侧栏/展开 |
| unsolved: modalities beyond antibody | `哪些科学问题仍然没有解决` | 正文 |
| unsolved: new target discovery | 同上 | 正文 |
| unsolved: multi-constraint molecular machines | 同上 | 正文 |
| experiment Jevons effect | 实验章节 | 正文 |
| 现实反馈时间尺度：代码秒/分钟；湿实验天/周；临床月/年 | 实验章节 | 正文 |
| Agent-callable wet-lab / real-world services | 完整 User Insight | 侧栏/展开 |
| Adaptyv / Emerald evidence | real-world services | 正文 |
| permission/budget/result/exception requirements | real-world services | 正文 |
| pipeline in a person | 独立段落 | 正文 |
| Chai current horizontal business; Lilly/Pfizer/Novartis/argenx | tool-vs-asset 章节 | 正文 |
| Pfizer customized model/platform access | tool-vs-asset 章节 | 正文 |
| hybrid business models: software / project / milestones / own pipeline | tool-vs-asset | 正文 |
| Schrödinger / Isomorphic examples | tool-vs-asset | 正文 |
| audience challenge: biology deep stack / zero-shot overoptimism | 独立反例章节 | 正文 |
| model scaling answer does not close deep-stack question | 反例章节 | 正文 |
| Anthropic scRNA QC figure | 专业流程案例图 | 正文 |
| 17/17 full Q&A | 精选五组 + deep-stack counterexample；完整 pack | 正文 + 来源层 |
| commercial speculation on muscle/sleep drugs | 不服务主线 | 来源层 |

## L2｜芯片：GPU 经济学

| Dossier / 学习内容 | Canonical Markdown 去向 | 状态 |
|---|---|---|
| Brad Gerstner / Sunny Madra / Jonathan Ross 背景与公司立场 | `人物与立场` | 正文 |
| Groq–NVIDIA 非独家授权纠正，GroqCloud 继续运营 | 人物章节 + 来源 | 正文 |
| 推理市场为何晚于 workload 出现 | `推理为什么现在才成为独立市场` | 正文 |
| API / GroqCloud 降低迁移摩擦 | 同上 | 正文 |
| reasoning / Agent 提高每任务 token 数 | 需求公式 | 正文 |
| 权重、激活值、KV cache、计算图 | 芯片地基 | 正文 |
| AI 芯片 = 计算 + 数据搬运 | 芯片地基 | 正文 |
| prefill / decode 差异 | 独立章节 + 表 | 正文 |
| Groq 确定性 dataflow / compiler / SRAM | prefill-decode 章节 | 正文 |
| 同功耗约 2.5× token | 明确公司/异构系统主张 | 正文 |
| 推理成本一年约降 90%、2.5 年约降 99% | 明确课堂数量级与边界 | 正文 |
| 量化、HBM、互联、编译器、供给 | 成本下降章节 | 正文 |
| 单位成本下降与总需求增长并存 | 公式 + User Insight | 正文 + 侧栏 |
| Answers → Actions / 每美元任务价值 | 任务价值章节 | 正文 |
| NVIDIA 完整平台与选择权 | 竞争章节 | 正文 |
| hyperscaler 自研芯片内部需求模式 | 竞争章节 | 正文 |
| 独立芯片公司覆盖生态迁移成本 | 竞争章节 | 正文 |
| 16 组完整问答 | 精选四组；完整保留 pack | 正文 + 来源层 |
| 旧 GPU 寿命 | 只链接 L3，不在 L2 重复 | 跨课 + 来源层 |

## L4｜企业 AI 与服务软件化

| Dossier / 学习内容 | Canonical Markdown 去向 | 状态 |
|---|---|---|
| Ali / Databricks / Spark / 数据平台背景 | `人物与公司` | 正文 |
| 模型能力与企业生产率断层 | 开场 | 正文 |
| MIT NANDA 95% 数字及样本口径 | 断层章节 | 正文 |
| 企业语境包含状态、历史、例外、权限、系统关系 | 语境章节 | 正文 |
| John/Jane / 客服长尾案例 | 语境章节 | 正文 |
| 软件是预先封装的任务路径 | User Insight | 侧栏/展开 |
| 单项加速不等于组织生产率 | 流程章节 | 正文 |
| 连接器：3 个季度 → 两天原型 → 一季度 7 个 | 连接器案例 | 正文 |
| UI / 后端 / 集成 / 权限 / system of record 分层 | 软件层表 | 正文 |
| 7 Powers：切换成本 / 反向定位 / 经验网络效应 | 独立策略章节 | 正文 |
| value migration != firm migration | User Insight | 侧栏/展开 |
| Cloud Software vs AI 三角原图 | 正文图 | 正文 |
| 开放权重与 Token 工厂的多种均衡 | 开放权重章节 | 正文 |
| multicast 案例 | 不承担公开主线 | 来源层 |
| 完整问答 | 精选四组；完整保留 pack | 正文 + 来源层 |

## L5｜基础设施与综合案例

| Dossier / 学习内容 | Canonical Markdown 去向 | 状态 |
|---|---|---|
| Sachin 的 Stanford / Intel / OpenAI 系统背景 | `人物与视角` | 正文 |
| compute capacity 与 ARR 历史同步，不作因果公式 | 开场 + 编辑图说明 | 正文 |
| usable compute：芯片到电力/冷却/软件/运维 | 独立章节 | 正文 |
| 1GW / $70B / 50 万 GPU speaker estimate | usable compute / Stargate | 正文 |
| Agent task graph：模型、CPU、工具、网络、状态 | Agent 章节 | 正文 |
| cost / completed task 完整公式 | 任务成本章节 | 正文 |
| 成本分布与尾部风险 | User Insight | 侧栏/展开 |
| 硬件 / 服务 / 应用三层调度信息 | 异构控制表 | 正文 |
| layered control | User Insight | 侧栏/展开 |
| TTFT 400–500ms 与长上下文 prefill | 集中式推理章节 | 正文 |
| Cerebras 加速后其他延迟显现 | 同上 | 正文 |
| 当前集中与边缘例外 | 同上 | 正文 |
| 内存层级、3 年芯片周期、AI 设计基础设施 | 独立章节 | 正文 |
| 当前基础设施稀缺 + 长期价值上移 | 五层蛋糕 + 正文 | 正文 |
| 开放权重把 Capex 分给生态 / checkpoint 起点 | User Insight | 侧栏/展开 |
| 完整问答 | 精选五组；完整保留 pack | 正文 + 来源层 |

## L6｜企业内部知识与智能

| Dossier / 学习内容 | Canonical Markdown 去向 | 状态 |
|---|---|---|
| Applied Intelligence / Applied Compute 命名差异 | 人物与来源口径 | 正文 + 来源层 |
| 官方 May 08 / 画面 May 7 日期差异 | 来源口径 | 正文 + 来源层 |
| AlexNet → Transformer → scale → posttraining → agents | 瓶颈图与正文 | 正文 |
| 代码/math 适合 RLVR 的三项条件 | 代码章节 | 正文 |
| 锯齿状智能 Reading 图 | 代码章节 | 正文 |
| pretraining vs posttraining | 原图 + 正文 | 正文 |
| 合成文本 / 轨迹 / 真实经验区分 | 数据章节 | 正文 |
| Era of Experience 的长期主张与开放世界边界 | 数据章节 | 正文 |
| 企业必须定义自己的 good | 评价章节 | 正文 |
| DoorDash menu correction 形成 eval 信号 | 评价章节 | 正文 |
| 经验优势六项条件 | User Insight | 侧栏/展开 |
| specialization placement：weights/context/skill/memory/verifier/runtime | 表 + User Insight | 正文 + 侧栏 |
| 持续学习仍是日/周级批量更新 | 独立章节 | 正文 |
| Transformer 替换的系统迁移门槛 | 独立章节 | 正文 |
| 人在环中：数据/评价 vs 授权/责任 | 独立章节 | 正文 |
| 完整问答 | 精选四组；完整保留 pack | 正文 + 来源层 |

## L7｜推理云

| Dossier / 学习内容 | Canonical Markdown 去向 | 状态 |
|---|---|---|
| Tuhin / Baseten 产品位置与公司立场 | 人物与公司 | 正文 |
| 官方 May 15 / 画面 May 14 差异 | 来源口径 | 正文 + 来源层 |
| 一个产品运行多个模型 | 开场 | 正文 |
| request lifecycle 原图 | 正文图 | 正文 |
| 路由、运行时、硬件、监控、failover | 请求章节 | 正文 |
| 独立推理层的优化 / 多云 / 安全 / 开发工具 | 平台章节 | 正文 |
| Baseten 平台原图 | 正文图 | 正文 |
| Snowflake / Databricks 类比及 AI 架构更快差异 | 平台边界章节 | 正文 |
| 独立平台跨代耐久性 | User Insight | 侧栏/展开 |
| frontier → open/custom 的迁移路径 | 表 | 正文 |
| posttraining + inference 工作流 | 独立章节 | 正文 |
| 硬件效率依赖模型支持和软件供给 | 硬件章节 | 正文 |
| multi-cloud = 请求级资源池，不是跨洲同步集群 | 多云章节 | 正文 |
| 持有 GPU 的毛利/供给 vs capex/折旧/利用率 | 独立章节 | 正文 |
| 多种交付模式长期并存 | 独立章节 | 正文 |
| inference demand always supply-constrained | 明确讲者预测 | 侧栏/展开 |
| 完整问答 | 精选四组；完整保留 pack | 正文 + 来源层 |

## L8｜AI 编程与软件未来

| Dossier / 学习内容 | Canonical Markdown 去向 | 状态 |
|---|---|---|
| Guillermo / Vercel / Next.js / deployment 视角 | 人物与公司 | 正文 |
| 官方 May 22 / 画面 May 21 差异 | 来源口径 | 正文 + 来源层 |
| vibe coding 与创作者范围扩大 | 开场 | 正文 |
| code != product | User Insight | 侧栏/展开 |
| Traditional Cloud vs Agent Cloud 原图 | 正文图 | 正文 |
| Agent 长任务、状态、工具、失败处理 | Agent Cloud 章节 | 正文 |
| Agentic Infrastructure 三角原图 | 正文图 | 正文 |
| Gateway / Sandbox | 独立章节 | 正文 |
| 身份、权限、预算、审批、审计、回滚 | 权限章节 | 正文 |
| model can do != organization allows | User Insight | 侧栏/展开 |
| 软件层分解：UI/后端/集成/权限/SoR | 分层表 | 正文 |
| Software 2.0 Reading 图与历史联系 | 独立章节 | 正文 |
| Agent 选择模块四条路径 | 独立章节 | 正文 |
| Vercel 复用 vs 新增能力 | 战略表 | 正文 |
| 产品层：部署、域名、安全、治理、状态 | 产品层章节 | 正文 |
| Agent 打破人类速度参数 / 成本尾部 | 独立章节 | 正文 |
| 中美企业基础：软异质性 vs 硬基础 | 专项研究侧栏 | 正文 + 侧栏 |
| 完整问答 | 精选五组；完整保留 pack | 正文 + 来源层 |
