---
schema: mse435/v1
type: lecture
id: lecture-06
course: mse435-spring-2026
lecture: 6
week: 6
date: 2026-05-08
slug: enterprise-internal-knowledge
title: Yash Patil：智能——解锁企业内部知识
title_en: Yash Patil (Applied Intelligence), Intelligence, Unlocking Enterprise Internal Knowledge
speakers:
  - name: Yash Patil
    organization: Applied Intelligence
    role: guest
  - name: Apoorv Agrawal
    role: moderator
language: zh-CN
status: canonical
summary: 从 AI 突破的一系列瓶颈出发，解释训练后优化、企业评价、专门化和经验数据，并说明真正持续学习为什么仍未解决。
topics:
  - posttraining
  - enterprise-evaluation
  - specialization
  - experience-data
  - continual-learning
reading_ids:
  - w06_m01
  - w06_m02
source_manifest: ../sources/manifest.json
updated: 2026-08-27
---

# Yash Patil：智能——解锁企业内部知识

> 通用模型已经吸收了海量知识，企业为什么还需要自己的评价、数据和专门化系统？这节课的核心不是“再训练一个企业大模型”，而是先定义真实任务中的好坏，再决定把专门化放在参数、语境、工具、记忆还是工作流程里。

## 人物与来源口径

**Yash Patil** 是企业 AI 公司创始人兼 CEO。Stanford Course Materials 将公司写作 **Applied Intelligence**；课堂开场画面和口头介绍则使用 **Applied Compute**。公开标题沿用官方课程页，来源层保留这一差异，不静默替任何一方更名。官方课程页日期为 **May 08**，开场画面显示 **May 7, 2026**；本文 frontmatter 采用课程页日期。[^lecture]

Yash 的产品位置决定了课堂视角：他关心的不是通用榜单上最强的模型，而是模型能否在某家企业的具体任务上达到可定义、可复现、可持续改善的结果。

## 本课在回答什么

1. AI 的主要瓶颈怎样从架构、算力和数据移动到训练后的评价与经验？
2. 为什么代码和数学最适合通过强化学习迅速进步？
3. 预训练与训练后优化分别解决什么问题？
4. 企业为什么必须先定义自己的“好”？
5. 专门化应该放在模型参数、语境、工具还是评价系统中？
6. 真正的持续学习为什么仍然很远？

## AI 进步可以看成一系列瓶颈被解除

Yash 用一条历史线组织现代 AI：AlexNet 释放了深度学习与 GPU 的能力，Transformer 改变序列建模，规模化预训练利用更多数据与计算，训练后优化改善行为与推理，随后 reasoning 和 Agent 又暴露新的评价、记忆和环境问题。

<!-- mse435:block
id: l06-bottlenecks
type: figure
origin: course
asset: ../assets/l06/bottlenecks.png
source: https://www.youtube.com/watch?v=LRGX-gTegVA
provenance: secondary-reconstruction-from-official-video
alt: AI 发展中一系列瓶颈被解除的时间线
-->

![AI 发展中一系列瓶颈被解除的时间线](../assets/l06/bottlenecks.png)

*图 1：课堂画面的二次恢复。这是 Yash 组织历史的方式，不意味着每次突破都由同一种机制驱动。*

这条线的用途，是说明一个旧约束被解决后，系统会暴露新的最慢环节。今天模型是否“知道”很多内容已不再是唯一问题，如何评价它在真实任务中的行为、怎样从结果中获得经验，正在变得更重要。

## 为什么代码成为强化学习的第一前沿

代码同时具备三项罕见条件：

- 互联网上有大量代码和问题；
- 编译器、单元测试和运行环境能快速判断对错；
- 模型可以低成本生成许多尝试，并从反馈中筛选更好过程。

这种环境适合可验证奖励强化学习（RLVR）：模型不只模仿人类写法，还能在任务中尝试、运行和获得结果。数学、游戏和部分形式化推理也有相似条件。

Karpathy 在《2025 LLM Year in Review》中用“锯齿状智能”提醒读者：模型可以在某些可验证任务上远超普通人，却在看似简单的现实任务上失败。[^karpathy]

<!-- mse435:block
id: l06-jagged-intelligence
type: figure
origin: assigned-reading
asset: ../assets/l06/jagged-intelligence.webp
source: https://karpathy.bearblog.dev/year-in-review-2025/
provenance: publisher-original
alt: 人类与 AI 能力呈现锯齿状差异的示意图
-->

![人类与 AI 能力呈现锯齿状差异的示意图](../assets/l06/jagged-intelligence.webp)

企业决策、科研和现实工作通常没有如此干净的判定器。目标可能相互冲突，结果延迟几个月，环境状态不完整，成功还会受人和外部系统影响。代码经验可以建立方向，却不能直接外推到所有工作。

## 预训练获得广泛知识，训练后优化定义行为

预训练（pretraining）从互联网规模数据中吸收语言、知识与模式；训练后优化（post-training）用更小但更有针对性的数据与反馈，让模型形成特定行为、推理方式和任务偏好。

<!-- mse435:block
id: l06-pretraining-posttraining
type: figure
origin: course
asset: ../assets/l06/pretraining-posttraining.png
source: https://www.youtube.com/watch?v=LRGX-gTegVA
provenance: secondary-reconstruction-from-official-video
alt: 预训练与训练后优化的分工
-->

![预训练与训练后优化的分工](../assets/l06/pretraining-posttraining.png)

*图 2：课堂画面的二次恢复。企业专门化通常不需要从零重做基础预训练，而是围绕任务分布、评价和行为进行训练后优化。*

这一区分对企业很重要。企业通常没有互联网规模的数据和资本，也不需要重新教模型全部通用知识。它需要的是让模型理解自身任务、错误类型和质量标准。

## 数据不足以后，模型怎样继续学习

固定的人类文本增长有限，但“生成更多文本”并不是唯一解。需要区分三种数据：

1. **合成文本**：模型生成更多样本；
2. **任务轨迹**：模型在可评价环境中尝试动作并获得结果；
3. **真实部署经验**：系统在客户任务中遇到状态、错误、修正和最终 outcome。

<!-- mse435:block
id: l06-data-boundary
type: figure
origin: course
asset: ../assets/l06/data-boundary.png
source: https://www.youtube.com/watch?v=LRGX-gTegVA
provenance: secondary-reconstruction-from-official-video
alt: 人类数据有限以后模型怎样继续获得经验
-->

![人类数据有限以后模型怎样继续获得经验](../assets/l06/data-boundary.png)

*图 3：课堂以“是否会用尽数据”为入口。真正稀缺的往往不是任意文本，而是难生成、难验证、来自现实世界的高判断数据。*

Silver 与 Sutton 的《Welcome to the Era of Experience》提出更长期的路线：Agent 持续行动、观察结果并从环境经验中学习。[^experience] 这在游戏和代码中比较清楚；在企业中，结果更慢、目标更多、环境持续变化，因此经验必须经过评价和归因，不能直接把每次用户操作变成训练信号。

## 企业首先要定义自己的“好”

同一份研究报告，JP Morgan 和 Goldman Sachs 可能对“好”的定义不同；同一个菜单抽取任务，也可能因商家、语言和字段要求而不同。通用 benchmark 无法替代企业自己的评价标准。

企业评价至少要回答：

- 任务分布是什么；
- 哪些错误最重要；
- 输出怎样被接受或修正；
- 真实结果何时出现；
- 谁有权判断；
- 改善是否值得额外成本和延迟。

DoorDash 菜单抽取案例说明了一条具体路径：人工修正不只用于补救当前输出，也可以形成错误样本和评价信号，系统围绕真实错误类型持续改善，而不是永远停留在“再改一下提示词”。

<!-- mse435:block
id: l06-enterprise-eval
type: figure-spec
status: design-required
origin: editor
-->

`企业任务 → 评价样本 → 错误类型 → 专门化/工具改进 → 重新部署 → 新结果`

## 什么数据真的会变成经验优势

客户数量和调用量只是潜在经验，不是数据飞轮本身。企业产品还常有明确限制：主流商业模型服务默认不把企业输入输出用于通用模型训练，数据可能留在私有环境，平台也未必看到最终业务结果。[^business-data]

<!-- mse435:block
id: l06-experience-advantage
type: user-insight
origin: user+external
-->

> **经验要形成长期优势，至少需要六个条件：**
>
> 高频任务、结果可观测、评价可靠、能够归因、具有合法使用权，并且经验能及时回到产品。如果经验还能跨用户复用，而竞争对手拿不到同类信号，才可能形成更强的数据/经验网络效应。

不同层掌握不同片段：推理平台更接近运行和故障，应用更接近任务与客户，系统记录平台掌握数据、身份和权限，最终业务结果可能发生在外部系统。谁拥有日志最多，不等于谁拥有完整学习权利。

## 专门化不只发生在模型参数里

企业专门化可以放在多个位置：

| 位置 | 适合解决什么 | 主要限制 |
|---|---|---|
| 模型参数 | 稳定、重复、需要内化的任务能力 | 训练成本、更新速度、灾难性遗忘 |
| 企业语境 / 记忆 | 当前状态、客户历史、项目背景 | 新鲜度、权限、检索质量 |
| 技能 / 工具 / 工作流 | 明确操作路径和外部系统调用 | 接口可靠性、异常处理 |
| 评价 / 验证 | 定义好坏、检查结果 | 评价成本、目标冲突 |
| 小型执行模型 | 低延迟、高频、成本敏感任务 | 能力边界和路由复杂度 |

<!-- mse435:block
id: l06-specialization-placement
type: user-insight
origin: user
-->

> **Weights / Context / Skill / Memory / Verifier / Runtime 的长期分配不能按 2026 年工程快照固化。**
>
> 前沿模型持续变强会把一部分能力重新吸收到基础模型；隐私、延迟、更新频率和任务稳定性又会把另一部分能力留在外部系统。长期更可能动态分配，而不是由单一层永久占有。

Yash 讨论通用协调模型与专门模型的组合，但课堂没有证明唯一长期架构。更可靠的做法是按任务频率、稳定性、可验证性、延迟和数据权限决定专门化位置。

## 真正的持续学习仍然很远

今天所谓 online improvement，通常是按天或按周收集数据，经过筛选、训练、评测和发布，再形成下一版本。它不是每次经验立即改变模型，更不是模型可以在开放环境中安全地自我更新。

持续学习困难来自：

- 新经验可能有噪声或恶意输入；
- 多个目标会相互冲突；
- 环境变化导致旧经验过期；
- 模型更新可能破坏此前能力；
- 企业需要审计、回滚和版本控制。

因此，现实产品可能长期把学习分布在外部记忆、语境、技能、评价和周期性训练里。即使基础模型参数更新较慢，系统仍然可以通过这些层快速适应。

## 新架构为什么很难替代 Transformer

一个新模型架构不只要在 benchmark 上更好，还要克服硬件、编译器、训练工具、推理服务、人才和已有模型资产的迁移成本。它通常需要：

- 在能力或效率上有足够大的优势；或
- 从 Transformer 明显不擅长、迁移成本又较低的任务切入。

这和 L2 的芯片平台问题类似：技术优点必须覆盖整个系统切换成本。

## 人在环中的角色需要拆开

“Human in the loop”不是一种单一资源。人可能承担：

- 生成示例和纠正错误；
- 评价质量；
- 提供授权；
- 接受风险；
- 对外承诺并承担责任。

模型能力提高后，数据标注和部分评价可能减少；授权、法律责任和组织问责则来自制度安排，不会自动随模型变强消失。

## 精选课堂问答

<!-- mse435:block
id: l06-qa-code-rl
type: qa
origin: course
time: 00:14:12-00:17:21
-->

### 为什么代码最早从强化学习中获得明显收益？

因为代码既有大量训练材料，又有编译器、测试和运行结果提供自动反馈。企业与现实世界通常缺少如此干净的判定器。

<!-- mse435:block
id: l06-qa-posttraining
type: qa
origin: course
time: 00:17:21-00:23:55
-->

### 企业为什么不直接重新训练一个基础模型？

预训练负责广泛知识，训练后优化负责行为和任务分布。企业更需要自己的评价、数据和流程，而不是复制整个预训练工程。

<!-- mse435:block
id: l06-qa-doordash
type: qa
origin: course
time: 00:23:55-00:29:17
-->

### DoorDash 的人工修正怎样变成改进信号？

修正记录了真实错误与正确结果；系统可以按错误类型建立评价集，再决定提示、工具、数据或训练后优化怎样改变。

<!-- mse435:block
id: l06-qa-continuous
type: qa
origin: course
time: 00:35:43-00:40:07
-->

### 生产系统里的持续学习现在有多“持续”？

通常仍是日或周级批量更新，而不是每项经验即时写入参数。外部记忆、评价和版本化部署承担了很多更快适应。

## 课前材料怎样进入这节课

Karpathy 的年度回顾用于解释可验证强化学习、锯齿状智能与 Agent 工程；Silver 与 Sutton 的《经验时代》则提供长期目标——让 Agent 通过行动与环境结果学习。正文把代码/游戏中的证据与开放世界外推分开，不把“经验时代”写成已经完成的工程事实。[^karpathy][^experience]

## 小结

企业 AI 的关键资产不一定是一套独立大模型。更常见的积累是任务评价、当前语境、工具接口、错误案例和真实结果之间的关系。

模型进步正在把瓶颈从“缺少知识”推向“怎样定义好、怎样获得可信经验、怎样安全更新”。专门化会分布在参数、记忆、技能、验证和运行时；真正持续学习仍需要解决评价、归因、权限和稳定性。企业需要积累的不是尽可能多的数据，而是能改善未来任务的有效经验。

## 来源

[^lecture]: Stanford Online, *Yash Patil (Applied Intelligence): Intelligence, Unlocking Enterprise Internal Knowledge*, official course date 2026-05-08, https://www.youtube.com/watch?v=LRGX-gTegVA
[^karpathy]: Andrej Karpathy, *2025 LLM Year in Review*, 2025-12-19, https://karpathy.bearblog.dev/year-in-review-2025/
[^experience]: David Silver and Richard S. Sutton, *Welcome to the Era of Experience*, 2025, https://storage.googleapis.com/deepmind-media/Era-of-Experience%20/The%20Era%20of%20Experience%20Paper.pdf
[^business-data]: OpenAI, *How your data is used to improve model performance*; Anthropic Privacy Center, *Is my data used for model training?*, https://openai.com/policies/how-your-data-is-used-to-improve-model-performance/ ; https://privacy.anthropic.com/en/articles/7996868-is-my-data-used-for-model-training
