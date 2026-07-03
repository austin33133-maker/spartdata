"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Download,
  FolderOpen,
  Loader2,
  Play,
  Plus,
  Save,
  Share2,
  Trash2,
  Upload,
} from "lucide-react";
import {
  createNode,
  DEFAULT_GRAPH,
  NODE_PALETTE,
  type ComfyNode,
  type ComfyNodeType,
} from "@/lib/comfy-nodes";
import { runComfyGraph } from "@/lib/comfy-runner";
import {
  exportWorkflowJson,
  importWorkflowJson,
  listSavedWorkflows,
  saveWorkflow,
  shareWorkflowToCommunity,
  type SavedComfyWorkflow,
} from "@/lib/comfy-workflow-storage";
import { saveAssetRecord } from "@/lib/asset-history";
import { useAuth } from "@/lib/auth-context";
import { authLoginUrl } from "@/lib/auth-routes";
import { cn } from "@/lib/utils";
import type { WorkflowRunStep } from "@/lib/workflow-runner";

export function ComfyCanvas() {
  const { user, isLoggedIn, syncQuotaFromServer } = useAuth();
  const canvasRef = useRef<HTMLDivElement>(null);
  const dragOffset = useRef({ x: 0, y: 0 });
  const importRef = useRef<HTMLInputElement>(null);

  const [nodes, setNodes] = useState<ComfyNode[]>(DEFAULT_GRAPH);
  const [selectedId, setSelectedId] = useState<string | null>("n1");
  const [dragId, setDragId] = useState<string | null>(null);
  const [running, setRunning] = useState(false);
  const [steps, setSteps] = useState<WorkflowRunStep[]>([]);
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [savedList, setSavedList] = useState<SavedComfyWorkflow[]>([]);
  const [workflowMsg, setWorkflowMsg] = useState<string | null>(null);
  const [showLoadMenu, setShowLoadMenu] = useState(false);

  const selected = nodes.find((n) => n.id === selectedId);

  useEffect(() => {
    setSavedList(listSavedWorkflows());
  }, []);

  const refreshSaved = () => setSavedList(listSavedWorkflows());

  const addNode = (type: ComfyNodeType) => {
    const node = createNode(type, nodes.length);
    setNodes((prev) => [...prev, node]);
    setSelectedId(node.id);
  };

  const removeSelected = () => {
    if (!selectedId) return;
    setNodes((prev) => prev.filter((n) => n.id !== selectedId));
    setSelectedId(null);
  };

  const updateSelected = (patch: Partial<ComfyNode>) => {
    if (!selectedId) return;
    setNodes((prev) => prev.map((n) => (n.id === selectedId ? { ...n, ...patch } : n)));
  };

  const handleNodePointerDown = (e: React.PointerEvent, node: ComfyNode) => {
    e.stopPropagation();
    setSelectedId(node.id);
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;
    dragOffset.current = {
      x: e.clientX - rect.left - node.x,
      y: e.clientY - rect.top - node.y,
    };
    setDragId(node.id);
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };

  const handleCanvasPointerMove = (e: React.PointerEvent) => {
    if (!dragId) return;
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = Math.max(0, e.clientX - rect.left - dragOffset.current.x);
    const y = Math.max(0, e.clientY - rect.top - dragOffset.current.y);
    setNodes((prev) => prev.map((n) => (n.id === dragId ? { ...n, x, y } : n)));
  };

  const handleCanvasPointerUp = () => {
    setDragId(null);
  };

  const handleSave = () => {
    const name = window.prompt("工作流名称", `Comfy ${new Date().toLocaleDateString()}`);
    if (!name?.trim()) return;
    saveWorkflow(name.trim(), nodes);
    refreshSaved();
    setWorkflowMsg(`已保存「${name.trim()}」`);
  };

  const handleLoad = (entry: SavedComfyWorkflow) => {
    setNodes(entry.nodes);
    setSelectedId(entry.nodes[0]?.id ?? null);
    setShowLoadMenu(false);
    setWorkflowMsg(`已加载「${entry.name}」`);
  };

  const handleExport = () => {
    const json = exportWorkflowJson(nodes, "Comfy Workflow");
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "comfy-workflow.json";
    a.click();
    URL.revokeObjectURL(url);
    setWorkflowMsg("已导出 JSON");
  };

  const handleImportFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const imported = importWorkflowJson(String(reader.result));
        setNodes(imported);
        setSelectedId(imported[0]?.id ?? null);
        setWorkflowMsg(`已导入 ${imported.length} 个节点`);
      } catch (err) {
        setWorkflowMsg(err instanceof Error ? err.message : "导入失败");
      }
    };
    reader.readAsText(file);
  };

  const handleShare = async () => {
    if (!isLoggedIn) {
      window.location.href = authLoginUrl("/comfyui");
      return;
    }
    const name = window.prompt("分享到社区的工作流名称", "My Comfy Workflow");
    if (!name?.trim()) return;
    const desc = window.prompt("工作流描述", "Custom ComfyUI workflow") || name;
    try {
      await shareWorkflowToCommunity(name.trim(), desc);
      setWorkflowMsg(`「${name.trim()}」已分享到模型广场`);
    } catch (err) {
      setWorkflowMsg(err instanceof Error ? err.message : "分享失败");
    }
  };

  const handleRun = useCallback(async () => {
    if (!isLoggedIn) {
      window.location.href = authLoginUrl("/comfyui");
      return;
    }
    setRunning(true);
    setError(null);
    setResultUrl(null);
    setSteps([]);
    try {
      const result = await runComfyGraph(nodes, user?.apiKey, (step) => {
        setSteps((prev) => {
          const idx = prev.findIndex((s) => s.id === step.id);
          if (idx >= 0) {
            const next = [...prev];
            next[idx] = step;
            return next;
          }
          return [...prev, step];
        });
      });
      if (result.url) {
        setResultUrl(result.url);
        await saveAssetRecord({
          type: "image",
          url: result.url,
          prompt: `[ComfyUI] ${selected?.prompt || "workflow"}`,
          model: "flux-2-pro",
          source: "webui",
        });
        await syncQuotaFromServer();
      } else {
        setError(result.error || "工作流失败");
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "工作流失败");
    } finally {
      setRunning(false);
    }
  }, [isLoggedIn, nodes, selected?.prompt, syncQuotaFromServer, user?.apiKey]);

  return (
    <div className="flex min-h-[calc(100vh-68px)] flex-col lg:flex-row">
      <aside className="w-full shrink-0 border-b border-[var(--border)] bg-[var(--bg-base)] p-4 lg:w-52 lg:border-b-0 lg:border-r">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">节点库</p>
        <div className="mt-3 space-y-1">
          {NODE_PALETTE.map((item) => (
            <button
              key={item.type}
              type="button"
              onClick={() => addNode(item.type)}
              className="btn-ghost w-full justify-start gap-2 px-2 py-2 text-[12px]"
            >
              <Plus className="h-3.5 w-3.5 text-hermes" />
              <span>{item.label}</span>
            </button>
          ))}
        </div>
        <Link href="/generate" className="mt-4 block text-[11px] text-hermes hover:underline">
          → WebUI 面板
        </Link>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex flex-wrap items-center gap-2 border-b border-[var(--border)] bg-[var(--bg-base)] px-4 py-2">
          <button type="button" onClick={handleSave} className="btn-ghost min-h-[36px] gap-1.5 px-3 text-[11px]">
            <Save className="h-3.5 w-3.5" /> 保存
          </button>
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowLoadMenu((v) => !v)}
              className="btn-ghost min-h-[36px] gap-1.5 px-3 text-[11px]"
            >
              <FolderOpen className="h-3.5 w-3.5" /> 加载
            </button>
            {showLoadMenu && (
              <div className="surface-panel absolute left-0 top-full z-20 mt-1 max-h-48 w-56 overflow-auto py-1 shadow-premium-lg">
                {savedList.length === 0 ? (
                  <p className="px-3 py-2 text-[11px] text-slate-400">暂无本地工作流</p>
                ) : (
                  savedList.map((entry) => (
                    <button
                      key={entry.id}
                      type="button"
                      onClick={() => handleLoad(entry)}
                      className="btn-ghost block w-full justify-start px-3 py-2 text-left text-[11px]"
                    >
                      <span className="font-medium text-ink">{entry.name}</span>
                      <span className="mt-0.5 block text-slate-400">
                        {entry.nodes.length} 节点 · {new Date(entry.updatedAt).toLocaleDateString()}
                      </span>
                    </button>
                  ))
                )}
              </div>
            )}
          </div>
          <button type="button" onClick={handleExport} className="btn-ghost min-h-[36px] gap-1.5 px-3 text-[11px]">
            <Download className="h-3.5 w-3.5" /> 导出
          </button>
          <button
            type="button"
            onClick={() => importRef.current?.click()}
            className="btn-ghost min-h-[36px] gap-1.5 px-3 text-[11px]"
          >
            <Upload className="h-3.5 w-3.5" /> 导入
          </button>
          <input
            ref={importRef}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) handleImportFile(f);
              e.target.value = "";
            }}
          />
          <button
            type="button"
            onClick={() => void handleShare()}
            className="btn-ghost min-h-[36px] gap-1.5 px-3 text-[11px]"
          >
            <Share2 className="h-3.5 w-3.5" /> 分享
          </button>
          {workflowMsg && (
            <span className="text-[11px] text-emerald-600">{workflowMsg}</span>
          )}
        </div>

        <div
          ref={canvasRef}
          className="relative min-h-[420px] flex-1 overflow-auto bg-[#1a1d24] p-4"
          onPointerMove={handleCanvasPointerMove}
          onPointerUp={handleCanvasPointerUp}
          onPointerLeave={handleCanvasPointerUp}
        >
          <svg className="pointer-events-none absolute inset-0 h-full w-full">
            {nodes
              .slice()
              .sort((a, b) => a.x - b.x)
              .slice(0, -1)
              .map((node, i, arr) => {
                const next = arr[i + 1];
                if (!next) return null;
                return (
                  <line
                    key={`${node.id}-${next.id}`}
                    x1={node.x + 140}
                    y1={node.y + 36}
                    x2={next.x}
                    y2={next.y + 36}
                    stroke="rgba(255,255,255,0.15)"
                    strokeWidth={2}
                  />
                );
              })}
          </svg>
          {nodes.map((node) => (
            <div
              key={node.id}
              role="button"
              tabIndex={0}
              onPointerDown={(e) => handleNodePointerDown(e, node)}
              style={{ left: node.x, top: node.y }}
              className={cn(
                "absolute w-[140px] cursor-grab touch-none rounded-xl border px-3 py-2 text-left text-[11px] text-white transition active:cursor-grabbing",
                selectedId === node.id
                  ? "border-hermes bg-hermes/20 ring-1 ring-hermes/40"
                  : "border-white/15 bg-[#2a2f3a] hover:border-white/30",
                dragId === node.id && "cursor-grabbing"
              )}
            >
              <p className="font-semibold">{node.label}</p>
              <p className="mt-0.5 truncate text-white/40">{node.type}</p>
            </div>
          ))}
        </div>
      </div>

      <aside className="w-full shrink-0 border-t border-[var(--border)] bg-[var(--bg-base)] p-4 lg:w-72 lg:border-l lg:border-t-0">
        <h2 className="text-[15px] font-semibold tracking-tight text-ink">属性</h2>
        {selected ? (
          <div className="mt-3 space-y-3">
            <p className="text-[12px] text-slate-500">{selected.label}</p>
            {selected.type === "prompt" && (
              <textarea
                value={selected.prompt || ""}
                onChange={(e) => updateSelected({ prompt: e.target.value })}
                rows={4}
                className="textarea-field text-sm"
              />
            )}
            {selected.type === "load_image" && (
              <label className="block cursor-pointer rounded-[var(--radius-button)] border border-dashed border-[var(--border)] p-4 text-center text-[11px] text-slate-500 transition duration-150 hover:border-hermes/30">
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (!f) return;
                    const r = new FileReader();
                    r.onload = () => updateSelected({ imageUrl: String(r.result) });
                    r.readAsDataURL(f);
                  }}
                />
                {selected.imageUrl ? "已上传" : "上传图片"}
              </label>
            )}
            {selected.type === "upscale" && (
              <input
                type="range"
                min={1.5}
                max={4}
                step={0.5}
                value={selected.scale || 2}
                onChange={(e) => updateSelected({ scale: +e.target.value })}
                className="w-full accent-hermes"
              />
            )}
            <button
              type="button"
              onClick={removeSelected}
              className="flex items-center gap-1 text-[11px] text-red-500"
            >
              <Trash2 className="h-3 w-3" /> 删除节点
            </button>
          </div>
        ) : (
          <p className="mt-3 text-[12px] text-slate-400">点击画布上的节点编辑</p>
        )}

        <div className="mt-6 space-y-2">
          {steps.map((s) => (
            <div key={s.id} className="flex items-center justify-between text-[11px]">
              <span>{s.label}</span>
              <span
                className={cn(
                  s.status === "done" && "text-emerald-600",
                  s.status === "running" && "text-hermes",
                  s.status === "error" && "text-red-500"
                )}
              >
                {s.status}
              </span>
            </div>
          ))}
        </div>

        {resultUrl && (
          <div className="relative mt-4 aspect-square overflow-hidden rounded-xl">
            <Image src={resultUrl} alt="" fill className="object-cover" unoptimized />
          </div>
        )}

        {error && <p className="mt-3 text-[12px] text-red-600">{error}</p>}

        <button
          type="button"
          disabled={running}
          onClick={() => void handleRun()}
          className="btn-primary mt-4 w-full"
        >
          {running ? <Loader2 className="h-4 w-4 animate-spin" /> : <Play className="h-4 w-4" />}
          运行工作流
        </button>
      </aside>
    </div>
  );
}
