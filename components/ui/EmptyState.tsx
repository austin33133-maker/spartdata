import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { ButtonLink } from "./Button";

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description?: string;
  actionLabel?: string;
  actionHref?: string;
  onAction?: () => void;
  className?: string;
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  actionLabel,
  actionHref,
  onAction,
  className,
}: EmptyStateProps) {
  return (
    <div className={cn("empty-state", className)}>
      <div className="empty-state-icon">
        <Icon className="h-5 w-5 text-zinc-400" strokeWidth={1.5} />
      </div>
      <p className="mt-4 text-[15px] font-semibold text-ink">{title}</p>
      {description && (
        <p className="mt-2 max-w-sm text-[13px] leading-relaxed text-zinc-500">{description}</p>
      )}
      {actionLabel && actionHref && (
        <ButtonLink href={actionHref} className="mt-6 min-h-[40px] px-6 text-[12px]">
          {actionLabel}
        </ButtonLink>
      )}
      {actionLabel && onAction && !actionHref && (
        <button type="button" className="btn-primary mt-6 min-h-[40px] px-6 text-[12px]" onClick={onAction}>
          {actionLabel}
        </button>
      )}
    </div>
  );
}
