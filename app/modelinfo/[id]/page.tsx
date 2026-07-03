"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Download, Heart, Star } from "lucide-react";
import { PlatformShell } from "@/components/platform";
import { ModelThemeCover } from "@/components/platform/ModelThemeCover";
import { getModel } from "@/lib/data";
import { getModelCtaHref, getModelCtaKey, getTypeBadgeKey } from "@/lib/model-cta";
import { useTranslations } from "@/lib/i18n";
import { formatNumber } from "@/lib/utils";

export default function ModelInfoPage() {
  const params = useParams();
  const id = params.id as string;
  const model = getModel(id);
  const { t } = useTranslations();
  const ctaKey = model ? getModelCtaKey(model) : "useModel";
  const [activeCover, setActiveCover] = useState(0);

  const gallery = useMemo(() => {
    if (!model) return [] as string[];
    const count = model.covers?.length ? model.covers.length : 2;
    return Array.from({ length: count }, (_, i) => `${model.id}-${i}`);
  }, [model]);

  if (!model) {
    return (
      <PlatformShell showFloatingPrompt={false}>
        <div className="p-16 text-center">
          <p>{t.modelInfo.notFound}</p>
          <Link href="/" className="mt-4 inline-block text-hermes hover:underline">
            {t.modelInfo.backHome}
          </Link>
        </div>
      </PlatformShell>
    );
  }

  return (
    <PlatformShell showFloatingPrompt={false}>
      <div className="mx-auto max-w-6xl px-5 py-8">
        <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
          <div>
            <div className="surface-card relative aspect-[4/5] overflow-hidden bg-[var(--bg-subtle)]">
              <ModelThemeCover
                modelId={gallery[activeCover] || model.id}
                label={model.name}
                type={model.type}
                category={model.tags[0]}
                className="absolute inset-0 h-full w-full"
              />
            </div>
            <div className="mt-3 flex gap-2 overflow-x-auto">
              {gallery.map((seed, idx) => (
                <button
                  key={seed}
                  type="button"
                  onClick={() => setActiveCover(idx)}
                  className={`relative h-16 w-16 shrink-0 overflow-hidden rounded-xl ring-2 ${activeCover === idx ? "ring-hermes" : "ring-transparent"}`}
                >
                  <ModelThemeCover
                    modelId={seed}
                    type={model.type}
                    category={model.tags[0]}
                    className="absolute inset-0 h-full w-full"
                  />
                </button>
              ))}
            </div>
            <h2 className="mt-8 text-lg font-semibold text-ink">{t.modelInfo.samples}</h2>
          </div>

          <div className="surface-panel p-6">
            <div className="flex flex-wrap gap-2">
              <span className="chip-active !px-2.5 !py-1 !text-[11px]">
                {getTypeBadgeKey(model)}
              </span>
              <span className="chip !px-2.5 !py-1 !text-[11px]">
                {model.baseModel}
              </span>
            </div>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight text-ink">{model.name}</h1>
            <p className="mt-1 text-sm text-slate-500">by {model.author}</p>
            <div className="mt-4 flex gap-4 text-sm text-slate-500">
              <span className="flex items-center gap-1">
                <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                {model.rating}
              </span>
              <span className="flex items-center gap-1">
                <Download className="h-4 w-4" />
                {formatNumber(model.downloads)}
              </span>
              <span className="flex items-center gap-1">
                <Heart className="h-4 w-4" />
                {formatNumber(model.likes)}
              </span>
            </div>
            <p className="mt-4 text-sm text-slate-600">
              <strong>{t.modelInfo.baseModel}:</strong> {model.baseModel}
            </p>
            {model.triggerWords && (
              <p className="mt-1 text-sm text-slate-600">
                <strong>{t.modelInfo.triggerWords}:</strong> {model.triggerWords}
              </p>
            )}
            <p className="mt-4 text-slate-600">{model.description}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {model.tags.map((tag) => (
                <span key={tag} className="chip !px-2.5 !py-1 !text-xs">
                  {tag}
                </span>
              ))}
            </div>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href={getModelCtaHref(model)} className="btn-primary px-6">
                {t.card[ctaKey]}
              </Link>
              <Link href={`/ai-tool/image-generator?modelid=${model.id}`} className="btn-secondary px-6">
                {t.creation.imageTitle}
              </Link>
              <Link href={`/generate?model=${model.id}`} className="btn-secondary px-6">
                WebUI
              </Link>
            </div>
          </div>
        </div>
      </div>
    </PlatformShell>
  );
}
