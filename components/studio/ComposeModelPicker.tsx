"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Box, Check, ChevronDown } from "lucide-react";
import type { ComposeModelEntry } from "@/lib/compose-models";
import { cn } from "@/lib/utils";

const MENU_EST_HEIGHT = 420;
const PORTAL_ID = "studio-compose-model-menu-portal";

/** d.design 式模型下拉 — 标题 + VIP + 描述 + 勾选 */
export function ComposeModelPicker({
  models,
  modelIdx,
  onModelIdxChange,
  className,
  triggerClassName,
  menuAlign = "left",
}: {
  models: readonly ComposeModelEntry[];
  modelIdx: number;
  onModelIdxChange: (index: number) => void;
  className?: string;
  triggerClassName?: string;
  menuAlign?: "left" | "right";
}) {
  const [open, setOpen] = useState(false);
  const [placement, setPlacement] = useState<"up" | "down">("up");
  const [menuStyle, setMenuStyle] = useState<{ top: number; left: number; width: number } | null>(
    null
  );
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const current = models[modelIdx] ?? models[0] ?? {
    label: "未配置",
    id: "",
    description: "请在 New API 渠道中启用模型",
  };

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
    setMenuStyle({ top, left, width: Math.max(rect.width, 360) });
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
          "studio-compose-model-menu studio-compose-mode-menu-portal",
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
        {models.map((model, index) => {
          const active = index === modelIdx;
          return (
            <button
              key={`${model.id}-${index}`}
              type="button"
              role="option"
              aria-selected={active}
              className={cn(
                "studio-compose-model-item",
                active && "studio-compose-model-item-active"
              )}
              onMouseDown={(e) => e.preventDefault()}
              onClick={(e) => {
                e.stopPropagation();
                onModelIdxChange(index);
                setOpen(false);
              }}
            >
              <div className="flex min-w-0 flex-1 items-start gap-2">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[13px] font-medium text-ink">{model.label}</span>
                    {model.badge === "new" && (
                      <span className="studio-compose-model-new">New</span>
                    )}
                    {model.badge === "beta" && (
                      <span className="studio-compose-model-beta">内测</span>
                    )}
                    {model.vip && <span className="studio-compose-model-vip">VIP</span>}
                  </div>
                  <p className="mt-0.5 text-[11px] leading-snug text-slate-400">
                    {model.description}
                  </p>
                </div>
                {active && <Check className="mt-0.5 h-4 w-4 shrink-0 text-hermes" />}
              </div>
            </button>
          );
        })}
      </div>
    ) : null;

  if (!models.length || !current.id) return null;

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
        <Box className="h-4 w-4 shrink-0" strokeWidth={1.6} />
        <span className="min-w-0 truncate">{current.label}</span>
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
