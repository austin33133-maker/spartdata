"use client";

import Image from "next/image";
import { Type } from "lucide-react";
import { useCallback } from "react";
import type { CanvasNode, CanvasViewport } from "@/lib/agent-canvas-nodes";
import type { CanvasTool } from "@/lib/use-agent-canvas-viewport";
import { cn } from "@/lib/utils";

/** Spart 无限画布 — 点阵背景 + 可拖拽节点（自研实现） */
export function AgentInfiniteCanvas({
  nodes,
  viewport,
  tool,
  selectedNodeId,
  onNodeMove,
  onSelectNode,
  onPointerDownBackground,
  onPointerMoveBackground,
  onPointerUpBackground,
  onWheelZoom,
  startNodeDrag,
  moveNodeDrag,
}: {
  nodes: CanvasNode[];
  viewport: CanvasViewport;
  tool: CanvasTool;
  selectedNodeId: string | null;
  onNodeMove: (id: string, x: number, y: number) => void;
  onSelectNode: (id: string | null) => void;
  onPointerDownBackground: (e: React.PointerEvent) => void;
  onPointerMoveBackground: (e: React.PointerEvent) => void;
  onPointerUpBackground: () => void;
  onWheelZoom: (e: React.WheelEvent) => void;
  startNodeDrag: (node: CanvasNode, e: React.PointerEvent) => void;
  moveNodeDrag: (e: React.PointerEvent, onMove: (id: string, x: number, y: number) => void) => void;
}) {
  const handleBgDown = useCallback(
    (e: React.PointerEvent) => {
      if (tool === "select" && e.target === e.currentTarget) onSelectNode(null);
      if (tool === "hand" || e.button === 1) onPointerDownBackground(e);
    },
    [onPointerDownBackground, onSelectNode, tool]
  );

  return (
    <div
      className={cn(
        "agent-infinite-canvas",
        tool === "hand" && "agent-infinite-canvas-pan",
        tool === "select" && "agent-infinite-canvas-select"
      )}
      onPointerDown={handleBgDown}
      onPointerMove={(e) => {
        onPointerMoveBackground(e);
        moveNodeDrag(e, onNodeMove);
      }}
      onPointerUp={onPointerUpBackground}
      onPointerLeave={onPointerUpBackground}
      onWheel={onWheelZoom}
    >
      <div
        className="agent-infinite-canvas-world"
        style={{
          transform: `translate(${viewport.panX}px, ${viewport.panY}px) scale(${viewport.zoom})`,
        }}
      >
        {nodes.length === 0 && (
          <div className="agent-infinite-canvas-hint">
            <p className="text-[18px] font-semibold tracking-tight text-slate-600">Spart 创作画布</p>
            <p className="mt-2 max-w-[320px] text-[14px] leading-relaxed text-slate-400">
              从灵感发送作品，作品将满屏呈现。拖拽、缩放，像专业设计台一样创作。
            </p>
          </div>
        )}

        {nodes.map((node) => (
          <div
            key={node.id}
            className={cn(
              "agent-canvas-node",
              selectedNodeId === node.id && "agent-canvas-node-selected"
            )}
            style={{
              left: node.x,
              top: node.y,
              width: node.width,
              height: node.height,
            }}
            onPointerDown={(e) => startNodeDrag(node, e)}
          >
            {node.type === "image" && node.src ? (
              <Image
                src={node.src}
                alt={node.label ?? "canvas image"}
                fill
                unoptimized
                className="object-contain p-1"
                draggable={false}
              />
            ) : node.type === "text" ? (
              <div className="agent-canvas-node-text flex h-full flex-col items-center justify-center gap-1 px-4 py-3 text-center">
                <Type className="h-4 w-4 text-slate-400" aria-hidden />
                <p className="text-[13px] font-medium leading-snug text-ink">{node.label ?? "Text"}</p>
                <p className="text-[10px] text-slate-400">Text layer</p>
              </div>
            ) : (
              <div className="flex h-full items-center justify-center px-3 text-center text-[13px] text-slate-600">
                {node.label ?? "Layer"}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
