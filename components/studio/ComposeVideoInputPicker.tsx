"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Check, ChevronDown, Clapperboard } from "lucide-react";
import {
  COMPOSE_VIDEO_INPUT_MODES,
  getComposeVideoInputMode,
  type ComposeVideoInputModeId,
} from "@/lib/compose-models";
import { cn } from "@/lib/utils";

const PORTAL_ID = "studio-compose-video-input-menu-portal";

/** 视频模式 — 文/图生视频 子选择 */
export function ComposeVideoInputPicker({
  value,
  onChange,
  className,
  triggerClassName,
}: {
  value: ComposeVideoInputModeId;
  onChange: (mode: ComposeVideoInputModeId) => void;
  className?: string;
  triggerClassName?: string;
}) {
  const [open, setOpen] = useState(false);
  const [menuStyle, setMenuStyle] = useState<{ top: number; left: number; width: number } | null>(
    null
  );
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const current = getComposeVideoInputMode(value);

  const updateMenuPosition = () => {
    const trigger = triggerRef.current;
    if (!trigger) return;
    const rect = trigger.getBoundingClientRect();
    setMenuStyle({
      top: rect.top - 8,
      left: rect.left,
      width: Math.max(rect.width, 148),
    });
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
  }, [open]);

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
        className="studio-compose-mode-menu studio-compose-mode-menu-portal"
        style={{
          position: "fixed",
          top: menuStyle.top,
          left: menuStyle.left,
          minWidth: menuStyle.width,
          transform: "translateY(-100%)",
        }}
        role="listbox"
      >
        {COMPOSE_VIDEO_INPUT_MODES.map((mode) => {
          const active = mode.id === value;
          return (
            <button
              key={mode.id}
              type="button"
              role="option"
              aria-selected={active}
              className={cn(
                "studio-compose-mode-item",
                active && "studio-compose-mode-item-active"
              )}
              onMouseDown={(e) => e.preventDefault()}
              onClick={(e) => {
                e.stopPropagation();
                onChange(mode.id);
                setOpen(false);
              }}
            >
              <span className="flex-1 text-left">{mode.label}</span>
              {active && <Check className="h-4 w-4 shrink-0 text-hermes" />}
            </button>
          );
        })}
      </div>
    ) : null;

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
        <Clapperboard className="h-4 w-4 shrink-0" strokeWidth={1.6} />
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
