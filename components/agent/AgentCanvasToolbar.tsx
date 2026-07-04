"use client";

import {
  Hand,
  MousePointer2,
  Redo2,
  Square,
  Type,
  Undo2,
  Upload,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import type { CanvasTool } from "@/lib/use-agent-canvas-viewport";
import { useTranslations } from "@/lib/i18n";
import { cn } from "@/lib/utils";

/** Spart 画布工具栏 — 行业通用工具集，Spart 原创样式 */
export function AgentCanvasToolbar({
  tool,
  zoom,
  chatOpen,
  onToolChange,
  onZoomIn,
  onZoomOut,
  onResetZoom,
  onToggleChat,
  onUpload,
}: {
  tool: CanvasTool;
  zoom: number;
  chatOpen: boolean;
  onToolChange: (t: CanvasTool) => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onResetZoom: () => void;
  onToggleChat: () => void;
  onUpload: () => void;
}) {
  const { t } = useTranslations();
  const tools: { id: CanvasTool | "upload"; icon: typeof MousePointer2; label: string }[] = [
    { id: "select", icon: MousePointer2, label: t.agentCanvas.selectToolLabel },
    { id: "hand", icon: Hand, label: t.agentCanvas.handToolLabel },
    { id: "upload", icon: Upload, label: t.agentCanvas.uploadToolLabel },
    { id: "text", icon: Type, label: t.agentCanvas.textToolLabel },
  ];

  return (
    <>
      <div className="agent-canvas-toolbar">
        {tools.map((t) => {
          const Icon = t.icon;
          const isUpload = t.id === "upload";
          const active = !isUpload && tool === t.id;
          return (
            <button
              key={t.id}
              type="button"
              title={t.label}
              className={cn("agent-canvas-tool-btn", active && "agent-canvas-tool-btn-active")}
              onClick={() => (isUpload ? onUpload() : onToolChange(t.id as CanvasTool))}
            >
              <Icon className="h-4 w-4" />
            </button>
          );
        })}
        <span className="agent-canvas-toolbar-divider" />
        <button type="button" className="agent-canvas-tool-btn" title="矩形占位">
          <Square className="h-4 w-4" />
        </button>
      </div>

      <div className="agent-canvas-zoom-bar">
        <button type="button" className="agent-canvas-zoom-btn" title="撤销" aria-label="撤销">
          <Undo2 className="h-3.5 w-3.5" />
        </button>
        <button type="button" className="agent-canvas-zoom-btn" title="重做" aria-label="重做">
          <Redo2 className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          className={cn("agent-canvas-zoom-btn", chatOpen && "agent-canvas-tool-btn-active")}
          title="Agent 对话"
          onClick={onToggleChat}
        >
          Agent
        </button>
        <button type="button" className="agent-canvas-zoom-btn" onClick={onZoomOut} title="缩小">
          <ZoomOut className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          className="agent-canvas-zoom-label"
          onClick={onResetZoom}
          title="重置视图"
        >
          {Math.round(zoom * 100)}%
        </button>
        <button type="button" className="agent-canvas-zoom-btn" onClick={onZoomIn} title="放大">
          <ZoomIn className="h-3.5 w-3.5" />
        </button>
      </div>
    </>
  );
}
