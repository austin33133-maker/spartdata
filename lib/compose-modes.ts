import type { LucideIcon } from "lucide-react";
import {
  Bot,
  ImagePlus,
  Type,
  UserCircle,
  Video,
} from "lucide-react";
import { canvasEntryUrl } from "./agent-canvas-flow";
import type { CanvasEntrySource } from "./canvas-entry";

export type ComposeModeId = "agent" | "image" | "video" | "text" | "avatar";

export interface ComposeModeDef {
  id: ComposeModeId;
  label: string;
  icon: LucideIcon;
}

/** 创作框模式 — 顺序：智能体 / 照片 / 视频 / 文字 / 数字人 */
export const COMPOSE_MODES: ComposeModeDef[] = [
  { id: "agent", label: "Agent", icon: Bot },
  { id: "image", label: "图片", icon: ImagePlus },
  { id: "video", label: "视频", icon: Video },
  { id: "text", label: "文字", icon: Type },
  { id: "avatar", label: "数字人", icon: UserCircle },
];

export function getComposeMode(id: ComposeModeId): ComposeModeDef {
  return COMPOSE_MODES.find((m) => m.id === id) ?? COMPOSE_MODES[0];
}

export function composeModeUsesMediaModel(mode: ComposeModeId): boolean {
  return mode === "image" || mode === "video";
}

export function composeModeUsesLlmModel(mode: ComposeModeId): boolean {
  return mode === "agent" || mode === "text";
}

/** 堆友式：切换模式不跳转，仅发送时导航；无内容返回 null */
export function composeModeSubmitUrl(
  mode: ComposeModeId,
  prompt: string,
  extras?: {
    model?: string;
    chatModel?: string;
    ref?: boolean;
    skill?: string;
    from?: CanvasEntrySource;
    duration?: string;
    aspect?: string;
    videoInput?: string;
  }
): string | null {
  const q = prompt.trim();
  const from = extras?.from ?? "compose";

  if (mode === "agent") {
    if (!q) return null;
    return canvasEntryUrl(q, "image", { ...extras, from });
  }

  if (mode === "image") {
    if (!q && !extras?.ref) return null;
    const params = new URLSearchParams();
    if (q) params.set("prompt", q);
    if (extras?.model) params.set("modelid", extras.model);
    if (extras?.ref) params.set("ref", "1");
    if (extras?.aspect) params.set("ratio", `${extras.aspect} | 1`);
    if (q) params.set("autostart", "1");
    return `/ai-tool/image-generator?${params.toString()}`;
  }

  if (mode === "video") {
    if (!q && !extras?.ref) return null;
    const params = new URLSearchParams();
    if (q) params.set("prompt", q);
    if (extras?.model) params.set("modelid", extras.model);
    if (extras?.ref) params.set("ref", "1");
    if (extras?.duration) params.set("duration", extras.duration);
    if (extras?.aspect) params.set("ratio", `${extras.aspect} | 1`);
    if (extras?.videoInput) params.set("input", extras.videoInput);
    if (q) params.set("autostart", "1");
    return `/ai-tool/video-generator?${params.toString()}`;
  }

  if (mode === "text") {
    if (!q) return null;
    const params = new URLSearchParams({ tab: "chat", prompt: q });
    if (extras?.chatModel) params.set("chatModel", extras.chatModel);
    return `/ai-tool/image-generator?${params.toString()}`;
  }

  if (mode === "avatar") {
    if (!q) return null;
    const params = new URLSearchParams({ tab: "digital-human", prompt: q });
    return `/ai-tool/video-generator?${params.toString()}`;
  }

  return null;
}

export function persistComposeModeForDock(mode: ComposeModeId) {
  if (typeof window === "undefined") return;
  try {
    if (mode === "text") {
      sessionStorage.setItem("spart_dock_tab", "text-video");
      sessionStorage.setItem("spart_dock_media_mode", "chat");
    } else if (mode === "avatar") {
      sessionStorage.setItem("spart_dock_tab", "digital-human");
    } else if (mode === "video") {
      sessionStorage.setItem("spart_dock_tab", "text-video");
      sessionStorage.setItem("spart_dock_media_mode", "video");
    } else if (mode === "image") {
      sessionStorage.setItem("spart_dock_tab", "image");
    } else if (mode === "agent") {
      sessionStorage.removeItem("spart_dock_tab");
    }
  } catch {
    /* ignore */
  }
}

export const COMPOSE_FOCUS_EVENT = "spart:compose-focus";
export const COMPOSE_MODE_PENDING_KEY = "spart_compose_mode_pending";
export const COMPOSE_BROWSE_MODE_KEY = "spart_browse_mode";
export const COMPOSE_PROMPT_PENDING_KEY = "spart_compose_prompt_pending";

export function isHomeBrowseModeActive(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return sessionStorage.getItem(COMPOSE_BROWSE_MODE_KEY) === "1";
  } catch {
    return false;
  }
}

/** 首页/灵感页 — 点 Agent 不跳页，聚焦底部/顶部输入框 */
export function requestComposeFocus(mode: ComposeModeId = "agent", prompt?: string) {
  if (typeof window === "undefined") return;
  try {
    sessionStorage.setItem(COMPOSE_MODE_PENDING_KEY, mode);
    if (prompt?.trim()) {
      sessionStorage.setItem(COMPOSE_PROMPT_PENDING_KEY, prompt.trim());
    }
  } catch {
    /* ignore */
  }
  window.dispatchEvent(new CustomEvent(COMPOSE_FOCUS_EVENT, { detail: { mode } }));
  const browse = isHomeBrowseModeActive();
  const el = browse
    ? document.querySelector<HTMLElement>(".studio-compose-wrap textarea")
    : document.querySelector<HTMLElement>(".studio-home-compose-input") ??
      document.querySelector<HTMLElement>(".studio-compose-wrap textarea");
  el?.scrollIntoView({ behavior: "smooth", block: "center" });
  window.setTimeout(() => el?.focus(), 280);
}

export function consumePendingComposePrompt(): string | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = sessionStorage.getItem(COMPOSE_PROMPT_PENDING_KEY);
    sessionStorage.removeItem(COMPOSE_PROMPT_PENDING_KEY);
    return raw?.trim() || null;
  } catch {
    return null;
  }
}
export function consumePendingComposeMode(): ComposeModeId | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = sessionStorage.getItem(COMPOSE_MODE_PENDING_KEY);
    sessionStorage.removeItem(COMPOSE_MODE_PENDING_KEY);
    if (raw === "agent" || raw === "image" || raw === "video" || raw === "text" || raw === "avatar") {
      return raw;
    }
  } catch {
    /* ignore */
  }
  return null;
}

export function pathHasInlineCompose(pathname: string): boolean {
  if (pathname === "/") return true;
  if (pathname === "/inspiration") return true;
  return [
    "/models",
    "/image-model",
    "/gallery",
    "/workflows",
    "/video-effect",
  ].some((p) => pathname === p || pathname.startsWith(`${p}/`));
}
