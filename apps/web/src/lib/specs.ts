import type { FigureManifestEntry } from "@mse435/content-schema";

/* ------------------------------------------------------------------ */
/* Shared palette (mirrors design tokens)                              */
/* ------------------------------------------------------------------ */
const INK = "#171717";
const MUTED = "#655f57";
const LINE = "#b9b0a3";
const SOFT = "#efeae1";
const EVID = "#315f63";
const COURSE = "#8c1515";

export interface SpecVisual {
  title: string;
  desc: string;
  /** static svg/html content implementing the frozen figure contract */
  body: string;
}

/* ---------------------------- primitives --------------------------- */

function esc(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
}

/** horizontal (desktop) / wrapped (mobile) step chain, pure HTML+CSS */
function chainHtml(steps: { t: string; note?: string }[]): string {
  return (
    `<ol class="spec-chain" role="list">` +
    steps
      .map(
        (s) =>
          `<li><span class="sc-t">${esc(s.t)}</span>${
            s.note ? `<span class="sc-n">${esc(s.note)}</span>` : ""
          }</li>`,
      )
      .join("") +
    `</ol>`
  );
}

function arrow(x1: number, y: number, x2: number): string {
  const mx = (x1 + x2) / 2;
  return `<line x1="${x1}" y1="${y}" x2="${mx - 4}" y2="${y}" stroke="${LINE}" stroke-width="1.4"/><path d="M${mx},${y} l-5,-3 v6 z" fill="${LINE}"/>`;
}

/** rectangular node label box in an svg coordinate system */
function box(x: number, y: number, w: number, h: number, lines: string[], accent: string, sub?: string): string {
  const textY = y + h / 2 + (sub ? -2 : 5);
  return `
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="${SOFT}" stroke="${LINE}"/>
    <rect x="${x}" y="${y}" width="4" height="${h}" rx="2" fill="${accent}"/>
    ${lines.map((l, i) => `<text x="${x + 14}" y="${textY + i * 15}" font-size="13" fill="${INK}" font-weight="600">${esc(l)}</text>`).join("")}
    ${sub ? `<text x="${x + 14}" y="${y + h - 10}" font-size="11" fill="${MUTED}">${esc(sub)}</text>` : ""}
  `;
}

function svgWrap(w: number, h: number, inner: string, title: string, desc: string): string {
  return `<svg viewBox="0 0 ${w} ${h}" role="img" aria-labelledby="st-${slug(title)}" xmlns="http://www.w3.org/2000/svg" style="max-width:${w}px"><title id="st-${slug(title)}">${esc(title)}</title><desc id="sd-${slug(title)}">${esc(desc)}</desc>${inner}</svg>`;
}
function slug(s: string): string {
  return s.replace(/\W+/g, "").slice(0, 20);
}

/* ------------------------------------------------------------------ */
/* per-id implementations                                              */
/* ------------------------------------------------------------------ */

function tokenDataPath(): SpecVisual {
  const steps = [
    { t: "高带宽内存 HBM", note: "权重与 KV cache 常驻" },
    { t: "片上缓存 / 寄存器", note: "按需换入激活值" },
    { t: "计算单元", note: "矩阵乘 / 注意力" },
    { t: "芯片间互联", note: "张量与流水并行同步" },
    { t: "下一层计算 / 多芯片系统", note: "整机继续搬运" },
  ];
  return {
    title: "token 数据路径：从显存到计算单元再到芯片互联",
    desc: "链路图：高带宽内存提供权重与缓存，数据被换入片上缓存和寄存器，计算单元完成矩阵运算，再经芯片间互联进入下一层计算；瓶颈在搬运而非乘法本身。",
    body: chainHtml(steps),
  };
}

function enterpriseGap(): SpecVisual {
  const w = 960;
  const steps = [
    ["通用模型能力", "实验室基准"],
    ["企业语境", "真实数据、流程黑话"],
    ["流程与工具", "接入工作系统"],
    ["权限与责任", "谁可授权、出错谁负责"],
    ["真实业务结果", "可核算产出"],
  ];
  const bw = 160;
  const gap = 36;
  const x0 = 16;
  let inner = "";
  steps.forEach(([t, note], i) => {
    const x = x0 + i * (bw + gap);
    const accent = i === 4 ? EVID : LINE;
    inner += box(x, 30, bw, 58, [t], accent as string, note);
    if (i < steps.length - 1) inner += arrow(x + bw, 59, x + bw + gap);
  });
  // attenuation wedge
  inner += `<path d="M${x0},${112} L${x0 + 4 * (bw + gap)},104 L${x0 + 4 * (bw + gap)},120 Z" fill="${SOFT}" opacity=".001"/>`;
  return {
    title: "企业生产率断层：从模型能力到业务结果之间还有四道环节",
    desc: "流程图：通用模型能力经过企业语境、流程与工具、权限与责任三道转换，才变成真实业务结果；只把第一项变强，整体改进有限。",
    body: svgWrap(w, 128, inner, "企业生产率断层", "通用模型能力 → 企业语境 → 流程与工具 → 权限与责任 → 真实业务结果"),
  };
}

function agentTaskGraph(): SpecVisual {
  const w = 980;
  let inner = "";
  // center cycle: model ⇄ tools
  const cx = 300;
  inner += box(cx - 90, 26, 180, 54, ["模型判断"], EVID, "计划、生成参数");
  inner += box(cx - 130, 150, 260, 58, ["搜索 / 数据库", "CPU 或虚拟机执行"], LINE, "外部世界");
  inner += arrow(cx - 40, 80);
  void 0;
  // vertical arrows both ways
  inner += `<line x1="${cx - 40}" y1="82" x2="${cx - 40}" y2="146" stroke="${LINE}" stroke-width="1.4"/><path d="M${cx - 40},148 l-4,-6 h8 z" fill="${LINE}"/>`;
  inner += `<line x1="${cx + 40}" y1="148" x2="${cx + 40}" y2="84" stroke="${LINE}" stroke-width="1.4"/><path d="M${cx + 40},82 l-4,6 h8 z" fill="${LINE}"/>`;
  inner += box(520, 44, 200, 56, ["读取结果", "再次调用模型"], LINE);
  inner += `<line x1="${cx + 92}" y1="53" x2="514" y2="63" stroke="${LINE}" stroke-width="1.4"/><path d="M516,64 l-8,-2 4,-7 z" fill="${LINE}"/>`;
  inner += box(520, 150, 200, 56, ["工具 / API 调用"], LINE);
  inner += `<line x1="396" y1="176" x2="512" y2="178" stroke="${LINE}" stroke-width="1.4"/><path d="M516,178 l-8,-4 v8 z" fill="${LINE}"/>`;
  inner += box(770, 96, 190, 62, ["验证或重试"], COURSE, "结果合格才进入下一步");
  inner += `<line x1="722" y1="72" x2="762" y2="116" stroke="${LINE}" stroke-width="1.4"/><path d="M764,118 l-8,-1 3,-7 z" fill="${LINE}"/>`;
  inner += `<line x1="866" y1="162" x2="330" y2="210" stroke="${COURSE}" stroke-dasharray="5 4" stroke-width="1.4"/><text x="600" y="212" font-size="12" fill="${COURSE}">重试循环：Agent 的成本长尾所在</text>`;
  return {
    title: "一次 Agent 任务：模型与外部系统的多次往返",
    desc: "流程图：模型判断后调用搜索、数据库或在 CPU/虚拟机中执行操作，读取结果再次调用模型；工具与 API 完成动作，最后验证或重试。Agent 的成本来自整条链的往返。",
    body: svgWrap(w, 236, inner, "Agent 任务回路", "模型判断 → 搜索/数据库/CPU 执行 → 读结果 → 再调用 → 工具/API → 验证或重试"),
  };
}

function ttft(): SpecVisual {
  const w = 960;
  const seg = [
    ["网络往返", 90],
    ["排队与路由", 130],
    ["输入处理 prefill", 240],
    ["首 token", 70],
    ["逐字生成 decode", 340],
  ] as const;
  let x = 20;
  let inner = "";
  const y = 46;
  seg.forEach(([t, wd], i) => {
    const isT = t === "首 token";
    inner += `<rect x="${x}" y="${y}" width="${wd}" height="34" rx="4" fill="${isT ? EVID : i < 2 ? SOFT : "#e2ece9"}" stroke="${LINE}"/>`;
    inner += `<text x="${x + wd / 2}" y="${y + 21}" text-anchor="middle" font-size="12" fill="${isT ? "#fff" : INK}" font-weight="${isT ? 700 : 500}">${esc(t)}</text>`;
    x += wd + 8;
  });
  inner += `<line x1="20" y1="86" x2="${x}" y2="86" stroke="${MUTED}" stroke-width="1"/>`;
  const ttftX = 20 + 90 + 8 + 130 + 8 + 240;
  inner += `<line x1="${ttftX}" y1="94" x2="${ttftX}" y2="110" stroke="${EVID}"/><text x="${ttftX}" y="126" font-size="12" fill="${EVID}" font-weight="700">TTFT｜用户感知到的首字延迟</text>`;
  inner += `<text x="20" y="150" font-size="12" fill="${MUTED}">prefill 与 decode 的计算形态不同；本图为概念分解，未标注具体毫秒值。</text>`;
  return {
    title: "一次推理请求的时间去哪了",
    desc: "示意时间轴：网络往返、排队与路由之后进入输入处理 prefill，随后输出首 token，其余时间为逐字生成。首字延迟由前三段共同决定。",
    body: svgWrap(w, 156, inner, "TTFT 分解", "网络 → 排队 → prefill → 首 token → 逐字生成"),
  };
}

function computeArr(): SpecVisual {
  const w = 900;
  let inner = "";
  const baseY = 170;
  inner += `<line x1="60" y1="${baseY}" x2="850" y2="${baseY}" stroke="${LINE}"/>`;
  inner += `<line x1="60" y1="${baseY}" x2="60" y2="24" stroke="${LINE}"/>`;
  // two rising curves
  inner += `<path d="M70,158 C220,150 320,138 420,118 C520,98 640,74 840,42" fill="none" stroke="${INK}" stroke-width="2.2"/>`;
  inner += `<path d="M70,166 C240,162 360,152 460,136 C580,118 700,96 840,64" fill="none" stroke="${EVID}" stroke-width="2.2" stroke-dasharray="7 5"/>`;
  inner += `<text x="92" y="46" font-size="13" fill="${INK}" font-weight="700">可用算力容量</text>`;
  inner += `<text x="300" y="140" font-size="13" fill="${EVID}" font-weight="700">年化收入 ARR</text>`;
  inner += `<text x="430" y="196" font-size="12" fill="${MUTED}">课堂展示为两条同步上升曲线（示意，非等比数值）</text>`;
  // callouts
  inner += `<rect x="88" y="52" width="290" height="44" rx="6" fill="${SOFT}" stroke="${LINE}"/><text x="102" y="70" font-size="12.5" font-weight="700" fill="${INK}">可以读出：供给约束下，更多算力</text><text x="102" y="87" font-size="12.5" font-weight="700" fill="${INK}">同时释放研究与产品能力</text>`;
  inner += `<rect x="480" y="34" width="352" height="44" rx="6" fill="#fff" stroke="${COURSE}"/><text x="494" y="52" font-size="12.5" font-weight="700" fill="${COURSE}">不能读出：固定公式「收入 = 算力 × 常数」。</text><text x="494" y="69" font-size="12" fill="${COURSE}">利用率、模型质量、需求与价格都会改变关系</text>`;
  return {
    title: "OpenAI 历史算力容量与 ARR 同步增长（课堂示意图重建）",
    desc: "概念曲线：算力容量与年化收入在供给受限阶段同步上升。图形只能说明同步关系与释放机制，不能推出固定的收入-算力换算公式。",
    body: svgWrap(w, 214, inner, "算力与ARR同步增长示意", "两条同步上升的曲线，附相关性不等于因果性的说明"),
  };
}

function enterpriseEval(): SpecVisual {
  const w = 940;
  const labels = [
    "企业任务与评价样本",
    "错误类型分析",
    "专门化 / 工具改进",
    "重新部署",
    "新结果 ↔ 新评价",
  ];
  let inner = "";
  const bw = 168;
  const bh = 54;
  const xs = [18, 226, 434, 642, 720];
  labels.forEach((t, i) => {
    inner += box(xs[i], 66, bw, bh, [t], i === 4 ? EVID : LINE);
  });
  arrow(xs[0] + bw, 93, xs[1]);
  arrow(xs[1] + bw, 93, xs[2]);
  arrow(xs[2] + bw, 93, xs[3]);
  inner += `<line x1="${xs[3] + bw / 2}" y1="122" x2="${xs[3] + bw / 2}" y2="152" stroke="${LINE}"/><text x="${xs[3] + bw / 2 + 8}" y="149" font-size="12" fill="${MUTED}">上线运行</text>`;
  inner += `<line x1="${xs[3] + bw / 2}" y1="152" x2="${xs[4] + bw / 2}" y2="152" stroke="${LINE}" /><line x1="${xs[4] + bw / 2}" y1="152" x2="${xs[4] + bw / 2}" y2="124" stroke="${LINE}"/><path d="M${xs[4] + bw / 2},122 l-4,7 h8 z" fill="${LINE}"/>`;
  // feedback arc back to evaluation samples
  inner += `<path d="M${xs[4]},93 C ${xs[4] - 40},20 ${xs[1] - 40},20 ${xs[0] + bw},62" fill="none" stroke="${EVID}" stroke-dasharray="5 4" marker-end="url(#arw)"/>`;
  inner += `<defs><marker id="arw" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L8,4 L0,8 z" fill="${EVID}"/></marker></defs>`;
  inner += `<text x="330" y="34" font-size="12.5" fill="${EVID}" font-weight="600">线上新错误回流为下一轮评价样本——这是企业内部的评价闭环，不是通用大理论</text>`;
  return {
    title: "企业评价驱动的专门化闭环",
    desc: "过程图：以企业任务与评价样本出发，分析错误类型并做专门化或工具改进，重新部署得到新结果；新错误回到评价样本形成闭环。",
    body: svgWrap(w, 172, inner, "企业评价闭环", "任务与评价 → 错误类型 → 改进 → 部署 → 新结果，误差回流"),
  };
}

function evalPosttrainDeploy(): SpecVisual {
  const w = 940;
  let inner = "";
  const steps = [
    ["客户任务与评价", "客户掌握真相"],
    ["数据 / 错误样本", "脱敏与边界"],
    ["训练后优化", "平台执行"],
    ["部署到推理平台", "版本与监控"],
    ["线上结果", "回流评价"],
  ];
  const bw = 158;
  const bh = 56;
  steps.forEach(([t, note], i) => {
    const x = 16 + i * (bw + 34);
    const accent = i === 2 || i === 3 ? EVID : LINE;
    inner += box(x, 58, bw, bh, [t], accent, note);
    if (i < steps.length - 1) arrow(x + bw, 86, x + bw + 34);
  });
  // trust boundary frame around steps 3-4
  inner += `<rect x="${16 + 2 * (bw + 34) - 10}" y="44" width="${bw * 2 + 34 + 12}" height="84" rx="8" fill="none" stroke="${EVID}" stroke-dasharray="6 4"/>`;
  inner += `<text x="${16 + 2 * (bw + 34)}" y="146" font-size="12" fill="${EVID}" font-weight="600">平台执行边界：数据可以留在客户私有环境</text>`;
  inner += `<line x1="${16 + 4 * (bw + 34) + bw}" y1="116" x2="${16 + 4 * (bw + 34) + bw + 12}" y2="140" stroke="${LINE}"/>`;
  inner += `<path d="M${16 + (bw + 34) + bw / 2},114 C ${16 + (bw + 34) + bw / 2},176 ${16 + bw / 2},176 ${16 + bw / 2},120" fill="none" stroke="${EVID}" stroke-dasharray="5 4" marker-end="url(#arw2)"/>`;
  inner += `<text x="${16 + bw / 2 - 4}" y="188" font-size="12" fill="${EVID}">新错误与新样本回到客户端评价</text>`;
  inner += `<defs><marker id="arw2" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L8,4 L0,8 z" fill="${EVID}"/></marker></defs>`;
  return {
    title: "Baseten 模式：客户评价驱动的训练后优化与部署",
    desc: "过程图：客户任务与评价产生数据和错误样本，平台在其私有边界内完成训练后优化并部署到推理平台，线上结果回流给客户新一轮评价。",
    body: svgWrap(w, 198, inner, "评价-优化-部署过程", "客户评价 → 样本 → 训练后优化 → 部署 → 结果回流"),
  };
}

function softwareLayers(): SpecVisual {
  /* Keep every canonical cell verbatim: zero-loss applies to figure visuals
     too — the visual treatment is styling, not rewriting. */
  const rows = [
    ["展示、表单、短期演示", "很快", "用户研究、可靠交互、品牌一致性"],
    ["常规后端、数据表、工作流", "快速进入生成范围", "正确业务规则、异常处理"],
    ["历史数据与跨系统集成", "可大量辅助", "既有状态、迁移和责任边界"],
    ["身份、权限、安全、审计", "可生成配置", "授权、风险、合规和问责"],
    ["长期运行与系统记录", "部分自动化", "真实性、可恢复性、持续维护"],
  ];
  const body = rows
    .map(
      ([layer, speed, hard]) => `
      <tr>
        <td data-th="软件层">${esc(layer)}</td>
        <td data-th="当前生成速度"><span class="badge">${esc(speed)}</span></td>
        <td data-th="仍然困难的部分">${esc(hard)}</td>
      </tr>`,
    )
    .join("");
  const html = `<div class="table-scroll" tabindex="0" role="region" aria-label="软件层比较表（可左右滚动）"><table class="spec-table">
      <thead><tr><th scope="col">软件层</th><th scope="col">当前生成速度</th><th scope="col">仍然困难的部分</th></tr></thead>
      <tbody>${body}</tbody></table></div>`;
  return {
    title: "AI 生成软件的速度分层：影响自表层向治理层递减",
    desc: "分层表：展示层生成最快；常规后端快速进入生成范围；跨系统集成可大量辅助但状态迁移困难；身份权限安全可生成配置但问责困难；长期运行与系统记录仍以人与流程为主。",
    body: html,
  };
}

function moduleSelection(): SpecVisual {
  const w = 900;
  let inner = "";
  const paths = [
    ["训练先验", "模型本来就熟悉"],
    ["实时召回", "检索可见、被引用"],
    ["接口可理解", "协议清晰、易试错"],
    ["运行验证", "结果可核对、可回滚"],
  ];
  paths.forEach(([t, n], i) => {
    const y = 22 + i * 44;
    inner += box(24, y, 250, 38, [t], LINE, undefined);
    inner += `<text x="288" y="${y + 24}" font-size="11.5" fill="${MUTED}">${esc(n)}</text>`;
    inner += `<line x1="276" y1="${y + 19}" x2="560" y2="97" stroke="${LINE}" stroke-width="1" opacity=".7"/>`;
  });
  inner += box(572, 74, 216, 48, ["更高的复用概率"], EVID, "四条路径都可叠加");
  return {
    title: "模块被 Agent 选中的四条路径",
    desc: "结构图：一个模块通过训练先验、实时召回、接口可理解、运行验证四条路径提高被选中的概率，路径可以叠加。",
    body: svgWrap(w, 210, inner, "模块选择四路径", "训练先验 / 搜索可见 / 接口理解 / 运行验证 → 更高复用概率"),
  };
}

function drugChain(): SpecVisual {
  const stages = [
    { t: "理解疾病", n: "机制研究" },
    { t: "选择靶点", n: "与疾病相关的分子目标" },
    { t: "选择药物类型", n: "抗体 / 小分子 …" },
    { t: "设计分子", n: "AI 当前最活跃处" },
    { t: "实验优化", n: "结合、功能、可制造" },
    { t: "候选药", n: "进入正式开发" },
    { t: "非临床开发", n: "安全与工艺" },
    { t: "人体试验", n: "临床 I–III 期" },
    { t: "审批与生产", n: "监管上市" },
  ];
  const items = stages
    .map(
      (s, i) =>
        `<li class="dc-stage dc-${i >= 6 ? "late" : ""}"><span class="dc-num">${i + 1}</span><div><span class="sc-t">${esc(s.t)}</span><span class="sc-n">${esc(s.n)}</span></div></li>`,
    )
    .join("");
  const html = `<div class="drug-chain">
    <ol role="list">${items}</ol>
    <p class="dc-note">传统基线：从想法到获批药物往往需要 <strong>10–15 年</strong>。AI 目前主要加速第 1–5 步；第 6 步之后的临床与审批仍是物理时间和人体安全决定的。</p></div>`;
  return {
    title: "药物研发链条：从理解疾病到审批上市",
    desc: "九阶段流程图：理解疾病、选择靶点、选择药物类型、设计分子、实验优化、候选药、非临床开发、人体试验、审批与生产，传统基线 10–15 年。",
    body: html,
  };
}

function twoRoutes(): SpecVisual {
  const html = `<div class="two-routes">
    <section class="route">
      <h4><span class="route-chip route-chai">路线一</span>Chai：专业分子设计平台</h4>
      <dl>
        <dt>输入</dt><dd>靶点结构、表位和分子约束</dd>
        <dt>AI 主要作用</dt><dd>直接生成候选分子</dd>
        <dt>输出</dt><dd>少量待实验验证的分子</dd>
      </dl>
    </section>
    <section class="route">
      <h4><span class="route-chip route-anthro">路线二</span>Anthropic：通用科研 Agent</h4>
      <dl>
        <dt>输入</dt><dd>科研问题、论文、数据、工具和流程</dd>
        <dt>AI 主要作用</dt><dd>组织完整研究工作并调用专业模型</dd>
        <dt>输出</dt><dd>分析、实验方案和下一步行动</dd>
      </dl>
    </section>
  </div>`;
  const fallback = `<details class="data-fallback"><summary>查看对照表</summary><div class="table-scroll" tabindex="0" role="region" aria-label="两条路线对照表（可左右滚动）"><table>
    <thead><tr><th scope="col">路线</th><th scope="col">输入</th><th scope="col">AI 主要作用</th><th scope="col">输出</th></tr></thead>
    <tbody>
      <tr><td>Chai：专业分子设计</td><td>靶点结构、表位和分子约束</td><td>直接生成候选分子</td><td>少量待实验验证的分子</td></tr>
      <tr><td>Anthropic：通用科研 Agent</td><td>科研问题、论文、数据、工具和流程</td><td>组织完整研究工作并调用专业模型</td><td>分析、实验方案和下一步行动</td></tr>
    </tbody></table></div></details>`;
  return {
    title: "生命科学中的两条 AI 路线对照",
    desc: "对照表：Chai 直接生成候选分子，输出待验证分子；Anthropic 组织完整科研过程并调用专业模型，输出分析与行动方案。两条路线互补而不互斥。",
    body: html + fallback,
  };
}

function chai2Evidence(): SpecVisual {
  /* denominators must stay visually separate:
     26/52 target-level ≈ 50% · design-level rates are out of ~all designs */
  const bars = [
    { label: "VHH 纳米抗体格式", v: 20.0 },
    { label: "所有设计平均", v: 15.5 },
    { label: "scFv 单链片段格式", v: 13.7 },
  ];
  const W = 820;
  const chartH = 60 + bars.length * 44 + 54;
  let inner = "";
  bars.forEach((b, i) => {
    const y = 46 + i * 44;
    const wpx = (b.v / 25) * 560; // 25% scale headroom
    inner += `<text x="8" y="${y + 18}" font-size="12.5" fill="${INK}">${esc(b.label)}</text>`;
    inner += `<rect x="228" y="${y}" width="560" height="24" rx="4" fill="${SOFT}"/>`;
    inner += `<rect x="228" y="${y}" width="${wpx.toFixed(1)}" height="24" rx="4" fill="${i === 1 ? EVID : "#5d8a8f"}"/>`;
    inner += `<text x="${(232 + wpx).toFixed(1)}" y="${y + 17}" font-size="12" font-weight="700" fill="${i === 1 ? EVID : MUTED}">${b.v.toFixed(1)}%</text>`;
  });
  inner += `<text x="228" y="30" font-size="11" fill="${MUTED}">分母二：该 format 下被测试的全部候选设计</text>`;
  inner += `<g><rect x="228" y="${chartH - 50}" width="292" height="38" rx="6" fill="#fff" stroke="${LINE}"/><text x="242" y="${chartH - 27}" font-size="13" fill="${INK}"><tspan font-weight="800" font-size="16">26 / 52</tspan> 个靶点 ≥1 结合分子</text></g>`;
  inner += `<text x="532" y="${chartH - 27}" font-size="11.5" fill="${MUTED}">分母一：52 个靶点（target-level）</text>`;
  const svg = svgWrap(W, chartH, inner, "Chai-2 命中率：两个不同分母", "靶点级成功率 26/52；设计级平均命中率 15.5%，其中 VHH 20.0%，scFv 13.7%，设计到湿实验少于两周");
  const tableHtml = `<details class="data-fallback"><summary>查看数据表</summary><div class="table-scroll" tabindex="0" role="region" aria-label="Chai-2 数据表（可左右滚动）"><table><thead><tr><th scope="col">Chai-2 抗体实验</th><th scope="col">结果</th></tr></thead><tbody>
    <tr><td>目标数量</td><td>52</td></tr>
    <tr><td>每目标/格式测试候选</td><td>不超过 20</td></tr>
    <tr><td>至少获得一个结合分子的目标</td><td>26 / 52</td></tr>
    <tr><td>所有抗体设计的平均结合命中率</td><td>15.5%</td></tr>
    <tr><td>VHH 命中率</td><td>20.0%</td></tr>
    <tr><td>scFv 命中率</td><td>13.7%</td></tr>
    <tr><td>设计到湿实验结果</td><td>少于两周</td></tr>
  </tbody></table></div></details>`;
  return { title: "Chai-2 抗体实验证据", desc: svgReplaceDesc(svg), body: svg + tableHtml };
}
function svgReplaceDesc(_s: string): string {
  return "Chai-2 实验条形图：26/52 个靶点至少一个结合分子；各 format 设计级命中率 VHH 20%、平均 15.5%、scFv 13.7%。";
}

function workloadLocation(): SpecVisual {
  /* Stage explainer. Static state = the full comparison table (no-JS safe).
     The enhancement adds a task selector bound by vanilla JS at runtime. */
  const html = `<div class="wl-explainer">
    <p class="wl-static-takeaway">任务越依赖延迟与动态状态，位置越受约束：训练可远、批处理可挑便宜电、在线推理要近、频繁读写状态的 Agent 最受束缚。</p>
    <div class="wl-controls" role="group" aria-label="选择一种计算任务类型" hidden>
      <button type="button" class="wl-btn" data-wl="training" aria-pressed="false">大规模训练</button>
      <button type="button" class="wl-btn" data-wl="batch" aria-pressed="false">批处理 / 评测</button>
      <button type="button" class="wl-btn" data-wl="inference" aria-pressed="false">在线推理</button>
      <button type="button" class="wl-btn" data-wl="agent" aria-pressed="false">调工具的 Agent</button>
    </div>
    <noscript><p class="wl-noscript-hint">下方表格即完整内容。</p></noscript>
    <div class="table-scroll" tabindex="0" role="region" aria-label="任务位置比较表（可左右滚动）"><table class="spec-table wl-table">
      <thead><tr><th scope="col">任务类型</th><th scope="col">对位置的容忍度</th><th scope="col">主要原因</th></tr></thead>
      <tbody>
        <tr data-wl-row="training"><td>大规模训练</td><td>中等</td><td>数据可提前搬运，但单个训练任务需要紧密同步，不能任意跨远距离站点拆分</td></tr>
        <tr data-wl-row="batch"><td>批处理、评测、后台任务</td><td>较高</td><td>对实时响应不敏感，可以错峰或靠近廉价能源</td></tr>
        <tr data-wl-row="inference"><td>在线推理</td><td>较低</td><td>用户延迟、排队与容量共同影响体验</td></tr>
        <tr data-wl-row="agent"><td>频繁调用数据库和工具的 Agent</td><td>更低</td><td>任务持续读取动态状态，位置更受数据与系统接口约束</td></tr>
      </tbody>
    </table></div>
    <div class="wl-panel" hidden aria-live="polite"></div>
  </div>`;
  return {
    title: "什么任务适合搬到能源旁边",
    desc: "比较表加交互选择器：训练、批处理、在线推理与 Agent 任务对能源位置、网络延迟和数据状态的容忍度依次降低。",
    body: html,
  };
}

/* ------------------------------------------------------------------ */

export function renderSpec(id: string): SpecVisual | null {
  switch (id) {
    case "l02-token-data-path":
      return tokenDataPath();
    case "l04-enterprise-gap":
      return enterpriseGap();
    case "l05-compute-arr":
      return computeArr();
    case "l05-agent-task-graph":
      return agentTaskGraph();
    case "l05-ttft":
      return ttft();
    case "l06-enterprise-eval":
      return enterpriseEval();
    case "l07-eval-posttrain-deploy":
      return evalPosttrainDeploy();
    case "l08-software-layers":
      return softwareLayers();
    case "l08-module-selection":
      return moduleSelection();
    case "l09-drug-development-chain":
      return drugChain();
    case "l09-two-routes":
      return twoRoutes();
    case "l09-chai2-evidence":
      return chai2Evidence();
    case "l03-workload-location":
      return workloadLocation();
    default:
      return null;
  }
}

/* figure-manifest helper reused by compiler consumers */
export function manifestImplementation(id: string): FigureManifestEntry["implementation"] {
  if (id === "l03-workload-location") return "explainer-enhanced";
  if (["l09-chai2-evidence", "l05-compute-arr"].includes(id)) return "editorial-static-svg";
  return "html-diagram";
}
