"use client";

import Image from "next/image";
import { Skeleton } from "@/components/ui/Skeleton";
import { useTranslations } from "@/lib/i18n";
import type { AgentGenerationSlot, AgentGenerationState } from "@/lib/use-agent-canvas";
import { cn } from "@/lib/utils";

/** d.design 式 — 对话内固定尺寸占位 + 结果淡入 */
export function AgentGenerationSlots({ generation }: { generation?: AgentGenerationState }) {
  const { t } = useTranslations();
  if (!generation?.slots.length) return null;

  return (
    <div className="agent-gen-slots agent-chat-panel-msg">
      <div className="agent-gen-slots-head">
        <span className="text-[11px] text-slate-400">{t.agent.generatingModel}</span>
        <span className="agent-gen-slots-status">{t.agent.generating}…</span>
      </div>
      <ul className="agent-gen-slots-list">
        {generation.slots.map((slot) => (
          <AgentGenerationSlotCard key={slot.id} slot={slot} />
        ))}
      </ul>
    </div>
  );
}

function AgentGenerationSlotCard({ slot }: { slot: AgentGenerationSlot }) {
  const { t } = useTranslations();
  const label =
    slot.label ??
    (slot.labelKey ? t.agent[slot.labelKey] : slot.id);
  const busy = slot.status === "pending" || slot.status === "running";

  return (
    <li
      className={cn(
        "agent-gen-slot",
        slot.status === "done" && "agent-gen-slot-done",
        slot.status === "error" && "agent-gen-slot-error"
      )}
    >
      <div className="agent-gen-slot-media">
        {slot.url ? (
          <Image
            src={slot.url}
            alt={label}
            width={512}
            height={512}
            unoptimized
            className="agent-gen-slot-img"
          />
        ) : (
          <Skeleton className="agent-gen-slot-skeleton" />
        )}
        {busy && <span className="agent-gen-slot-shimmer" aria-hidden />}
      </div>
      <p className="agent-gen-slot-label">{label}</p>
      {slot.status === "error" && (
        <p className="agent-gen-slot-error-text">{slot.error ?? t.ui.genFailed}</p>
      )}
    </li>
  );
}
