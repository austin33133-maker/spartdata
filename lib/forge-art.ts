/** Deterministic abstract visuals — no third-party photos or competitor art. */

export type ForgePattern = "grid" | "beam" | "arc" | "stack";

export interface ForgeArtSpec {
  pattern: ForgePattern;
  c1: string;
  c2: string;
  c3: string;
  angle: number;
}

function hashString(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

const PALETTES: readonly [string, string, string][] = [
  ["#0B1220", "#F37021", "#FFE4D1"],
  ["#1A2332", "#D95F16", "#FFF4ED"],
  ["#243044", "#C9A227", "#F7F8FA"],
  ["#0F172A", "#FF6B4A", "#ECFEFF"],
  ["#134E4A", "#00D4AA", "#F0FDFA"],
  ["#312E81", "#818CF8", "#EEF2FF"],
  ["#422006", "#F59E0B", "#FFFBEB"],
  ["#3F3F46", "#71717A", "#FAFAFA"],
];

const PATTERNS: ForgePattern[] = ["grid", "beam", "arc", "stack"];

export function getForgeArtSpec(seed: string): ForgeArtSpec {
  const h = hashString(seed || "spart");
  const palette = PALETTES[h % PALETTES.length];
  return {
    pattern: PATTERNS[h % PATTERNS.length],
    c1: palette[0],
    c2: palette[1],
    c3: palette[2],
    angle: (h % 360) - 180,
  };
}

/** Legacy cover URLs → forge seed (drop external photo dependencies). */
export function forgeSeedFromId(id: string): string {
  return id.replace(/[^a-zA-Z0-9-_]/g, "-") || "spart";
}
