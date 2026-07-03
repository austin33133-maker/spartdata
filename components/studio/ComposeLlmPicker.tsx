"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ChevronDown, Gem, Sparkles } from "lucide-react";
import {
  COMPOSE_LLM_CATALOG,
  getChatModel,
  type ChatModelOption,
} from "@/lib/chat-models";
import { cn } from "@/lib/utils";

const BRAND_ORDER = ["DeepSeek", "阿里", "Moonshot", "智谱"];
const PORTAL_ID = "studio-compose-llm-menu-portal";
const MENU_EST_HEIGHT = 240;

function groupByBrand(models: ChatModelOption[]): [string, ChatModelOption[]][] {
  const map = new Map<string, ChatModelOption[]>();
  for (const m of models) {
    const list = map.get(m.brand) ?? [];
    list.push(m);
    map.set(m.brand, list);
  }
  return BRAND_ORDER.filter((b) => map.has(b)).map((b) => [b, map.get(b)!]);
}

/** 智能体/文字 — 大语言模型分组 Pill 选择（DeepSeek / Moonshot / 智谱） */
export function ComposeLlmPicker({
  modelId,
  onModelIdChange,
  models = COMPOSE_LLM_CATALOG,
  className,
  triggerClassName,
  menuAlign = "left",
  compactLabel = false,
}: {
  modelId: string;
  onModelIdChange: (id: string) => void;
  models?: ChatModelOption[];
  className?: string;
  triggerClassName?: string;
  menuAlign?: "left" | "right";
  /** d.design Agent 模式 — 触发器显示「旗舰」而非具体模型名 */
  compactLabel?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [placement, setPlacement] = useState<"up" | "down">("up");
  const [menuStyle, setMenuStyle] = useState<{ top: number; left: number; width: number } | null>(
    null
  );
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const current = getChatModel(modelId, models);
  const groups = groupByBrand(models);

  const updateMenuPosition = () => {
    const trigger = triggerRef.current;
    if (!trigger) return;
    const rect = trigger.getBoundingClientRect();
    const spaceAbove = rect.top;
    const spaceBelow = window.innerHeight - rect.bottom;
    let next: "up" | "down" = "up";
    if (spaceBelow >= MENU_EST_HEIGHT && spaceBelow > spaceAbove) {
      next = "down";
    } else if (spaceAbove < MENU_EST_HEIGHT && spaceBelow > spaceAbove) {
      next = "down";
    }
    setPlacement(next);
    const top = next === "up" ? rect.top - 8 : rect.bottom + 8;
    const left = menuAlign === "right" ? rect.right : rect.left;
    setMenuStyle({ top, left, width: Math.max(rect.width, 300) });
  };

  useLayoutEffect(() => {
    if (!open) {
      setMenuStyle(null);
      return;
    }
    updateMenuPosition();
    window.addEventListener("resize", updateMenuPosition);
    window.addEventListener("scroll", updateMenuPosition, true);
    return () => {
      window.removeEventListener("resize", updateMenuPosition);
      window.removeEventListener("scroll", updateMenuPosition, true);
    };
  }, [open, menuAlign]);

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => {
      const target = e.target as Node;
      if (rootRef.current?.contains(target)) return;
      if (document.getElementById(PORTAL_ID)?.contains(target)) return;
      setOpen(false);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [open]);

  const menu =
    open && menuStyle ? (
      <div
        id={PORTAL_ID}
        className={cn(
          "studio-compose-llm-menu studio-compose-mode-menu-portal",
          menuAlign === "right" && "studio-compose-mode-menu-right"
        )}
        style={{
          position: "fixed",
          top: menuStyle.top,
          left: menuAlign === "right" ? undefined : menuStyle.left,
          right: menuAlign === "right" ? window.innerWidth - menuStyle.left : undefined,
          minWidth: menuStyle.width,
          transform: placement === "up" ? "translateY(-100%)" : undefined,
        }}
        role="listbox"
      >
        <p className="studio-compose-llm-menu-title">大语言模型</p>
        <div className="space-y-2 p-2">
          {groups.map(([brand, brandModels]) => (
            <div key={brand} className="studio-compose-llm-brand-block">
              <p className="studio-compose-llm-brand-label">{brand}</p>
              <div className="flex flex-wrap gap-1.5">
                {brandModels.map((model) => {
                  const active = model.id === modelId;
                  return (
                    <button
                      key={model.id}
                      type="button"
                      role="option"
                      aria-selected={active}
                      className={cn(
                        "studio-compose-llm-pill",
                        active && "studio-compose-llm-pill-active"
                      )}
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={(e) => {
                        e.stopPropagation();
                        onModelIdChange(model.id);
                        setOpen(false);
                      }}
                    >
                      {model.name}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    ) : null;

  if (!models.length) return null;

  return (
    <div ref={rootRef} className={cn("relative z-20", className)}>
      <button
        ref={triggerRef}
        type="button"
        className={cn("studio-compose-mode-trigger", triggerClassName)}
        aria-expanded={open}
        aria-haspopup="listbox"
        onMouseDown={(e) => e.stopPropagation()}
        onClick={(e) => {
          e.stopPropagation();
          setOpen((v) => !v);
        }}
      >
        {compactLabel ? (
          <Gem className="h-4 w-4 shrink-0" strokeWidth={1.6} />
        ) : (
          <Sparkles className="h-4 w-4 shrink-0" strokeWidth={1.6} />
        )}
        <span className="min-w-0 truncate">{compactLabel ? "旗舰" : current.name}</span>
        <ChevronDown
          className={cn(
            "h-3.5 w-3.5 shrink-0 opacity-50 transition",
            open && "rotate-180"
          )}
        />
      </button>

      {typeof document !== "undefined" && menu ? createPortal(menu, document.body) : null}
    </div>
  );
}
