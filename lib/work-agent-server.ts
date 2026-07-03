import { chatCompletion } from "./api";
import type { WorkItem } from "./types";

const ANALYZE_MODEL = process.env.STUDIO_AGENT_MODEL?.trim() || "gemini-3-flash";

export interface WorkAnalysis {
  analysis: string;
  tags: string[];
  source: "ai" | "local";
}

export function buildInstantWorkAnalysis(work: WorkItem): WorkAnalysis {
  const tags = Array.from(
    new Set([work.category, ...(work.tags ?? []), work.modelName].filter(Boolean))
  ).slice(0, 8);

  const analysis = [
    `【Spart 智能体】画面主题「${work.title}」。`,
    `主体与氛围来自创作描述：${work.params.prompt}`,
    `适合 ${work.category} 场景上架或社媒投放；`,
    `出图模型 ${work.modelName}，画幅 ${work.params.width}×${work.params.height}，`,
    `采样 ${work.params.sampler} · ${work.params.steps} steps · CFG ${work.params.cfg}。`,
  ].join("");

  return { analysis, tags, source: "local" };
}

function parseTagsFromAi(text: string, fallback: string[]): string[] {
  const match = text.match(/(?:^|\n)TAGS:\s*(.+)$/im);
  if (!match) return fallback;
  const parsed = match[1]
    .split(/[,，、]/)
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 10);
  return parsed.length ? parsed : fallback;
}

function stripTagsLine(text: string): string {
  return text.replace(/\n?TAGS:\s*.+$/im, "").trim();
}

export async function analyzeWorkWithAgent(work: WorkItem): Promise<WorkAnalysis> {
  const fallback = buildInstantWorkAnalysis(work);

  try {
    const { content } = await chatCompletion(
      ANALYZE_MODEL,
      [
        {
          role: "system",
          content:
            "你是 Spart Data Forge 智能体，用中文解读画面，语气专业、具体、有画面感。不要提到 prompt/AI/模型参数等词。",
        },
        {
          role: "user",
          content: [
            "根据以下创作信息，写 120-180 字画面解读（主体、构图、光影、氛围、商业用途）。",
            "最后一行单独输出：TAGS: 标签1, 标签2, ...（5-8 个中文标签）",
            "",
            `标题: ${work.title}`,
            `分类: ${work.category}`,
            `标签: ${(work.tags ?? []).join("、") || "无"}`,
            `创作描述: ${work.params.prompt}`,
            `负面: ${work.params.negative || "无"}`,
          ].join("\n"),
        },
      ],
      undefined,
      false
    );

    const trimmed = content.trim();
    if (!trimmed || trimmed.includes("SPART_API_KEY")) {
      return fallback;
    }

    const tags = parseTagsFromAi(trimmed, fallback.tags);
    return {
      analysis: stripTagsLine(trimmed),
      tags,
      source: "ai",
    };
  } catch {
    return fallback;
  }
}
