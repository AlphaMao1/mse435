# ADR-002｜交互层使用 vanilla TypeScript 而非 Svelte island

状态：Accepted · 2026-08-27

## 背景

冻结架构规定：vanilla TypeScript 负责 disclosure / tabs / quick source / 轻量计算器；Svelte 5 island 只用于"复杂 stateful explainer"。P6 库存中唯一被标记为复杂交互基准的是 `l03-workload-location`。

## 决策

v1 全部交互（SourceQuick 弹层、脚注快速来源、workload-location 任务选择器、搜索页增强）以 vanilla TypeScript 实现：

- workload-location 的本质是**带条件解释的 tab 选择器**（4 个任务 × 能源/网络/状态三行说明 + 表格高亮），不构成需要组件框架的有状态模型；
- 增强仍完全遵守交互准入与降级规则：静态表格永远先在、`hidden` 服务端标记 + JS 移除、aria-pressed 状态、键盘可达、reduced-motion 安全；
- 不引入 @astrojs/svelte、svelte 及其运行时，普通页面的 framework JS 保持为 0 KB。

## 后果

- 完整计入 inline script 与传递 import 后，实测整站最重页面为 **4.42 KB gzip**，远低于 <10 KB 预算；
- 若未来出现真正需要局部复杂状态的 explainer（多参数联动计算器、拖拽比较等），按本 ADR 的边界重新启用 Svelte island 并单独写 ADR 说明体积理由（<60 KB gzip 预算不变）。
