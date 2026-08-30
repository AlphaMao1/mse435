import raw from "./identities.generated.json";
import { sitePath } from "./paths";

export interface IdentityEntry {
  file: string;
  sourceUrl: string;
  bytes: number;
  name: string;
}

interface IdentitiesJson {
  schema: string;
  fetched: string;
  people: Record<string, IdentityEntry>;
  orgs: Record<string, IdentityEntry>;
}

const data = raw as IdentitiesJson;

/* display-name → id lookup (aliases included where a company changed names) */
const PEOPLE_BY_NAME = new Map<string, string>([
  ["Apoorv Agrawal", "apoorv-agrawal"],
  ["Chase Lochmiller", "chase-lochmiller"],
  ["Ali Ghodsi", "ali-ghodsi"],
  ["Sachin Katti", "sachin-katti"],
  ["Yash Patil", "yash-patil"],
  ["Tuhin Srivastava", "tuhin-srivastava"],
  ["Guillermo Rauch", "guillermo-rauch"],
  ["Eric Kauderer-Abrams", "eric-kaudererer-abrams"],
  ["Josh Meier", "josh-meier"],
]);

const ORG_ALIASES = new Map<string, string[]>([
  ["altimeter", ["Altimeter"]],
  ["crusoe", ["Crusoe"]],
  ["databricks", ["Databricks"]],
  ["openai", ["OpenAI"]],
  ["stanford", ["Stanford Course Materials", "Stanford Graduate School of Business", "Stanford MS&E 435"]],
  ["applied-compute", ["Applied Intelligence", "Applied Compute"]],
  ["baseten", ["Baseten"]],
  ["vercel", ["Vercel"]],
  ["anthropic", ["Anthropic"]],
  ["chai-discovery", ["Chai Discovery"]],
]);

const src = (file: string) => sitePath(`/identities/${file}`);

export function personAvatar(name: string): { src: string; isMonogram: boolean } | undefined {
  const id = PEOPLE_BY_NAME.get(name);
  if (!id || !data.people[id]) return undefined;
  const e = data.people[id];
  return { src: src(e.file), isMonogram: e.sourceUrl === "monogram-fallback" };
}

export function orgMark(org?: string): { src: string; label: string } | undefined {
  if (!org) return undefined;
  for (const [id, aliases] of ORG_ALIASES) {
    if (!aliases.some((a) => org.toLowerCase().includes(a.toLowerCase()))) continue;
    const e = data.orgs[id];
    if (!e) return undefined;
    return { src: src(e.file), label: aliases[0] };
  }
  return undefined;
}

/* speaker roster for the header identity cluster */
export interface SpeakerIdentity {
  name: string;
  organization?: string;
  /** photo file; undefined when only a name stamp is available */
  avatarSrc?: string;
  /** up-to-two-letter name stamp rendered as a CSS circle when no photo exists */
  monogram?: string;
  orgSrc?: string;
}

/* "Eric Kauderer-Abrams" → "EK"; single-word names keep one letter */
function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const first = parts[0]?.[0];
  const last = parts.length > 1 ? parts[parts.length - 1][0] : undefined;
  return ((first ?? "•") + (last ?? "")).toUpperCase();
}

export function speakerIdentities(model: { speakers: { name: string; organization?: string }[] }): SpeakerIdentity[] {
  return model.speakers.map((s) => {
    const av = personAvatar(s.name);
    const om = orgMark(s.organization);
    const hasPhoto = Boolean(av && !av.isMonogram);
    return {
      name: s.name,
      organization: s.organization,
      avatarSrc: hasPhoto ? av?.src : undefined,
      monogram: hasPhoto ? undefined : initialsOf(s.name),
      orgSrc: om?.src,
    };
  });
}
