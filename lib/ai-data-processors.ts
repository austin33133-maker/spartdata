/** Third-party AI providers used for cross-border transfer disclosure (APPI). */
export const AI_DATA_PROCESSORS = [
  { country: "米国", name: "OpenAI, L.L.C." },
  { country: "米国", name: "Anthropic, PBC" },
  { country: "米国", name: "Google LLC (Gemini)" },
  { country: "中国", name: "Alibaba Cloud / 通義万相（DashScope）" },
  { country: "中国", name: "ByteDance / 豆包（Doubao）" },
  { country: "シンガポール", name: "OpenRouter, Inc." },
] as const;

export const PPC_COUNTRY_SYSTEMS_URL =
  "https://www.ppc.go.jp/en/legal/system/";
