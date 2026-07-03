export type GenTaskStatus = "pending" | "running" | "done" | "error";

export type GenTab = "image" | "text-video" | "video" | "chat" | "digital-human" | "motion";

export type MediaMode = "chat" | "video";

export interface GenTask {
  id: string;
  tab: GenTab;
  prompt: string;
  modelId: string;
  modelLabel: string;
  ratio: string;
  progress: number;
  status: GenTaskStatus;
  resultUrl?: string;
  /** 文字模式 — LLM 回复正文 */
  resultText?: string;
  error?: string;
  videoTaskId?: string;
  /** 关联资产 id — 用于发布到灵感广场 */
  assetId?: string;
  /** 是否已公开到灵感广场（仅用户确认发布后才会为 true） */
  published?: boolean;
  /** 来自信息流卡片的同款生成 — 进度渲染在卡片下方而非页顶 feed */
  sourceWorkId?: string;
  createdAt: number;
}

export function createTaskId(): string {
  return `gen-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}
