/** Canvas 入口上下文 — 堆友式「发送至 Agent / 创建画布」 */

export type CanvasEntrySource = "feed" | "skill" | "work" | "compose" | "home";

export const CANVAS_ENTRY_LABELS: Record<CanvasEntrySource, { loading: string; ready: string }> = {
  feed: {
    loading: "正在载入作品…",
    ready: "已载入灵感，Agent 准备就绪",
  },
  skill: {
    loading: "正在创建画布项目…",
    ready: "Skill 已启用，开始创作吧",
  },
  work: {
    loading: "正在创建画布项目…",
    ready: "作品上下文已同步至画布",
  },
  compose: {
    loading: "正在打开 Agent 画布…",
    ready: "画布已就绪",
  },
  home: {
    loading: "正在创建画布项目…",
    ready: "Spart Agent 已接手",
  },
};

export function parseCanvasEntrySource(raw: string | null): CanvasEntrySource | undefined {
  if (raw === "feed" || raw === "skill" || raw === "work" || raw === "compose" || raw === "home") {
    return raw;
  }
  return undefined;
}
