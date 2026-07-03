"use client";

import Image from "next/image";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Check, Upload, X } from "lucide-react";
import {
  loadAssetHistory,
  syncAssetHistoryFromServer,
  type AssetRecord,
} from "@/lib/asset-history";
import { useAuth } from "@/lib/auth-context";
import { useTranslations, interpolate } from "@/lib/i18n";
import { storeComposeRefFromFile, storeComposeRefFromUrl } from "@/lib/compose-ref";
import { getShowcaseEntries, showcaseImagePath } from "@/lib/showcase";
import { cn } from "@/lib/utils";

type PickerTab = "recommend" | "recent" | "assets";

export interface RefPickerItem {
  id: string;
  url: string;
  label?: string;
}

/** d.design 式 — 参考图选择弹窗（推荐 / 最近 / 个人资产） */
export function ComposeRefPickerModal({
  open,
  onClose,
  onConfirm,
  maxSelect = 1,
}: {
  open: boolean;
  onClose: () => void;
  onConfirm: (items: RefPickerItem[]) => void;
  maxSelect?: number;
}) {
  const { t } = useTranslations();
  const { isLoggedIn } = useAuth();
  const fileRef = useRef<HTMLInputElement>(null);
  const [tab, setTab] = useState<PickerTab>("recommend");
  const [selected, setSelected] = useState<RefPickerItem[]>([]);
  const [assets, setAssets] = useState<AssetRecord[]>([]);

  useEffect(() => {
    if (!open) return;
    setSelected([]);
    setTab("recommend");
    if (isLoggedIn) {
      void syncAssetHistoryFromServer().then(setAssets).catch(() => setAssets(loadAssetHistory()));
    } else {
      setAssets(loadAssetHistory());
    }
  }, [open, isLoggedIn]);

  const recommended = useMemo(
    () =>
      getShowcaseEntries().slice(0, 20).map((e) => ({
        id: e.id,
        url: showcaseImagePath(e.id),
        label: e.title,
      })),
    []
  );

  const recentImages = useMemo(
    () =>
      assets
        .filter((a) => a.type === "image")
        .slice(0, 24)
        .map((a) => ({ id: a.id, url: a.url, label: a.prompt || a.model })),
    [assets]
  );

  const gridItems = tab === "recommend" ? recommended : tab === "recent" ? recentImages : recentImages;

  const toggle = useCallback(
    (item: RefPickerItem) => {
      setSelected((prev) => {
        const exists = prev.find((p) => p.id === item.id);
        if (exists) return prev.filter((p) => p.id !== item.id);
        if (prev.length >= maxSelect) return [item];
        return [...prev, item];
      });
    },
    [maxSelect]
  );

  const onUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    e.target.value = "";
    if (!f) return;
    await storeComposeRefFromFile(f);
    onConfirm([{ id: `upload-${Date.now()}`, url: URL.createObjectURL(f), label: f.name.slice(0, 12) }]);
    onClose();
  };

  const handleConfirm = async () => {
    if (selected.length === 0) return;
    const item = selected[0];
    try {
      await storeComposeRefFromUrl(item.url);
      onConfirm(selected);
      onClose();
    } catch {
      /* keep modal open */
    }
  };

  if (!open) return null;

  return (
    <div className="compose-ref-picker-backdrop" role="dialog" aria-modal aria-labelledby="compose-ref-picker-title">
      <button type="button" className="compose-ref-picker-backdrop-hit" aria-label={t.compose.cancel} onClick={onClose} />
      <div className="compose-ref-picker">
        <header className="compose-ref-picker-head">
          <div>
            <h2 id="compose-ref-picker-title" className="text-[16px] font-semibold text-ink">
              {t.compose.refTitle}
            </h2>
            <p className="mt-1 text-[12px] text-slate-500">{t.compose.refDisclaimer}</p>
          </div>
          <button type="button" className="compose-ref-picker-close" onClick={onClose} aria-label={t.compose.cancel}>
            <X className="h-5 w-5" />
          </button>
        </header>

        <div className="compose-ref-picker-body">
          <aside className="compose-ref-picker-side">
            <p className="text-[12px] font-medium text-slate-500">
              {interpolate(t.compose.selectedCount, { count: String(selected.length), max: String(maxSelect) })}
            </p>
            <div className="compose-ref-picker-selected">
              {selected.length === 0 ? (
                <button
                  type="button"
                  className="compose-ref-picker-upload-slot"
                  onClick={() => fileRef.current?.click()}
                >
                  <Upload className="h-5 w-5 text-slate-400" />
                  <span className="text-[11px] text-slate-500">{t.compose.upload}</span>
                </button>
              ) : (
                selected.map((item) => (
                  <div key={item.id} className="compose-ref-picker-selected-item">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={item.url} alt="" className="h-full w-full object-cover" />
                  </div>
                ))
              )}
            </div>
            <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={onUpload} />
          </aside>

          <div className="compose-ref-picker-main">
            <div className="compose-ref-picker-tabs">
              {(
                [
                  ["recommend", t.compose.tabRecommend],
                  ["recent", t.compose.tabRecent],
                  ["assets", t.compose.tabAssets],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  className={cn("compose-ref-picker-tab", tab === id && "compose-ref-picker-tab-active")}
                  onClick={() => setTab(id)}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="compose-ref-picker-grid">
              {gridItems.length === 0 ? (
                <p className="col-span-full py-12 text-center text-[13px] text-slate-400">{t.asset.emptyHint}</p>
              ) : (
                gridItems.map((item) => {
                  const active = selected.some((s) => s.id === item.id);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      className={cn("compose-ref-picker-cell", active && "compose-ref-picker-cell-active")}
                      onClick={() => toggle(item)}
                    >
                      <Image src={item.url} alt={item.label ?? ""} fill className="object-cover" sizes="120px" unoptimized />
                      {active && (
                        <span className="compose-ref-picker-check">
                          <Check className="h-3.5 w-3.5" />
                        </span>
                      )}
                    </button>
                  );
                })
              )}
            </div>
          </div>
        </div>

        <footer className="compose-ref-picker-foot">
          <button type="button" className="compose-ref-picker-btn-secondary" onClick={onClose}>
            {t.compose.cancel}
          </button>
          <button
            type="button"
            className="compose-ref-picker-btn-primary"
            disabled={selected.length === 0}
            onClick={handleConfirm}
          >
            {t.compose.confirm}
          </button>
        </footer>
      </div>
    </div>
  );
}
