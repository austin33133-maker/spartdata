"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { cn } from "@/lib/utils";

export interface ToastItem {
  id: string;
  message: string;
  undoLabel?: string;
  onUndo?: () => void;
  durationMs?: number;
}

interface ToastContextValue {
  push: (toast: Omit<ToastItem, "id">) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used within ToastProvider");
  return ctx;
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const timers = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());

  const dismiss = useCallback((id: string) => {
    const t = timers.current.get(id);
    if (t) clearTimeout(t);
    timers.current.delete(id);
    setItems((prev) => prev.filter((x) => x.id !== id));
  }, []);

  const push = useCallback(
    (toast: Omit<ToastItem, "id">) => {
      const id = `toast_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
      const item: ToastItem = { ...toast, id };
      setItems((prev) => [...prev, item]);
      const ms = toast.durationMs ?? (toast.onUndo ? 5000 : 3500);
      timers.current.set(
        id,
        setTimeout(() => dismiss(id), ms)
      );
    },
    [dismiss]
  );

  useEffect(() => {
    return () => {
      timers.current.forEach((t) => clearTimeout(t));
    };
  }, []);

  const value = useMemo(() => ({ push }), [push]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        className="pointer-events-none fixed bottom-6 left-1/2 z-[9999] flex w-full max-w-md -translate-x-1/2 flex-col gap-2 px-4"
        aria-live="polite"
      >
        {items.map((item) => (
          <div
            key={item.id}
            className="pointer-events-auto flex items-center justify-between gap-3 rounded-lg border border-[var(--border)] bg-white px-4 py-3 shadow-lg"
          >
            <p className="text-[13px] leading-relaxed text-zinc-700">{item.message}</p>
            {item.onUndo && item.undoLabel ? (
              <button
                type="button"
                className="shrink-0 text-[13px] font-semibold text-hermes hover:underline"
                onClick={() => {
                  item.onUndo?.();
                  dismiss(item.id);
                }}
              >
                {item.undoLabel}
              </button>
            ) : (
              <button
                type="button"
                className="shrink-0 text-[12px] text-zinc-400 hover:text-zinc-600"
                onClick={() => dismiss(item.id)}
              >
                ✕
              </button>
            )}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

/** Dangerous action with 5s undo — no modal confirm. */
export function toastWithUndo(
  push: ToastContextValue["push"],
  message: string,
  onUndo: () => void,
  undoLabel = "元に戻す"
) {
  push({ message, undoLabel, onUndo, durationMs: 5000 });
}
