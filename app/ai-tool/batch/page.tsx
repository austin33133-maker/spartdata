"use client";

import { useState } from "react";
import Image from "next/image";
import { Layers, Loader2, Upload } from "lucide-react";
import { PlatformShell } from "@/components/platform";
import { runBatchWorkflow, type BatchJobItem, type BatchOp } from "@/lib/batch-workflow";
import { saveAssetRecord } from "@/lib/asset-history";
import { useAuth } from "@/lib/auth-context";
import { authLoginUrl } from "@/lib/auth-routes";
import { useRequireAuth } from "@/lib/use-require-auth";
import { cn } from "@/lib/utils";

async function filesToDataUrls(files: FileList): Promise<string[]> {
  const urls: string[] = [];
  for (const file of Array.from(files)) {
    const url = await new Promise<string>((resolve, reject) => {
      const r = new FileReader();
      r.onload = () => resolve(String(r.result));
      r.onerror = reject;
      r.readAsDataURL(file);
    });
    urls.push(url);
  }
  return urls;
}

export default function BatchWorkflowPage() {
  const { user, isLoggedIn, syncQuotaFromServer } = useAuth();
  const { ready } = useRequireAuth("/ai-tool/batch");
  const [op, setOp] = useState<BatchOp>("remove-bg");
  const [images, setImages] = useState<string[]>([]);
  const [jobs, setJobs] = useState<BatchJobItem[]>([]);
  const [running, setRunning] = useState(false);

  const handleUpload = async (files: FileList | null) => {
    if (!files?.length) return;
    setImages(await filesToDataUrls(files));
    setJobs([]);
  };

  const handleRun = async () => {
    if (!isLoggedIn) {
      window.location.href = authLoginUrl("/ai-tool/batch");
      return;
    }
    if (images.length === 0) return;
    setRunning(true);
    setJobs([]);
    try {
      const results = await runBatchWorkflow(images, op, user?.apiKey, (item) => {
        setJobs((prev) => {
          const idx = prev.findIndex((j) => j.id === item.id);
          if (idx >= 0) {
            const next = [...prev];
            next[idx] = item;
            return next;
          }
          return [...prev, item];
        });
      });
      for (const job of results) {
        if (job.resultUrl) {
          await saveAssetRecord({
            type: "image",
            url: job.resultUrl,
            prompt: `[Batch] ${op}`,
            model: "flux-2-pro",
            source: "app",
            toolId: "batch",
          });
        }
      }
      await syncQuotaFromServer();
    } finally {
      setRunning(false);
    }
  };

  if (!ready) return null;

  return (
    <PlatformShell showFloatingPrompt={false}>
      <div className="mx-auto max-w-4xl px-6 py-10">
        <div className="flex items-center gap-3">
          <Layers className="h-8 w-8 text-hermes" />
          <div>
            <h1 className="text-2xl font-bold text-ink">批量工作流</h1>
            <p className="text-sm text-slate-500">多图一键去背景 / 高清放大</p>
          </div>
        </div>

        <div className="mt-6 flex gap-2">
          {(
            [
              { id: "remove-bg" as const, label: "批量去背景" },
              { id: "upscale-2x" as const, label: "批量 2× 放大" },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setOp(item.id)}
              className={cn("chip text-sm", op === item.id && "chip-active")}
            >
              {item.label}
            </button>
          ))}
        </div>

        <label className="upload-zone mt-6 py-12">
          <input
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            onChange={(e) => void handleUpload(e.target.files)}
          />
          <Upload className="h-8 w-8 text-slate-300" />
          <span className="mt-2 text-sm text-slate-500">
            {images.length > 0 ? `已选 ${images.length} 张` : "上传多张图片（最多 20 张）"}
          </span>
        </label>

        <button
          type="button"
          disabled={running || images.length === 0}
          onClick={() => void handleRun()}
          className="btn-primary mt-4 w-full py-3"
        >
          {running ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
          开始批量处理
        </button>

        {jobs.length > 0 && (
          <div className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-4">
            {jobs.map((job) => (
              <div key={job.id} className="surface-card overflow-hidden">
                {job.resultUrl ? (
                  <div className="relative aspect-square">
                    <Image src={job.resultUrl} alt="" fill className="object-cover" unoptimized />
                  </div>
                ) : (
                  <div className="flex aspect-square items-center justify-center bg-[var(--bg-subtle)] text-[11px] text-slate-400">
                    {job.status}
                  </div>
                )}
                <p className="p-2 text-[10px] text-slate-500">{job.name}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </PlatformShell>
  );
}
