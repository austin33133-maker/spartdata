"use client";

import { useEffect, useState } from "react";
import { ImagePlus } from "lucide-react";
import { cn } from "@/lib/utils";
import { useTranslations } from "@/lib/i18n";
import { peekComposeRef } from "@/lib/compose-ref";
import { ComposeRefPickerModal } from "./ComposeRefPickerModal";

/** 创作框参考图槽 — 点击打开 d.design 式参考图选择弹窗 */
export function ComposeRefSlots({
  mode,
  videoInputMode,
  refName,
  hasRef,
  onRefChange,
  endRefName,
  hasEndRef,
  onEndRefChange,
  slotClassName,
}: {
  mode: "image" | "video";
  videoInputMode?: string;
  refName: string | null;
  hasRef: boolean;
  onRefChange: (has: boolean, name: string | null) => void;
  endRefName?: string | null;
  hasEndRef?: boolean;
  onEndRefChange?: (has: boolean, name: string | null) => void;
  slotClassName?: string;
}) {
  const { t } = useTranslations();
  const [pickerOpen, setPickerOpen] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const showEndFrame = mode === "video" && videoInputMode !== "text";

  useEffect(() => {
    if (hasRef) setPreview(peekComposeRef());
    else setPreview(null);
  }, [hasRef, refName]);

  const label = mode === "video" ? t.compose.startFrame : t.compose.refLabel;

  return (
    <>
      <div className={cn("flex shrink-0 gap-2", showEndFrame && "flex-col sm:flex-row")}>
        <button
          type="button"
          onClick={() => setPickerOpen(true)}
          className={cn("studio-ref-slot", preview && "studio-ref-slot-filled", slotClassName)}
          title={label}
        >
          {preview ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={preview} alt="" className="h-full w-full rounded-[10px] object-cover" />
          ) : (
            <>
              <ImagePlus className="h-5 w-5 text-slate-400" />
              <span className="text-[11px] text-slate-500">{label}</span>
            </>
          )}
        </button>

        {showEndFrame && onEndRefChange && (
          <button
            type="button"
            onClick={() => setPickerOpen(true)}
            className={cn("studio-ref-slot", hasEndRef && "studio-ref-slot-filled", slotClassName)}
            title={t.compose.endFrame}
          >
            {endRefName || hasEndRef ? (
              <span className="text-[10px] font-medium text-hermes">{endRefName ?? "OK"}</span>
            ) : (
              <>
                <ImagePlus className="h-5 w-5 text-slate-400" />
                <span className="text-[11px] text-slate-500">{t.compose.endFrame}</span>
              </>
            )}
          </button>
        )}
      </div>

      <ComposeRefPickerModal
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        onConfirm={(items) => {
          const item = items[0];
          if (!item) return;
          onRefChange(true, item.label ?? t.compose.refLabel);
          setPreview(peekComposeRef());
        }}
      />
    </>
  );
}
