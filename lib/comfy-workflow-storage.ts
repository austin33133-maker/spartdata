import type { ComfyNode } from "./comfy-nodes";

const STORAGE_KEY = "spart_comfy_workflows";

export interface SavedComfyWorkflow {
  id: string;
  name: string;
  nodes: ComfyNode[];
  updatedAt: string;
}

export function listSavedWorkflows(): SavedComfyWorkflow[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as SavedComfyWorkflow[]) : [];
  } catch {
    return [];
  }
}

export function saveWorkflow(name: string, nodes: ComfyNode[]): SavedComfyWorkflow {
  const entry: SavedComfyWorkflow = {
    id: `wf-local-${Date.now()}`,
    name,
    nodes,
    updatedAt: new Date().toISOString(),
  };
  const list = [entry, ...listSavedWorkflows()].slice(0, 20);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  return entry;
}

export function exportWorkflowJson(nodes: ComfyNode[], name = "Comfy Workflow"): string {
  return JSON.stringify({ name, nodes, version: 1 }, null, 2);
}

export function importWorkflowJson(raw: string): ComfyNode[] {
  const data = JSON.parse(raw) as { nodes?: ComfyNode[] };
  if (!Array.isArray(data.nodes)) throw new Error("Invalid workflow JSON");
  return data.nodes;
}

export async function shareWorkflowToCommunity(
  name: string,
  description: string
): Promise<void> {
  const res = await fetch("/api/studio/models/community", {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, description, type: "workflow", baseModel: "ComfyUI" }),
  });
  if (!res.ok) {
    const data = await res.json();
    throw new Error(data.error || "Share failed");
  }
}
