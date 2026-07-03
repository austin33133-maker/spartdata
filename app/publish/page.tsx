"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Box, Globe, ImageIcon, Loader2, Layers } from "lucide-react";
import { PlatformShell } from "@/components/platform";
import { EmptyState } from "@/components/ui/EmptyState";
import {
  loadAssetHistory,
  setAssetPublished,
  syncAssetHistoryFromServer,
  type AssetRecord,
} from "@/lib/asset-history";
import { useAuth } from "@/lib/auth-context";
import { useRequireAuth } from "@/lib/use-require-auth";
import { cn } from "@/lib/utils";

type PublishTab = "works" | "models";

export default function PublishPage() {
  const { user } = useAuth();
  const { ready } = useRequireAuth("/publish");
  const [tab, setTab] = useState<PublishTab>("works");
  const [assets, setAssets] = useState<AssetRecord[]>([]);
  const [busyId, setBusyId] = useState<string | null>(null);

  const [modelName, setModelName] = useState("");
  const [modelDesc, setModelDesc] = useState("");
  const [trigger, setTrigger] = useState("");
  const [modelType, setModelType] = useState<"lora" | "workflow">("lora");
  const [publishing, setPublishing] = useState(false);
  const [modelMsg, setModelMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!ready) return;
    void syncAssetHistoryFromServer().then(setAssets).catch(() => setAssets(loadAssetHistory()));
  }, [ready]);

  const togglePublish = async (item: AssetRecord) => {
    setBusyId(item.id);
    const next = !item.published;
    const list = await setAssetPublished(
      item.id,
      next,
      user?.username || user?.email?.split("@")[0],
      user?.id
    );
    setAssets(list);
    setBusyId(null);
  };

  const publishModel = async () => {
    if (!modelName.trim() || !modelDesc.trim()) return;
    setPublishing(true);
    setModelMsg(null);
    try {
      const res = await fetch("/api/studio/models/community", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: modelName,
          description: modelDesc,
          triggerWords: trigger,
          type: modelType,
          baseModel: "flux-2-pro",
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "发布失败");
      setModelMsg(`「${modelName}」已发布到模型广场`);
      setModelName("");
      setModelDesc("");
      setTrigger("");
    } catch (e) {
      setModelMsg(e instanceof Error ? e.message : "发布失败");
    } finally {
      setPublishing(false);
    }
  };

  if (!ready) return null;

  const images = assets.filter((a) => a.type === "image");

  return (
    <PlatformShell showFloatingPrompt={false}>
      <div className="page-container max-w-4xl py-10">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Creator</p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-ink">发布中心</h1>
        <p className="mt-2 text-[13px] leading-relaxed text-slate-500">
          作品进灵感广场 · 模型进社区广场
        </p>

        <div className="mt-6 flex gap-2">
          {(
            [
              { id: "works" as const, label: "发布作品", icon: Globe },
              { id: "models" as const, label: "发布模型", icon: Box },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={cn(
                "flex min-h-[40px] items-center gap-2 px-4 text-[13px] font-medium transition duration-150",
                tab === t.id ? "chip-active" : "chip"
              )}
            >
              <t.icon className="h-4 w-4" />
              {t.label}
            </button>
          ))}
        </div>

        {tab === "works" && (
          <>
            {images.length === 0 ? (
              <EmptyState
                className="mt-10"
                icon={ImageIcon}
                title="暂无图片资产"
                description="在创作坞或 WebUI 生成图片后，可在此发布到灵感广场。"
                actionLabel="去生图"
                actionHref="/"
              />
            ) : (
              <div className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4">
                {images.map((item) => (
                  <div key={item.id} className="surface-card">
                    <div className="relative aspect-square">
                      <Image src={item.url} alt="" fill className="object-cover" unoptimized />
                      {item.published && (
                        <span className="absolute left-2 top-2 rounded-md bg-emerald-600/95 px-2 py-0.5 text-[10px] font-semibold text-white">
                          已发布
                        </span>
                      )}
                    </div>
                    <div className="border-t border-[var(--border)] p-3">
                      <p className="line-clamp-2 text-[11px] leading-relaxed text-slate-600">
                        {item.prompt}
                      </p>
                      <button
                        type="button"
                        disabled={busyId === item.id}
                        onClick={() => void togglePublish(item)}
                        className={cn(
                          "mt-2 flex w-full min-h-[36px] items-center justify-center gap-1.5 text-[12px] font-semibold transition duration-150",
                          item.published ? "btn-secondary min-h-[36px] py-0" : "btn-primary min-h-[36px] py-0"
                        )}
                      >
                        {busyId === item.id ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Globe className="h-3.5 w-3.5" />
                        )}
                        {item.published ? "取消发布" : "发布"}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {tab === "models" && (
          <div className="surface-panel mt-8 space-y-4 p-6">
            <div className="flex gap-2">
              {(["lora", "workflow"] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setModelType(t)}
                  className={modelType === t ? "chip-active" : "chip"}
                >
                  {t === "lora" ? "LoRA 模型" : "工作流"}
                </button>
              ))}
            </div>
            <input
              value={modelName}
              onChange={(e) => setModelName(e.target.value)}
              placeholder="模型名称"
              className="input-field h-10 text-sm"
            />
            {modelType === "lora" && (
              <input
                value={trigger}
                onChange={(e) => setTrigger(e.target.value)}
                placeholder="触发词 trigger word"
                className="input-field h-10 text-sm"
              />
            )}
            <textarea
              value={modelDesc}
              onChange={(e) => setModelDesc(e.target.value)}
              placeholder="模型描述、适用场景…"
              rows={4}
              className="textarea-field"
            />
            {modelMsg && (
              <p className={cn("text-[13px]", modelMsg.includes("已发布") ? "text-emerald-600" : "text-red-600")}>
                {modelMsg}
              </p>
            )}
            <button
              type="button"
              disabled={publishing || !modelName.trim() || !modelDesc.trim()}
              onClick={() => void publishModel()}
              className="btn-primary w-full"
            >
              {publishing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Layers className="h-4 w-4" />}
              发布到模型广场
            </button>
          </div>
        )}
      </div>
    </PlatformShell>
  );
}
