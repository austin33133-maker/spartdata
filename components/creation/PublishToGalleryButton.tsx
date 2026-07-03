"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Check, Globe, Loader2, Lock, X } from "lucide-react";
import type { GenTask } from "@/lib/creation-queue";
import {
  findAssetById,
  findAssetByUrl,
  setAssetPublished,
  syncAssetHistoryFromServer,
} from "@/lib/asset-history";
import { useAuth } from "@/lib/auth-context";
import { openAuthModal } from "@/lib/auth-modal-context";
import { cn } from "@/lib/utils";

interface PublishToGalleryButtonProps {
  task: GenTask;
  className?: string;
  compact?: boolean;
  onPublishedChange?: (published: boolean, assetId: string) => void;
}

function canPublishTask(task: GenTask): boolean {
  return (
    task.status === "done" &&
    Boolean(task.resultUrl) &&
    task.tab !== "chat" &&
    (task.tab === "image" || task.tab === "video")
  );
}

export function PublishToGalleryButton({
  task,
  className,
  compact = false,
  onPublishedChange,
}: PublishToGalleryButtonProps) {
  const { isLoggedIn, user } = useAuth();
  const [published, setPublished] = useState(Boolean(task.published));
  const [assetId, setAssetId] = useState<string | null>(task.assetId ?? null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [unpublishOpen, setUnpublishOpen] = useState(false);
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setPublished(Boolean(task.published));
    setAssetId(task.assetId ?? null);
  }, [task.assetId, task.published]);

  const resolveAssetId = useCallback(async (): Promise<string | null> => {
    if (task.assetId) return task.assetId;
    if (assetId) return assetId;
    await syncAssetHistoryFromServer().catch(() => undefined);
    if (task.resultUrl) {
      const found = findAssetByUrl(task.resultUrl);
      if (found) return found.id;
    }
    return null;
  }, [assetId, task.assetId, task.resultUrl]);

  useEffect(() => {
    if (!canPublishTask(task)) return;
    void resolveAssetId().then((id) => {
      if (!id) return;
      setAssetId(id);
      const record = findAssetById(id);
      if (record?.published) setPublished(true);
    });
  }, [resolveAssetId, task]);

  const handlePublish = useCallback(async () => {
    if (!consent) return;
    if (!isLoggedIn) {
      openAuthModal("login");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const id = await resolveAssetId();
      if (!id) {
        setError("未找到作品记录，请稍后在「发布中心」手动发布");
        return;
      }
      await setAssetPublished(
        id,
        true,
        user?.username || user?.email?.split("@")[0],
        user?.id
      );
      setAssetId(id);
      setPublished(true);
      setDialogOpen(false);
      setConsent(false);
      onPublishedChange?.(true, id);
    } catch {
      setError("发布失败，请稍后重试");
    } finally {
      setBusy(false);
    }
  }, [consent, isLoggedIn, onPublishedChange, resolveAssetId, user?.email, user?.id, user?.username]);

  const handleUnpublish = useCallback(async () => {
    if (!isLoggedIn) return;
    const id = assetId || (await resolveAssetId());
    if (!id) return;
    setBusy(true);
    setError(null);
    try {
      await setAssetPublished(id, false);
      setPublished(false);
      setUnpublishOpen(false);
      onPublishedChange?.(false, id);
    } catch {
      setError("取消公开失败，请稍后重试");
    } finally {
      setBusy(false);
    }
  }, [assetId, isLoggedIn, onPublishedChange, resolveAssetId]);

  if (!canPublishTask(task)) return null;

  return (
    <>
      {published ? (
        <div className={cn("inline-flex flex-wrap items-center gap-2", className)}>
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-medium text-emerald-700">
            <Check className="h-3 w-3" />
            已在灵感广场
          </span>
          <button
            type="button"
            onClick={() => setUnpublishOpen(true)}
            className="btn-secondary inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[12px]"
          >
            取消公开
          </button>
          <Link
            href="/inspiration"
            className="text-[12px] font-medium text-hermes hover:underline"
          >
            去看看 →
          </Link>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => {
            if (!isLoggedIn) {
              openAuthModal("login");
              return;
            }
            setConsent(false);
            setError(null);
            setDialogOpen(true);
          }}
          className={cn(
            compact
              ? "btn-secondary inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[12px] hover:border-hermes/30 hover:text-hermes"
              : "btn-primary inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[12px]",
            className
          )}
        >
          <Globe className="h-3.5 w-3.5" />
          发布到灵感广场
        </button>
      )}

      {dialogOpen && (
        <div
          className="fixed inset-0 z-[120] flex items-center justify-center bg-ink/40 p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="publish-gallery-title"
        >
          <div className="modal-shell w-full max-w-md p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="flex items-center gap-2 text-[15px] font-semibold text-ink">
                  <Lock className="h-4 w-4 text-hermes" />
                  <span id="publish-gallery-title">发布到灵感广场？</span>
                </p>
                <p className="mt-2 text-[13px] leading-relaxed text-slate-500">
                  默认仅你自己可见。只有你确认后，作品才会出现在灵感广场，其他用户可浏览预览与提示词。
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDialogOpen(false)}
                className="btn-ghost min-h-[36px] min-w-[36px] p-2"
                aria-label="关闭"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <label className="mt-4 flex cursor-pointer items-start gap-3 rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] p-3">
              <input
                type="checkbox"
                checked={consent}
                onChange={(e) => setConsent(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-slate-300 text-hermes focus:ring-hermes"
              />
              <span className="text-[13px] leading-relaxed text-slate-600">
                我确认愿意公开此作品（预览图/视频与提示词将展示给其他用户，且可随时取消公开）
              </span>
            </label>

            {error && <p className="mt-3 text-[12px] text-rose-600">{error}</p>}

            <div className="mt-5 flex flex-wrap justify-end gap-2">
              <button
                type="button"
                onClick={() => setDialogOpen(false)}
                className="btn-secondary rounded-full px-4 py-2 text-[13px]"
              >
                暂不公开
              </button>
              <button
                type="button"
                disabled={!consent || busy}
                onClick={() => void handlePublish()}
                className="btn-primary inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-[13px] disabled:opacity-50"
              >
                {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Globe className="h-3.5 w-3.5" />}
                确认发布
              </button>
            </div>
          </div>
        </div>
      )}

      {unpublishOpen && (
        <div
          className="fixed inset-0 z-[120] flex items-center justify-center bg-ink/40 p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
        >
          <div className="modal-shell w-full max-w-sm p-5">
            <p className="text-[15px] font-semibold text-ink">取消公开？</p>
            <p className="mt-2 text-[13px] text-slate-500">
              作品将从灵感广场下架，仅保留在你的个人资产中。
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setUnpublishOpen(false)}
                className="btn-secondary rounded-full px-4 py-2 text-[13px]"
              >
                保留公开
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => void handleUnpublish()}
                className="btn-primary rounded-full px-4 py-2 text-[13px] disabled:opacity-50"
              >
                {busy ? "处理中…" : "确认取消公开"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
