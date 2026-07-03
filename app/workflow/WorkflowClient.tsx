"use client";

import { useCallback, useState } from "react";
import { useSearchParams } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { CheckCircle2, Loader2, Play } from "lucide-react";
import { PlatformShell } from "@/components/platform";
import { getModel, MODELS } from "@/lib/data";
import { runWorkflowById, type WorkflowRunStep } from "@/lib/workflow-runner";
import { saveAssetRecord } from "@/lib/asset-history";
import { useAuth } from "@/lib/auth-context";
import { authLoginUrl } from "@/lib/auth-routes";
import { cn } from "@/lib/utils";

export default function WorkflowClient() {
  const searchParams = useSearchParams();
  const wfId = searchParams.get("wf");
  const workflow = wfId ? getModel(wfId) : null;
  const workflows = MODELS.filter((m) => m.type === "workflow" || m.type === "ai-app");
  const { user, isLoggedIn, syncQuotaFromServer } = useAuth();

  const [running, setRunning] = useState(false);
  const [steps, setSteps] = useState<WorkflowRunStep[]>([]);
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleRun = useCallback(async () => {
    if (!workflow || !wfId) return;
    if (!isLoggedIn) {
      window.location.href = authLoginUrl(`/workflow?wf=${wfId}`);
      return;
    }
    setRunning(true);
    setError(null);
    setResultUrl(null);
    setSteps([]);
    try {
      const result = await runWorkflowById(wfId, user?.apiKey, (step) => {
        setSteps((prev) => {
          const idx = prev.findIndex((s) => s.id === step.id);
          if (idx >= 0) {
            const next = [...prev];
            next[idx] = step;
            return next;
          }
          return [...prev, step];
        });
      });
      if (result.url) {
        setResultUrl(result.url);
        await saveAssetRecord({
          type: "image",
          url: result.url,
          prompt: `[Workflow] ${workflow.name}`,
          model: workflow.baseModel || "flux-2-pro",
          source: "webui",
        });
        await syncQuotaFromServer();
      } else {
        setError(result.error || "工作流执行失败");
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "工作流执行失败");
    } finally {
      setRunning(false);
    }
  }, [workflow, wfId, isLoggedIn, user?.apiKey, syncQuotaFromServer]);

  return (
    <PlatformShell showFloatingPrompt={false}>
      <div className="flex min-h-[calc(100vh-68px)]">
        <div className="flex flex-1 flex-col border-r border-[var(--border)] bg-[var(--bg-subtle)] p-4 md:p-6">
          <div className="flex min-h-[420px] flex-1 flex-col items-center justify-center rounded-[16px] border border-dashed border-[var(--border)] bg-white p-6">
            {workflow ? (
              <>
                <p className="text-lg font-semibold text-ink">{workflow.name}</p>
                <p className="mt-2 max-w-md text-center text-sm text-slate-500">{workflow.description}</p>
                <div className="mt-8 flex flex-wrap justify-center gap-3">
                  {(steps.length > 0
                    ? steps
                    : [{ id: "preview", label: "Load", status: "pending" as const }]
                  ).map((step) => (
                    <div
                      key={step.id}
                      className={cn(
                        "rounded-xl border px-4 py-3 text-xs",
                        step.status === "done" && "border-emerald-500/40 bg-emerald-50 text-emerald-700",
                        step.status === "running" && "border-hermes/40 bg-hermes-50 text-hermes",
                        step.status === "error" && "border-red-500/40 bg-red-50 text-red-600",
                        step.status === "pending" && "border-[var(--border)] bg-[var(--bg-subtle)] text-slate-500"
                      )}
                    >
                      {step.label}
                    </div>
                  ))}
                </div>
                {resultUrl && (
                  <div className="relative mt-8 h-48 w-48 overflow-hidden rounded-xl ring-2 ring-emerald-500/30">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={resultUrl} alt="result" className="h-full w-full object-cover" />
                  </div>
                )}
              </>
            ) : (
              <p className="text-slate-400">从右侧选择工作流开始</p>
            )}
          </div>
        </div>

        <aside className="w-full max-w-sm overflow-y-auto bg-white p-4 md:p-5">
          <h2 className="text-base font-bold text-ink">工作流商店</h2>
          <p className="mt-1 text-[12px] text-slate-500">一键运行 · 去背景 · 放大 · 精修</p>
          <div className="mt-4 space-y-2">
            {workflows.map((wf) => (
              <Link
                key={wf.id}
                href={`/workflow?wf=${wf.id}`}
                className={cn(
                  "flex gap-3 rounded-xl border p-3 transition hover:border-hermes/30",
                  wfId === wf.id ? "border-hermes/40 bg-hermes/5" : "border-[var(--border)]"
                )}
              >
                <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg">
                  <Image src={wf.cover} alt="" fill className="object-cover" unoptimized />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-ink">{wf.name}</p>
                  <p className="text-[11px] text-slate-400">{wf.usage} 次使用</p>
                </div>
              </Link>
            ))}
          </div>

          {workflow && (
            <>
              {error && (
                <p className="mt-4 rounded-xl bg-red-50 px-3 py-2 text-[12px] text-red-600">{error}</p>
              )}
              <button
                type="button"
                onClick={() => void handleRun()}
                disabled={running}
                className="btn-primary mt-4 w-full py-3"
              >
                {running ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    执行中…
                  </>
                ) : resultUrl ? (
                  <>
                    <CheckCircle2 className="h-4 w-4" />
                    再次运行
                  </>
                ) : (
                  <>
                    <Play className="h-4 w-4" />
                    开始运行
                  </>
                )}
              </button>
            </>
          )}
        </aside>
      </div>
    </PlatformShell>
  );
}
