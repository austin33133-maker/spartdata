import Link from "next/link";
import type { ModelItem } from "@/lib/types";
import { cn, formatNumber } from "@/lib/utils";
import { Star, Download } from "lucide-react";
import { ModelThemeCover } from "@/components/platform/ModelThemeCover";

interface ModelCardProps {
  model: ModelItem;
  className?: string;
}

export function ModelCard({ model, className }: ModelCardProps) {
  const href =
    model.type === "workflow"
      ? `/modelinfo/${model.id}`
      : `/modelinfo/${model.id}`;

  return (
    <Link
      href={href}
      className={cn("surface-card group block hover:shadow-md", className)}
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-[var(--bg-subtle)]">
        <ModelThemeCover
          modelId={model.id}
          label={model.name}
          type={model.type}
          category={model.tags[0]}
          className="absolute inset-0 h-full w-full transition duration-150"
        />
        {model.featured && (
          <span className="absolute left-2 top-2 rounded bg-red-500 px-2 py-0.5 text-xs text-white">
            热门
          </span>
        )}
        <span className="absolute right-2 top-2 rounded bg-black/60 px-2 py-0.5 text-xs text-white">
          {model.type === "workflow"
            ? "工作流"
            : model.type === "lora"
              ? "LoRA"
              : model.type === "video"
                ? "视频"
                : "Checkpoint"}
        </span>
      </div>
      <div className="p-3">
        <h3 className="truncate font-medium text-ink">{model.name}</h3>
        <p className="mt-1 text-xs text-slate-500">{model.author}</p>
        <div className="mt-2 flex items-center gap-3 text-xs text-slate-400">
          <span className="flex items-center gap-0.5">
            <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
            {model.rating}
          </span>
          <span className="flex items-center gap-0.5">
            <Download className="h-3 w-3" />
            {formatNumber(model.downloads)}
          </span>
          <span>{model.usage} 使用</span>
        </div>
        <div className="mt-2 flex flex-wrap gap-1">
          {model.tags.slice(0, 2).map((tag) => (
            <span
              key={tag}
              className="rounded bg-[var(--bg-subtle)] px-1.5 py-0.5 text-xs text-slate-600"
            >
              {tag}
            </span>
          ))}
        </div>
      </div>
    </Link>
  );
}
