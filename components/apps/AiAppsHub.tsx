"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import Image from "next/image";
import { Loader2, Upload, Zap } from "lucide-react";
import { PlatformShell } from "@/components/platform";
import { AI_APP_TOOLS, getAiApp, type AiAppTool } from "@/lib/ai-apps";
import {
  inpaintImage,
  removeBackground,
  upscaleImage,
  expandImage,
  lineartImage,
  swapBackground,
  productRefineImage,
} from "@/lib/api";
import { loadAssetHistory, saveAssetRecord, syncAssetHistoryFromServer } from "@/lib/asset-history";
import type { AssetRecord } from "@/lib/asset-history";
import { useAuth } from "@/lib/auth-context";
import { authLoginUrl } from "@/lib/auth-routes";
import { useTranslations } from "@/lib/i18n";
import { cn } from "@/lib/utils";

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export function AiAppsHub() {
  const searchParams = useSearchParams();
  const { t, tf } = useTranslations();
  const { user, isLoggedIn, syncQuotaFromServer } = useAuth();

  const initialTool = searchParams.get("tool") || "upscale";
  const [toolId, setToolId] = useState(initialTool);
  const [scale, setScale] = useState(2);
  const [inpaintPrompt, setInpaintPrompt] = useState("");
  const [uploadPreview, setUploadPreview] = useState<string | null>(null);
  const [uploadDataUrl, setUploadDataUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<AssetRecord[]>([]);
  const [filter, setFilter] = useState<"all" | "image">("all");

  const tool = getAiApp(toolId) || AI_APP_TOOLS[0];

  const refreshHistory = useCallback(async () => {
    if (isLoggedIn) {
      const merged = await syncAssetHistoryFromServer();
      setHistory(merged.filter((r) => r.source === "app" || r.toolId));
    } else {
      setHistory(loadAssetHistory().filter((r) => r.source === "app" || r.toolId));
    }
  }, [isLoggedIn]);

  useEffect(() => {
    void refreshHistory();
  }, [refreshHistory]);

  useEffect(() => {
    const q = searchParams.get("tool");
    if (q) setToolId(q);
  }, [searchParams]);

  const labels = t.apps;

  const toolName = (item: AiAppTool) => {
    const key = item.nameKey as keyof typeof labels;
    return labels[key] || item.id;
  };

  const imageTools = useMemo(() => AI_APP_TOOLS.filter((a) => a.category === "image"), []);
  const commerceTools = useMemo(() => AI_APP_TOOLS.filter((a) => a.category === "commerce"), []);

  const onUpload = async (file: File | null) => {
    if (!file) return;
    const url = await fileToDataUrl(file);
    setUploadPreview(url);
    setUploadDataUrl(url);
  };

  const handleGenerate = async () => {
    if (!isLoggedIn) {
      window.location.href = authLoginUrl(`/ai-tool/apps?tool=${tool.id}`);
      return;
    }
    if (!uploadDataUrl) {
      setError(labels.uploadRequired);
      return;
    }
    if (tool.needsPrompt && !inpaintPrompt.trim()) {
      setError(labels.promptRequired);
      return;
    }

    if ((user?.quota ?? user?.credits ?? 0) < tool.cost) {
      setError(labels.failed);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      let result;
      if (tool.op === "upscale") {
        result = await upscaleImage(uploadDataUrl, scale, user?.apiKey, tool.model);
      } else if (tool.op === "remove-bg") {
        result = await removeBackground(uploadDataUrl, user?.apiKey, tool.model);
      } else if (tool.op === "inpaint") {
        result = await inpaintImage(uploadDataUrl, inpaintPrompt, user?.apiKey, tool.model);
      } else if (tool.op === "expand") {
        result = await expandImage(uploadDataUrl, user?.apiKey, tool.model);
      } else if (tool.op === "lineart") {
        result = await lineartImage(uploadDataUrl, user?.apiKey, tool.model);
      } else if (tool.op === "swap-bg") {
        result = await swapBackground(uploadDataUrl, inpaintPrompt, user?.apiKey, tool.model);
      } else {
        result = await productRefineImage(uploadDataUrl, user?.apiKey, tool.model);
      }

      const url =
        result.url ||
        (result.b64_json ? `data:image/png;base64,${result.b64_json}` : undefined);

      if (!url) {
        setError(result.revised_prompt ? labels.pendingMapping : labels.failed);
        return;
      }

      await saveAssetRecord({
        type: "image",
        url,
        prompt: tool.op === "inpaint" ? inpaintPrompt : toolName(tool),
        model: tool.model,
        source: "app",
        toolId: tool.id,
      });
      await syncQuotaFromServer();
      await refreshHistory();
    } catch (e) {
      setError(e instanceof Error ? e.message : labels.failed);
    } finally {
      setLoading(false);
    }
  };

  const filteredHistory = history.filter((h) => {
    if (filter === "image") return h.type === "image";
    return true;
  });

  return (
    <PlatformShell showFloatingPrompt={false} showPromoModal={false}>
      <div className="flex h-[calc(100vh-7rem)] min-h-0">
        {/* Tool sidebar */}
        <aside className="w-[200px] shrink-0 overflow-y-auto border-r border-[#e8ecf1] bg-white px-2 py-4">
          <p className="px-2 text-[11px] font-semibold uppercase tracking-wide text-slate-400">
            {labels.imageProcessing}
          </p>
          <div className="mt-2 space-y-0.5">
            {imageTools.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setToolId(item.id)}
                className={cn(
                  "w-full rounded-xl px-2.5 py-2 text-left text-[12px] transition",
                  toolId === item.id
                    ? "bg-hermes/10 font-medium text-hermes"
                    : "text-slate-600 hover:bg-[#f7f8fa]"
                )}
              >
                {toolName(item)}
              </button>
            ))}
          </div>
          <p className="mt-4 px-2 text-[11px] font-semibold uppercase tracking-wide text-slate-400">
            {labels.commerce}
          </p>
          <div className="mt-2 space-y-0.5">
            {commerceTools.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setToolId(item.id)}
                className={cn(
                  "w-full rounded-xl px-2.5 py-2 text-left text-[12px] transition",
                  toolId === item.id
                    ? "bg-hermes/10 font-medium text-hermes"
                    : "text-slate-600 hover:bg-[#f7f8fa]"
                )}
              >
                {toolName(item)}
              </button>
            ))}
          </div>
        </aside>

        {/* Control panel */}
        <section className="flex w-[400px] shrink-0 flex-col border-r border-[#e8ecf1] bg-[#fafbfd] p-5">
          <h1 className="text-lg font-bold text-ink">{toolName(tool)}</h1>
          <p className="mt-1 text-[12px] text-slate-500">
            {labels[tool.descKey as keyof typeof labels] || ""} · {tool.model}
          </p>

          <label className="mt-5 flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#e8ecf1] bg-white py-10 transition hover:border-hermes/30">
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => void onUpload(e.target.files?.[0] || null)}
            />
            {uploadPreview ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={uploadPreview} alt="" className="max-h-40 rounded-xl object-contain" />
            ) : (
              <>
                <Upload className="h-8 w-8 text-slate-300" />
                <span className="mt-2 text-[12px] text-slate-500">{labels.uploadHint}</span>
              </>
            )}
          </label>

          {tool.op === "upscale" && (
            <div className="mt-4">
              <label className="text-[12px] font-medium text-slate-600">{labels.scale}</label>
              <input
                type="range"
                min={1.5}
                max={tool.maxScale || 4}
                step={0.5}
                value={scale}
                onChange={(e) => setScale(Number(e.target.value))}
                className="mt-2 w-full accent-hermes"
              />
              <p className="text-right text-[11px] text-slate-500">{scale.toFixed(1)}×</p>
            </div>
          )}

          {(tool.op === "inpaint" || tool.op === "swap-bg") && (
            <textarea
              value={inpaintPrompt}
              onChange={(e) => setInpaintPrompt(e.target.value)}
              placeholder={labels.inpaintPlaceholder}
              rows={3}
              className="mt-4 w-full rounded-xl border border-[#e8ecf1] bg-white px-3 py-2 text-sm outline-none focus:border-hermes/40"
            />
          )}

          {error && (
            <p className="mt-3 rounded-xl bg-rose-50 px-3 py-2 text-[12px] text-rose-700">{error}</p>
          )}

          <button
            type="button"
            disabled={loading}
            onClick={() => void handleGenerate()}
            className="mt-auto flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 py-3 text-sm font-semibold text-white disabled:opacity-50"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <>
                <Zap className="h-4 w-4 text-amber-200" />
                {labels.generate} · {tf(labels.costPt, { cost: String(tool.cost) })}
              </>
            )}
          </button>
        </section>

        {/* History grid */}
        <section className="min-w-0 flex-1 overflow-y-auto bg-white p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-ink">{labels.history}</h2>
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value as "all" | "image")}
              className="rounded-lg border border-[#e8ecf1] px-2 py-1 text-[12px]"
            >
              <option value="all">{labels.filterAll}</option>
              <option value="image">{labels.filterImage}</option>
            </select>
          </div>

          {filteredHistory.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-24 text-center">
              <div className="mb-3 h-16 w-16 rounded-2xl bg-[#f7f8fa]" />
              <p className="text-sm text-slate-400">{labels.emptyHistory}</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-3 xl:grid-cols-4">
              {filteredHistory.map((item) => (
                <div
                  key={item.id}
                  className="overflow-hidden rounded-xl border border-[#e8ecf1] bg-white shadow-sm"
                >
                  <div className="relative aspect-square bg-[#f7f8fa]">
                    <Image src={item.url} alt="" fill className="object-cover" unoptimized />
                  </div>
                  <div className="p-2">
                    <p className="truncate text-[11px] font-medium text-ink">{item.prompt}</p>
                    <p className="text-[10px] text-slate-400">{item.model}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </PlatformShell>
  );
}
