"use client";

import { useCallback, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ModelThemeCover } from "@/components/platform/ModelThemeCover";
import Link from "next/link";
import { Loader2, Play, Sparkles, Upload } from "lucide-react";
import { PlatformShell } from "@/components/platform";
import { generateVideo, pollVideoTask } from "@/lib/api";
import { saveAssetRecord } from "@/lib/asset-history";
import { getModel } from "@/lib/data";
import { resolveVideoEffect, type VideoEffectPreset } from "@/lib/video-effects";
import { useAuth } from "@/lib/auth-context";
import { authLoginUrl } from "@/lib/auth-routes";

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export function VideoEffectStudio() {
  const searchParams = useSearchParams();
  const effectId = searchParams.get("effect") || searchParams.get("model");
  const model = effectId ? getModel(effectId) : null;
  const preset = useMemo(() => resolveVideoEffect(model, effectId), [model, effectId]);

  const { user, isLoggedIn, syncQuotaFromServer } = useAuth();
  const [prompt, setPrompt] = useState(preset.prompt);
  const [refImage, setRefImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState("");
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleRun = useCallback(async () => {
    if (!isLoggedIn) {
      window.location.href = authLoginUrl(`/video-generate?effect=${preset.id}`);
      return;
    }
    const balance = user?.quota ?? user?.credits ?? 0;
    if (balance < preset.cost) {
      setError("算力不足，请充值后再试");
      return;
    }

    setLoading(true);
    setError(null);
    setResultUrl(null);
    setProgress("提交特效任务…");

    try {
      const res = await generateVideo(prompt, preset.model, user?.apiKey, {
        aspect_ratio: preset.aspect_ratio,
        duration: preset.duration,
        image_url: refImage || undefined,
        effect_id: preset.id,
      });

      if (res.url) {
        setResultUrl(res.url);
        await saveAssetRecord({
          type: "video",
          url: res.url,
          prompt: `[FX] ${preset.name}: ${prompt.slice(0, 120)}`,
          model: preset.model,
          source: "generator",
        });
        await syncQuotaFromServer();
        setProgress("完成");
        return;
      }

      if (res.task_id) {
        setProgress("渲染中…");
        for (let i = 0; i < 90; i++) {
          await new Promise((r) => setTimeout(r, 3000));
          const poll = await pollVideoTask(res.task_id, user?.apiKey, preset.model);
          if (poll.url) {
            setResultUrl(poll.url);
            await saveAssetRecord({
              type: "video",
              url: poll.url,
              prompt: `[FX] ${preset.name}`,
              model: preset.model,
              source: "generator",
            });
            await syncQuotaFromServer();
            setProgress("完成");
            return;
          }
          if (poll.status === "failed") throw new Error(poll.error || "特效渲染失败");
          setProgress(`渲染中… (${i + 1}/90)`);
        }
        throw new Error("渲染超时，请稍后重试");
      }

      throw new Error(res.error || "特效任务提交失败");
    } catch (e) {
      setError(e instanceof Error ? e.message : "特效生成失败");
    } finally {
      setLoading(false);
    }
  }, [isLoggedIn, preset, prompt, refImage, syncQuotaFromServer, user?.apiKey, user?.credits, user?.quota]);

  return (
    <PlatformShell showFloatingPrompt={false}>
      <div className="page-container flex max-w-6xl flex-col gap-8 py-8 lg:flex-row">
        <section className="flex-1">
          <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-hermes">
            <Sparkles className="h-4 w-4" />
            视频特效 Studio
          </div>
          <h1 className="mt-2 text-2xl font-bold text-ink">{preset.name}</h1>
          <p className="mt-2 text-sm text-slate-500">
            模型 {preset.model} · {preset.duration}s · {preset.aspect_ratio}
          </p>

          <div className="mt-6 flex min-h-[280px] items-center justify-center rounded-2xl bg-[#0f1419] p-4">
            {loading ? (
              <div className="flex flex-col items-center gap-3 text-white/70">
                <Loader2 className="h-10 w-10 animate-spin text-hermes" />
                <p className="text-sm">{progress}</p>
              </div>
            ) : resultUrl ? (
              // eslint-disable-next-line jsx-a11y/media-has-caption
              <video src={resultUrl} controls className="max-h-[360px] rounded-xl" playsInline />
            ) : model ? (
              <div className="relative h-48 w-full max-w-md overflow-hidden rounded-xl opacity-90">
                <ModelThemeCover
                  modelId={model.id}
                  label={model.name}
                  type={model.type}
                  category={model.tags[0]}
                  className="absolute inset-0 h-full w-full"
                />
                <p className="absolute inset-0 flex items-center justify-center bg-black/40 text-sm text-white">
                  配置参数后点击「应用特效」
                </p>
              </div>
            ) : (
              <p className="text-white/40">选择特效并生成</p>
            )}
          </div>

          {error && (
            <p className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600">{error}</p>
          )}
        </section>

        <aside className="w-full shrink-0 lg:w-[360px]">
          <div className="surface-panel p-5 shadow-sm">
            <label className="field-label">特效提示词</label>
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              rows={5}
              className="textarea-field mt-2"
            />

            <label className="upload-zone mt-4 py-6">
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) void fileToDataUrl(f).then(setRefImage);
                }}
              />
              {refImage ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={refImage} alt="" className="h-20 rounded-lg object-cover" />
              ) : (
                <>
                  <Upload className="h-6 w-6 text-slate-300" />
                  <span className="mt-2 text-[12px] text-slate-500">可选：上传参考图</span>
                </>
              )}
            </label>

            <div className="mt-4 flex flex-wrap gap-1.5">
              {preset.tags.map((tag) => (
                <span key={tag} className="chip px-2 py-0.5 text-[10px]">
                  {tag}
                </span>
              ))}
            </div>

            <div className="mt-4 flex items-center justify-between text-[12px] text-slate-500">
              <span>消耗约 {preset.cost} pt</span>
              <span>余额 {user?.quota ?? user?.credits ?? 0} pt</span>
            </div>

            <button
              type="button"
              disabled={loading}
              onClick={() => void handleRun()}
              className="btn-primary mt-4 w-full py-3"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Play className="h-4 w-4" />}
              应用特效
            </button>

            <Link href="/video-effect" className="mt-3 block text-center text-[12px] text-hermes hover:underline">
              ← 浏览更多特效
            </Link>
          </div>
        </aside>
      </div>
    </PlatformShell>
  );
}
