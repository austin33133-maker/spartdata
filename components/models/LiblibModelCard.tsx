import Link from "next/link";
import type { ModelItem } from "@/lib/types";
import { cn, formatNumber } from "@/lib/utils";
import { useTranslations } from "@/lib/i18n";
import { getModelCtaHref, getModelCtaKey, getTypeBadgeKey } from "@/lib/model-cta";
import { ModelThemeCover } from "@/components/platform/ModelThemeCover";

interface LiblibModelCardProps {
  model: ModelItem;
  exclusive?: boolean;
}

export function LiblibModelCard({ model, exclusive }: LiblibModelCardProps) {
  const { t } = useTranslations();
  const ctaKey = getModelCtaKey(model);
  const ctaLabel = t.card[ctaKey];
  const typeLabel = getTypeBadgeKey(model);
  const isVideo = model.type === "video";
  const href = `/modelinfo/${model.id}`;
  const actionHref = getModelCtaHref(model);

  return (
    <div className="surface-card group relative">
      <Link href={href} className="block">
        <div
          className={cn(
            "relative w-full overflow-hidden",
            isVideo ? "aspect-video" : "aspect-[3/4]"
          )}
        >
          <ModelThemeCover
            modelId={model.id}
            label={model.name}
            type={model.type}
            category={model.tags[0]}
            className="absolute inset-0 h-full w-full transition duration-300 group-hover:brightness-[1.02]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/20 to-transparent" />

          <div className="absolute left-2.5 top-2.5 flex flex-wrap gap-1">
            <span className="rounded-md bg-white/15 px-2 py-0.5 text-[10px] font-medium text-white backdrop-blur-md">
              {typeLabel}
            </span>
            <span className="rounded-md bg-hermes/90 px-2 py-0.5 text-[10px] font-semibold text-white">
              {model.baseModel}
            </span>
          </div>

          {(exclusive || model.exclusive || model.featured) && (
            <span className="absolute right-2.5 top-2.5 rounded-md bg-hermes px-2 py-0.5 text-[10px] font-semibold text-white">
              {model.exclusive || exclusive ? t.card.pick : t.card.featured}
            </span>
          )}

          <div className="absolute bottom-0 left-0 right-0 p-3.5">
            <h3 className="line-clamp-2 text-sm font-semibold leading-snug tracking-tight text-white">
              {model.name}
            </h3>
            <div className="num-tabular mt-2 flex items-center justify-between gap-2 border-t border-white/10 pt-2 text-[11px] text-white/75">
              <span className="truncate">{model.author}</span>
              <span className="shrink-0">
                {formatNumber(model.downloads || model.likes)} {t.card.downloads}
              </span>
            </div>
          </div>
        </div>
      </Link>

      <Link
        href={actionHref}
        onClick={(e) => e.stopPropagation()}
        className="btn-secondary absolute bottom-3 right-3 z-10 min-h-[32px] px-3 py-0 text-[11px] opacity-0 transition duration-150 group-hover:opacity-100"
      >
        {ctaLabel}
      </Link>
    </div>
  );
}

export function LiblibModelCardGrid({
  models,
  className,
}: {
  models: ModelItem[];
  className?: string;
}) {
  return (
    <div
      className={cn(
        "grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 xl:grid-cols-5",
        className
      )}
    >
      {models.map((model, i) => (
        <LiblibModelCard key={model.id} model={model} exclusive={model.exclusive ?? i % 5 === 0} />
      ))}
    </div>
  );
}
