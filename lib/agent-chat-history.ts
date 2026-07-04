/** Canvas Agent session index — local list for DeepSeek-style history rail */

const INDEX_KEY = "spart_canvas_index";
const STORAGE_PREFIX = "spart_canvas_";

export interface AgentChatHistoryEntry {
  id: string;
  title: string;
  prompt: string;
  updatedAt: number;
  mode: "image" | "video";
  skillId?: string;
}

export interface CanvasHistorySnapshot {
  id: string;
  prompt: string;
  mode: "image" | "video";
  skillId?: string;
}

function readIndex(): AgentChatHistoryEntry[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(INDEX_KEY);
    return raw ? (JSON.parse(raw) as AgentChatHistoryEntry[]) : [];
  } catch {
    return [];
  }
}

function writeIndex(entries: AgentChatHistoryEntry[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem(INDEX_KEY, JSON.stringify(entries.slice(0, 40)));
}

export function listCanvasHistory(): AgentChatHistoryEntry[] {
  return readIndex().sort((a, b) => b.updatedAt - a.updatedAt);
}

export function upsertCanvasHistory(session: CanvasHistorySnapshot) {
  if (!session.prompt.trim()) return;
  const title =
    session.prompt.trim().slice(0, 48) + (session.prompt.trim().length > 48 ? "…" : "");
  const entry: AgentChatHistoryEntry = {
    id: session.id,
    title,
    prompt: session.prompt,
    updatedAt: Date.now(),
    mode: session.mode,
    skillId: session.skillId,
  };
  const rest = readIndex().filter((e) => e.id !== session.id);
  writeIndex([entry, ...rest]);
}

export function removeCanvasHistory(id: string) {
  writeIndex(readIndex().filter((e) => e.id !== id));
  try {
    sessionStorage.removeItem(`${STORAGE_PREFIX}${id}`);
  } catch {
    /* ignore */
  }
}

export function newCanvasSessionId(): string {
  return `c${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
}
