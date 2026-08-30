import type { FigureMode } from "./content";

/**
 * Editorial figure-layout registry.
 * 'reading'  → figure sits inside the reading column with its caption
 * 'wide'     → figure breaks to the 1080px evidence stage, caption aside
 * 'stage'    → explainer stage; interactive enhancement allowed (JS-gated)
 *
 * Defaults follow Gate 3.3: only figures whose content needs more than the
 * reading column are promoted. l03-workload-location is the single v1 stage,
 * per 05_IMPLEMENTATION_INVENTORY.md §4.
 */
const MODES: Record<string, FigureMode> = {
  // L1 — value-stack charts are simple bar figures; keep them in prose rhythm
  "l01-value-stack-2024": "reading",
  "l01-value-stack-2026": "reading",
  "l01-gross-profit-share": "reading",
  // L3 — engineering system course; give the physical/evidence figures room
  "l03-fig-ai-factory-components": "reading", // 640×360 源图：避免放大发糊
  "l03-fig-electrons-to-intelligence": "reading",
  "l03-fig-cost-build-up": "reading", // 640×360
  "l03-workload-location": "stage",
  "l03-fig-revenue-iaas": "reading", // 640×360
  "l03-fig-revenue-managed-ai": "reading", // 640×360
  // L4–L9
  "l04-fig-cloud-ai-value-stack": "reading",
  "l05-fig-ai-five-layer-cake": "wide",
  "l07-fig-inference-lifecycle": "wide",
  "l07-fig-baseten-platform": "reading",
  "l08-fig-software-2-0": "reading",
  "l08-fig-traditional-agent-cloud": "reading",
  "l08-fig-agentic-infrastructure": "reading",
  "l06-bottlenecks": "wide",
  "l06-fig-jagged-intelligence": "reading",
  "l06-fig-pretraining-posttraining": "reading",
  "l06-fig-data-boundary": "reading",
  "l09-fig-claude-scrna-qc": "reading",

  // figure-spec implementations (formal visuals drawn for production)
  "l02-token-data-path": "reading",
  "l04-enterprise-gap": "reading",
  "l05-compute-arr": "wide",
  "l05-agent-task-graph": "reading",
  "l05-ttft": "reading",
  "l06-enterprise-eval": "reading",
  "l07-eval-posttrain-deploy": "reading",
  "l08-software-layers": "wide",
  "l08-module-selection": "reading",
  "l09-drug-development-chain": "wide",
  "l09-two-routes": "reading",
  "l09-chai2-evidence": "wide",
};

export function figureMode(id: string): FigureMode {
  return MODES[id] ?? "reading";
}
