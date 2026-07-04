"use client";



import { useEffect, useLayoutEffect, useRef, useState } from "react";

import { createPortal } from "react-dom";

import { Check, ChevronDown } from "lucide-react";

import {

  COMPOSE_MODES,

  getComposeMode,

  type ComposeModeId,

} from "@/lib/compose-modes";

import { cn } from "@/lib/utils";
import { useTranslations } from "@/lib/i18n";

const MENU_EST_HEIGHT = 220;;



/** 堆友式五档模式选择 — 智能体 / 照片 / 视频 / 文字 / 数字人 */

export function ComposeModePicker({

  value,

  onChange,

  className,

  triggerClassName,

  menuAlign = "left",

  preferPlacement = "auto",

}: {

  value: ComposeModeId;

  onChange: (mode: ComposeModeId) => void;

  className?: string;

  triggerClassName?: string;

  menuAlign?: "left" | "right";

  /** auto：按视口空间上下翻转，避免「智能体」被裁切 */

  preferPlacement?: "auto" | "up" | "down";

}) {
  const { t } = useTranslations();
  const [open, setOpen] = useState(false);

  const [placement, setPlacement] = useState<"up" | "down">("up");

  const [menuStyle, setMenuStyle] = useState<{ top: number; left: number; width: number } | null>(

    null

  );

  const rootRef = useRef<HTMLDivElement>(null);

  const triggerRef = useRef<HTMLButtonElement>(null);

  const current = getComposeMode(value);

  const Icon = current.icon;



  const updateMenuPosition = () => {

    const trigger = triggerRef.current;

    if (!trigger) return;

    const rect = trigger.getBoundingClientRect();

    const spaceAbove = rect.top;

    const spaceBelow = window.innerHeight - rect.bottom;

    let next: "up" | "down" = "up";

    if (preferPlacement === "down") {

      next = "down";

    } else if (preferPlacement === "up") {

      next = "up";

    } else if (spaceBelow >= MENU_EST_HEIGHT && spaceBelow > spaceAbove) {

      next = "down";

    } else if (spaceAbove < MENU_EST_HEIGHT && spaceBelow > spaceAbove) {

      next = "down";

    }

    setPlacement(next);

    const top =

      next === "up" ? rect.top - 8 : rect.bottom + 8;

    const left = menuAlign === "right" ? rect.right : rect.left;

    setMenuStyle({ top, left, width: Math.max(rect.width, 168) });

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

  }, [open, menuAlign, preferPlacement]);



  useEffect(() => {

    if (!open) return;

    const close = (e: MouseEvent) => {

      const target = e.target as Node;

      if (rootRef.current?.contains(target)) return;

      if (document.getElementById("studio-compose-mode-menu-portal")?.contains(target)) return;

      setOpen(false);

    };

    document.addEventListener("mousedown", close);

    return () => document.removeEventListener("mousedown", close);

  }, [open]);



  const menu =

    open && menuStyle ? (

      <div

        id="studio-compose-mode-menu-portal"

        className={cn(

          "studio-compose-mode-menu studio-compose-mode-menu-portal",

          placement === "up" && "studio-compose-mode-menu-up",

          placement === "down" && "studio-compose-mode-menu-down",

          menuAlign === "right" && "studio-compose-mode-menu-right"

        )}

        style={{

          position: "fixed",

          top: placement === "up" ? menuStyle.top : menuStyle.top,

          left: menuAlign === "right" ? undefined : menuStyle.left,

          right:

            menuAlign === "right" ? window.innerWidth - menuStyle.left : undefined,

          minWidth: menuStyle.width,

          transform: placement === "up" ? "translateY(-100%)" : undefined,

        }}

        role="listbox"

      >

        {COMPOSE_MODES.map((mode) => {

          const ModeIcon = mode.icon;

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

              <ModeIcon className="h-4 w-4 shrink-0" strokeWidth={1.6} />

              <span className="flex-1 text-left">{t.composeModes[mode.id]}</span>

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

        <Icon className="h-4 w-4 shrink-0" strokeWidth={1.6} />

        <span className="min-w-0 truncate">{t.composeModes[current.id]}</span>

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


