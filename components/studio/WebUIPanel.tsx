"use client";

import { useState, useCallback } from "react";
import { useSearchParams } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { CHECKPOINTS, VAES, SAMPLERS } from "@/lib/data";
import { generateImage } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import { billingTopupUrl } from "@/lib/billing-routes";
import { saveAssetRecord } from "@/lib/asset-history";
import { PlatformShell } from "@/components/platform";
import { clampDimensions, estimateWebUICost } from "@/lib/webui-options";
import { Loader2, Dice5, Download, Palette, Upload } from "lucide-react";
import { cn } from "@/lib/utils";

export function WebUIPanel() {
  const searchParams = useSearchParams();
  const { user, syncQuotaFromServer, isLoggedIn } = useAuth();
  const comfyMode = searchParams.get("mode") === "comfy";

  const [checkpoint, setCheckpoint] = useState(searchParams.get("model") || "flux-2-pro");
  const [vae, setVae] = useState("auto");
  const [mode, setMode] = useState<"txt2img" | "img2img">("txt2img");
  const [prompt, setPrompt] = useState(searchParams.get("prompt") || "");
  const [negative, setNegative] = useState("blurry, low quality, watermark, deformed");
  const [width, setWidth] = useState(768);
  const [height, setHeight] = useState(1024);
  const [steps, setSteps] = useState(28);
  const [cfg, setCfg] = useState(7);
  const [seed, setSeed] = useState(Math.floor(Math.random() * 9999999));
  const [sampler, setSampler] = useState(SAMPLERS[0]);
  const [showAdvanced, setShowAdvanced] = useState(true);
  const [sourceImage, setSourceImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const { size } = clampDimensions(width, height);
  const cost = estimateWebUICost(width, height, steps);
  const balance = user?.quota ?? user?.credits ?? 0;

  const handleGenerate = useCallback(async () => {
    if (!prompt.trim()) {
      setError("请输入提示词");
      return;
    }
    if (mode === "img2img" && !sourceImage) {
      setError("图生图需要先上传参考图");
      return;
    }
    if (!isLoggedIn) {
      setError("请先登录后再生成");
      return;
    }
    if (balance < cost) {
      setError("余额不足，请前往控制台充值");
      return;
    }

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const res = await generateImage(prompt, checkpoint, user?.apiKey, {
        size,
        image_url: mode === "img2img" ? sourceImage || undefined : undefined,
        steps,
        cfg_scale: cfg,
        seed,
        sampler,
        negative_prompt: negative,
        vae,
      });

      const url = res.url || (res.b64_json ? `data:image/png;base64,${res.b64_json}` : null);
      if (!url) throw new Error("API 未返回图片");

      setResult(url);
      await saveAssetRecord({ type: "image", url, prompt, model: checkpoint, source: "webui" });
      await syncQuotaFromServer();
    } catch (e) {
      setError(e instanceof Error ? e.message : "生成失败");
    } finally {
      setLoading(false);
    }
  }, [
    prompt, checkpoint, user?.apiKey, isLoggedIn, balance, cost, syncQuotaFromServer,
    size, mode, sourceImage, steps, cfg, seed, sampler, negative, vae,
  ]);

  const randomSeed = () => setSeed(Math.floor(Math.random() * 9999999));

  const onUploadSource = (file: File | null) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setSourceImage(String(reader.result));
    reader.readAsDataURL(file);
  };

  return (
    <div className="flex h-full min-h-[calc(100vh-var(--header-height))] flex-col lg:flex-row">
      <div className="flex flex-1 flex-col border-r border-[var(--border)] bg-[var(--bg-base)]">
        <div className="page-header !px-5 !py-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">WebUI</p>
          <h1 className="mt-1 text-lg font-semibold tracking-tight text-ink">
            {comfyMode ? "ComfyUI · 专业面板" : "在线生图 · WebUI"}
          </h1>
          <p className="mt-1 text-[13px] text-slate-500">Steps / CFG / Sampler / Seed 已映射 Gateway · 真实扣费</p>
        </div>

        <div className="flex flex-1 items-center justify-center bg-[var(--bg-muted)] p-6">
          {loading ? (
            <div className="flex flex-col items-center gap-3 text-slate-500">
              <Loader2 className="h-10 w-10 animate-spin text-hermes" />
              <p className="text-[13px]">生成中 ({steps} steps)…</p>
            </div>
          ) : result ? (
            <div className="surface-card relative max-h-[70vh] overflow-hidden shadow-premium-lg">
              <Image src={result} alt="Generated" width={width} height={height} className="max-h-[70vh] w-auto object-contain" unoptimized />
              <a href={result} download="spartdata.png" className="btn-secondary absolute bottom-3 right-3 min-h-[36px] gap-1 border-0 bg-ink/80 px-3 py-0 text-white hover:bg-ink">
                <Download className="h-4 w-4" /> 下载
              </a>
            </div>
          ) : (
            <div className="text-center text-slate-400">
              <Palette className="mx-auto h-12 w-12 text-slate-200" strokeWidth={1.25} />
              <p className="mt-3 text-[13px]">配置参数，点击开始生图</p>
            </div>
          )}
        </div>

        {error && (
          <div className="border-t border-red-200 bg-red-50 px-4 py-2.5 text-[13px] text-red-600">
            {error}
            {error.includes("余额") && (
              <a href={billingTopupUrl()} target="_blank" rel="noopener noreferrer" className="ml-2 font-semibold underline">
                去充值
              </a>
            )}
          </div>
        )}
      </div>

      <div className="w-full shrink-0 overflow-y-auto bg-[var(--bg-base)] lg:w-[380px]">
        <div className="space-y-4 p-4 md:p-5">
          <div>
            <label className="field-label">Checkpoint</label>
            <select value={checkpoint} onChange={(e) => setCheckpoint(e.target.value)} className="select-field">
              {CHECKPOINTS.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="field-label">VAE</label>
            <select value={vae} onChange={(e) => setVae(e.target.value)} className="select-field">
              {VAES.map((v) => (
                <option key={v.id} value={v.id}>{v.name}</option>
              ))}
            </select>
          </div>

          <div className="segmented">
            {(["txt2img", "img2img"] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMode(m)}
                className={cn("flex-1", mode === m ? "segmented-item-active flex-1" : "segmented-item flex-1")}
              >
                {m === "txt2img" ? "文生图" : "图生图"}
              </button>
            ))}
          </div>

          {mode === "img2img" && (
            <label className="upload-zone py-6">
              <input type="file" accept="image/*" className="hidden" onChange={(e) => onUploadSource(e.target.files?.[0] || null)} />
              {sourceImage ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={sourceImage} alt="" className="max-h-24 rounded-[var(--radius-surface)] object-contain" />
              ) : (
                <>
                  <Upload className="h-6 w-6 text-slate-300" />
                  <span className="mt-2 text-[12px] text-slate-500">上传参考图</span>
                </>
              )}
            </label>
          )}

          <div>
            <label className="field-label">提示词</label>
            <textarea value={prompt} onChange={(e) => setPrompt(e.target.value)} rows={4} placeholder="描述你想生成的画面…" className="textarea-field mt-1" />
          </div>

          <div>
            <label className="field-label">负向提示词</label>
            <textarea value={negative} onChange={(e) => setNegative(e.target.value)} rows={2} className="textarea-field mt-1" />
          </div>

          <button type="button" onClick={() => setShowAdvanced(!showAdvanced)} className="text-[13px] font-medium text-hermes hover:underline">
            {showAdvanced ? "收起高级参数" : "展开高级参数"}
          </button>

          {showAdvanced && (
            <div className="surface-panel space-y-3 bg-[var(--bg-muted)] p-3">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="field-label !normal-case">宽度</label>
                  <input type="number" value={width} onChange={(e) => setWidth(+e.target.value)} className="select-field !mt-1" />
                </div>
                <div>
                  <label className="field-label !normal-case">高度</label>
                  <input type="number" value={height} onChange={(e) => setHeight(+e.target.value)} className="select-field !mt-1" />
                </div>
              </div>
              <div>
                <label className="field-label !normal-case">Steps · {steps}</label>
                <input type="range" min={1} max={50} value={steps} onChange={(e) => setSteps(+e.target.value)} className="mt-1 w-full accent-hermes" />
              </div>
              <div>
                <label className="field-label !normal-case">CFG · {cfg}</label>
                <input type="range" min={1} max={20} step={0.5} value={cfg} onChange={(e) => setCfg(+e.target.value)} className="mt-1 w-full accent-hermes" />
              </div>
              <div>
                <label className="field-label !normal-case">采样器</label>
                <select value={sampler} onChange={(e) => setSampler(e.target.value)} className="select-field">
                  {SAMPLERS.map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </div>
              <div className="flex items-center gap-2">
                <label className="field-label !normal-case shrink-0">Seed</label>
                <input type="number" value={seed} onChange={(e) => setSeed(+e.target.value)} className="select-field num-tabular flex-1 !mt-0" />
                <button onClick={randomSeed} className="btn-secondary min-h-[40px] min-w-[40px] p-2" type="button">
                  <Dice5 className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          <div className="border-t border-[var(--border)] pt-4">
            <div className="num-tabular mb-3 flex justify-between text-[11px] text-slate-500">
              <span>消耗约 {cost} pt · {size}</span>
              <span>余额 {balance} pt</span>
            </div>
            <button type="button" onClick={() => void handleGenerate()} disabled={loading || !isLoggedIn} className="btn-primary w-full">
              {loading ? "生成中…" : isLoggedIn ? "开始生图" : "请先登录"}
            </button>
            {!isLoggedIn && (
              <Link href="/login" className="mt-2 block text-center text-xs text-hermes hover:underline">登录</Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export function WebUIPage() {
  return (
    <PlatformShell showFloatingPrompt={false}>
      <WebUIPanel />
    </PlatformShell>
  );
}
