"use client";

import { useCallback, useRef, useState } from "react";
import type { CanvasNode, CanvasViewport } from "./agent-canvas-nodes";
import { clampZoom } from "./agent-canvas-nodes";

export type CanvasTool = "select" | "hand" | "text";

/** 受控 viewport — 与会话 state 同步，支持满屏 fit */
export function useAgentCanvasViewport(
  viewport: CanvasViewport,
  onViewportChange: (v: CanvasViewport) => void
) {
  const [tool, setTool] = useState<CanvasTool>("select");
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const panning = useRef(false);
  const panStart = useRef({ x: 0, y: 0, panX: 0, panY: 0 });
  const draggingNode = useRef<{ id: string; ox: number; oy: number; startX: number; startY: number } | null>(
    null
  );

  const setZoom = useCallback(
    (zoom: number) => onViewportChange({ ...viewport, zoom: clampZoom(zoom) }),
    [onViewportChange, viewport]
  );

  const zoomBy = useCallback(
    (delta: number) =>
      onViewportChange({ ...viewport, zoom: clampZoom(viewport.zoom + delta) }),
    [onViewportChange, viewport]
  );

  const resetView = useCallback(
    () => onViewportChange({ panX: 0, panY: 0, zoom: clampZoom(0.72) }),
    [onViewportChange]
  );

  const onPointerDownBackground = useCallback(
    (e: React.PointerEvent) => {
      if (tool !== "hand" && e.button !== 1) return;
      panning.current = true;
      panStart.current = { x: e.clientX, y: e.clientY, panX: viewport.panX, panY: viewport.panY };
      (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    },
    [tool, viewport.panX, viewport.panY]
  );

  const onPointerMoveBackground = useCallback(
    (e: React.PointerEvent) => {
      if (!panning.current) return;
      const dx = e.clientX - panStart.current.x;
      const dy = e.clientY - panStart.current.y;
      onViewportChange({
        ...viewport,
        panX: panStart.current.panX + dx,
        panY: panStart.current.panY + dy,
      });
    },
    [onViewportChange, viewport]
  );

  const onPointerUpBackground = useCallback(() => {
    panning.current = false;
    draggingNode.current = null;
  }, []);

  const startNodeDrag = useCallback(
    (node: CanvasNode, e: React.PointerEvent) => {
      if (tool !== "select") return;
      e.stopPropagation();
      setSelectedNodeId(node.id);
      draggingNode.current = {
        id: node.id,
        ox: node.x,
        oy: node.y,
        startX: e.clientX,
        startY: e.clientY,
      };
      (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    },
    [tool]
  );

  const moveNodeDrag = useCallback(
    (e: React.PointerEvent, onMove: (id: string, x: number, y: number) => void) => {
      const drag = draggingNode.current;
      if (!drag) return;
      const dx = (e.clientX - drag.startX) / viewport.zoom;
      const dy = (e.clientY - drag.startY) / viewport.zoom;
      onMove(drag.id, drag.ox + dx, drag.oy + dy);
    },
    [viewport.zoom]
  );

  const onWheelZoom = useCallback(
    (e: React.WheelEvent) => {
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      const delta = e.deltaY > 0 ? -0.05 : 0.05;
      onViewportChange({ ...viewport, zoom: clampZoom(viewport.zoom + delta) });
    },
    [onViewportChange, viewport]
  );

  return {
    viewport,
    tool,
    setTool,
    selectedNodeId,
    setSelectedNodeId,
    setZoom,
    zoomBy,
    resetView,
    onPointerDownBackground,
    onPointerMoveBackground,
    onPointerUpBackground,
    startNodeDrag,
    moveNodeDrag,
    onWheelZoom,
  };
}
