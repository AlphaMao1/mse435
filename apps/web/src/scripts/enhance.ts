export {};
import { sitePath } from "../lib/paths";

/* MSE435 progressive enhancement
   - adds .js flag (controls revealed only when JS runs)
   - SourceQuick popover (desktop) / bottom sheet (mobile)
   - l03 workload-location explainer enhancement
   No framework runtime; total target <10 KB gzip across both scripts. */

document.documentElement.classList.add("js");

/* ------------------------------------------------------------------ */
/* 1. Source registry (lazy, cached)                                   */
/* ------------------------------------------------------------------ */

interface SLite {
  id: string;
  url: string;
  sourceType: string;
  title?: string;
  publisher?: string;
  publishedDate?: string;
  timeRanges: string[];
}
let sourcesPromise: Promise<Map<string, SLite>> | null = null;

const TYPE_ZH: Record<string, string> = {
  "official-video": "官方录像",
  "official-materials": "官方材料",
  "course-site": "课程页面",
  "assigned-reading": "指定阅读",
  "external-research": "延伸研究",
  "footnote-source": "引用来源",
};

function getSources(): Promise<Map<string, SLite>> {
  if (!sourcesPromise) {
    sourcesPromise = fetch(sitePath("/data/source-registry.json"))
      .then((r) => r.json())
      .then((j: { sources: SLite[] }) => new Map(j.sources.map((s) => [s.id, s])));
  }
  return sourcesPromise;
}

/* ------------------------------------------------------------------ */
/* 2. Popover / sheet                                                  */
/* ------------------------------------------------------------------ */

let panel: HTMLDivElement | null = null;
let backdrop: HTMLDivElement | null = null;
let lastTrigger: HTMLElement | null = null;

function closePanel(): void {
  panel?.remove();
  panel = null;
  backdrop?.remove();
  backdrop = null;
  if (lastTrigger) {
    lastTrigger.focus();
    lastTrigger = null;
  }
}

function showSource(trigger: HTMLElement): void {
  const id = trigger.getAttribute("data-source-id") ?? "";
  const time = trigger.getAttribute("data-time");
  closePanel();
  lastTrigger = trigger;
  backdrop = document.createElement("div");
  backdrop.className = "sq-backdrop";
  document.body.appendChild(backdrop);
  panel = document.createElement("div");
  panel.className = "sq-panel";
  panel.setAttribute("role", "dialog");
  panel.setAttribute("aria-label", "来源预览");
  panel.innerHTML =
    '<p class="sq-type">' +
    (time ? `课堂时间 ${escapeHtml(time)} · ` : "") +
    "</p><p class='meta-line'>加载来源…</p>";
  positionPanel(trigger);
  document.body.appendChild(panel);

  // dismiss interactions
  backdrop.addEventListener("click", closePanel);
  const onKey = (e: KeyboardEvent) => {
    if (e.key === "Escape") {
      e.preventDefault();
      closePanel();
      window.removeEventListener("keydown", onKey);
    }
  };
  window.addEventListener("keydown", onKey);

  void getSources().then((map) => {
    if (!panel) return;
    const s = map.get(id);
    if (!s) {
      panel.querySelector(".meta-line")!.textContent = "未找到来源记录。";
      return;
    }
    const t = TYPE_ZH[s.sourceType] ?? s.sourceType;
    panel.innerHTML =
      `<p class="sq-type">${t}</p>` +
      `<p class="sq-title">${escapeHtml(s.title ?? s.url)}</p>` +
      `<p class="sq-meta">${[s.publisher, s.publishedDate]
        .filter((value): value is string => Boolean(value))
        .map(escapeHtml)
        .join(" · ")}${
        s.timeRanges.length ? "<br/>课堂时间：" + escapeHtml(s.timeRanges.join("、")) : ""
      }</p>` +
      `<p class="sq-actions"><a href="${sitePath(`/source/${s.id}/`)}">查看完整来源页 ↗</a>${
        s.url ? `<a href="${escapeAttr(s.url)}" target="_blank" rel="noopener noreferrer">原始链接 ↗</a>` : ""
      }</p>`;
    positionPanel(lastTrigger ?? trigger);
  });
}

function escapeHtml(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
}
function escapeAttr(s: string): string {
  return escapeHtml(s);
}

function isMobile(): boolean {
  return window.matchMedia("(max-width: 767px)").matches;
}

function positionPanel(trigger: HTMLElement): void {
  if (!panel) return;
  if (isMobile()) {
    Object.assign(panel.style, {
      left: "12px",
      right: "12px",
      bottom: "10px",
      top: "",
      width: "",
    } satisfies Partial<CSSStyleDeclaration>);
    return;
  }
  const r = trigger.getBoundingClientRect();
  const w = Math.min(430, window.innerWidth - 36);
  let left = r.left + window.scrollX - 20;
  left = Math.max(18, Math.min(left, window.scrollX + window.innerWidth - w - 18));
  let top = r.bottom + window.scrollY + 10;
  const maybeBottom = top - window.scrollY + 220 > window.innerHeight;
  if (maybeBottom && r.top - window.scrollY > 260) {
    top = r.top + window.scrollY - 230;
  }
  panel.style.left = `${left}px`;
  panel.style.top = `${top}px`;
  panel.style.right = "";
  panel.style.bottom = "";
  panel.style.width = `${w}px`;
}

document.addEventListener("click", (e) => {
  const t = e.target as HTMLElement | null;
  const el = t?.closest<HTMLElement>(".source-hook");
  if (el) {
    e.preventDefault();
    showSource(el);
    return;
  }
  // clicks on panel content or on a trigger itself must not dismiss
  if (panel && t && !t.closest(".sq-panel") && !t.closest(".source-hook") && !t.closest(".fn-hook")) {
    closePanel();
  }
});
document.addEventListener("keydown", (e) => {
  const t = e.target as HTMLElement | null;
  if (!t) return;
  if (
    (t.classList.contains("source-hook") || t.classList.contains("fn-hook")) &&
    (e.key === "Enter" || e.key === " ")
  ) {
    e.preventDefault();
    showSource(t);
  }
});
// footnote superscripts upgrade from bare anchor jump to quick source panel
const FN_MAP: Record<string, string[]> = (() => {
  try {
    const el = document.getElementById("mse-fnmap");
    return el ? (JSON.parse(el.textContent ?? "{}") as Record<string, string[]>) : {};
  } catch (error) {
    console.warn("Footnote source map is invalid; native footnote links remain active.", error);
    return {};
  }
})();

function footnoteHook(a: HTMLAnchorElement): void {
  const label = a.getAttribute("data-fn") ?? "";
  const ids = FN_MAP[label] ?? [];
  if (!ids.length) return; // keep native anchor behavior
  a.setAttribute("data-source-id", ids[0]);
  a.addEventListener("click", (ev) => {
    ev.preventDefault();
    showSource(a);
  });
}
document.querySelectorAll<HTMLAnchorElement>("sup.footnote-ref a.fn-hook").forEach(footnoteHook);


/* ------------------------------------------------------------------ */
/* 3. Workload-location explainer (l03)                                */
/* ------------------------------------------------------------------ */

const WL_COPY: Record<string, { energy: string; network: string; state: string }> = {
  training: {
    energy: "对电力规模最贪婪，可以在能源便宜处运行",
    network: "单任务需要极高内部带宽与紧密同步",
    state: "数据集可提前搬运，检查点可恢复",
  },
  batch: {
    energy: "最容易错峰，跟着廉价电走",
    network: "无实时约束，可以排队",
    state: "输入输出都是文件，随时可中断",
  },
  inference: {
    energy: "跟随用户需求曲线，难以全迁到偏远电侧",
    network: "首字延迟直接进入体验",
    state: "会话状态短，但容量必须贴近用户",
  },
  agent: {
    energy: "位置被数据与服务接口拉住",
    network: "每次工具往返都会叠加延迟",
    state: "持续读写数据库与现实服务状态",
  },
};

for (const rootEl of document.querySelectorAll<HTMLElement>(".wl-explainer")) {
  const controls = rootEl.querySelector<HTMLElement>(".wl-controls");
  const rows = rootEl.querySelectorAll<HTMLElement>("[data-wl-row]");
  const out = rootEl.querySelector<HTMLElement>(".wl-panel");
  const take = rootEl.querySelector<HTMLElement>(".wl-static-takeaway");
  if (!controls || !rows.length || !out) continue;
  controls.hidden = false; // JS available → reveal the enhancement layer
  for (const btn of controls.querySelectorAll<HTMLButtonElement>(".wl-btn")) {
    btn.addEventListener("click", () => {
      const key = btn.dataset.wl!;
      const active = btn.getAttribute("aria-pressed") === "true";
      controls.querySelectorAll(".wl-btn").forEach((b) => b.setAttribute("aria-pressed", "false"));
      rows.forEach((r) => {
        r.removeAttribute("data-active");
        r.removeAttribute("data-dim");
      });
      if (active) {
        out.hidden = true;
        if (take) take.hidden = false;
        return;
      }
      btn.setAttribute("aria-pressed", "true");
      rows.forEach((r) => {
        if (r.dataset.wlRow === key) r.setAttribute("data-active", "true");
        else r.setAttribute("data-dim", "true");
      });
      const c = WL_COPY[key];
      const rowLabel =
        Array.from(rows).find((r) => r.dataset.wlRow === key)?.querySelector("td")?.textContent ?? key;
      if (out && c) {
        out.hidden = false;
        out.innerHTML = `<strong>${escapeHtml(rowLabel)}</strong><ul style="margin:8px 0 0;padding-left:1.3em;">` +
          `<li>能源：${c.energy}</li><li>网络：${c.network}</li><li>状态：${c.state}</li></ul>`;
      }
      if (take) take.hidden = true;
    });
  }
}


/* ------------------------------------------------------------------ */
/* 4. Original-image viewer (Figure Focus, lightweight)                */
/* ------------------------------------------------------------------ */

let lb: HTMLDialogElement | null = null;
let lbTrigger: HTMLElement | null = null;

function ensureLightbox(): HTMLDialogElement {
  if (lb) return lb;
  lb = document.createElement("dialog");
  lb.className = "fig-lightbox";
  lb.innerHTML =
    '<div class="lb-bar">' +
    '<span class="lb-title" role="heading" aria-level="2"></span>' +
    '<span><button class="lb-close" type="button">关闭 Esc</button>' +
    '<a class="lb-open" target="_blank" rel="noopener noreferrer">在新窗口打开原图 ↗</a></span>' +
    "</div>" +
    '<div class="lb-scroll"><img alt="" draggable="false" /></div>';
  document.body.appendChild(lb);
  const close = () => {
    if (lb?.open) lb.close();
    lbTrigger?.focus();
  };
  lb.querySelector(".lb-close")!.addEventListener("click", close);
  lb.addEventListener("click", (e) => {
    if ((e.target as HTMLElement).classList.contains("lb-scroll")) close();
  });
  lb.addEventListener("cancel", (e) => {
    e.preventDefault();
    close();
  });
  // wheel-free drag pan
  const sc = lb.querySelector<HTMLElement>(".lb-scroll")!;
  let down = false;
  let sx = 0;
  let sy = 0;
  sc.addEventListener("pointerdown", (e) => {
    down = true;
    sx = e.clientX + sc.scrollLeft;
    sy = e.clientY + sc.scrollTop;
  });
  window.addEventListener("pointermove", (e) => {
    if (!down) return;
    sc.scrollLeft = sx - e.clientX;
    sc.scrollTop = sy - e.clientY;
  });
  window.addEventListener("pointerup", () => (down = false));
  return lb;
}

document.addEventListener("click", (e) => {
  const btn = (e.target as HTMLElement | null)?.closest<HTMLElement>("[data-zoom-src]");
  if (!btn) return;
  const src = btn.getAttribute("data-zoom-src");
  if (!src) return;
  e.preventDefault();
  const box = ensureLightbox();
  lbTrigger = btn;
  const figureEl = btn.closest("figure");
  const cap = figureEl?.querySelector(".fig-caption, figcaption")?.textContent?.trim() ?? "";
  const alt = figureEl?.querySelector("img")?.getAttribute("alt") ?? "";
  box.querySelector(".lb-title")!.textContent = cap.slice(0, 120) || alt;
  box.querySelector<HTMLAnchorElement>(".lb-open")!.href = src;
  const img = box.querySelector("img")!;
  img.src = src;
  img.alt = alt;
  box.showModal();
});

/* ------------------------------------------------------------------ */
/* 5. Visible affordance for horizontally clipped panes                 */
/* ------------------------------------------------------------------ */

/* panes that scroll in place: generated .table-scroll / .spec-body plus
   canonical markdown tables and reasoning panes that scroll themselves */
const SCROLL_IN_PLACE =
  ".spec-body, .table-scroll, .prose table, .ms-insight table, .fig-caption table, .prose pre, .ms-insight pre, .fig-caption pre";

const markScrollables = () => {
  /* axe counts even 1px of real scroll; keep the threshold at parity */
  document.querySelectorAll<HTMLElement>(SCROLL_IN_PLACE).forEach((el) => {
    const clipped = el.scrollWidth > el.clientWidth + 1 && !el.closest("details");
    el.classList.toggle("is-scrollable", clipped);
    /* keyboard users get the scroll too; only set while actually clipped */
    if (clipped && !el.hasAttribute("tabindex")) el.tabIndex = 0;
    if (!clipped) el.removeAttribute("tabindex");
  });
};
markScrollables();
window.addEventListener("resize", markScrollables, { passive: true });
/* font/image reflow can clip panes after first paint — rescan then too */
window.addEventListener("load", markScrollables);
if (document.fonts?.ready) void document.fonts.ready.then(markScrollables);
