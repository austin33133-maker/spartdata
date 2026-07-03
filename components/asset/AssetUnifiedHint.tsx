"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { useTranslations } from "@/lib/i18n";

const DISMISS_KEY = "spart_asset_unified_hint";

/** 首页提示 — 生成履歴はアセットに統合 */
export function AssetUnifiedHint() {
  const { t } = useTranslations();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      if (localStorage.getItem(DISMISS_KEY) !== "1") setVisible(true);
    } catch {
      setVisible(true);
    }
  }, []);

  if (!visible) return null;

  return (
    <div className="asset-unified-hint" role="status">
      <p className="text-[13px] leading-relaxed text-ink">{t.asset.unifiedHint}</p>
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <Link href="/asset" className="asset-unified-hint-link">
          {t.asset.viewAll}
        </Link>
        <button
          type="button"
          className="asset-unified-hint-dismiss"
          onClick={() => {
            setVisible(false);
            try {
              localStorage.setItem(DISMISS_KEY, "1");
            } catch {
              /* ignore */
            }
          }}
        >
          {t.asset.unifiedHintDismiss}
        </button>
      </div>
      <button
        type="button"
        className="asset-unified-hint-close"
        aria-label={t.asset.unifiedHintDismiss}
        onClick={() => {
          setVisible(false);
          try {
            localStorage.setItem(DISMISS_KEY, "1");
          } catch {
            /* ignore */
          }
        }}
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}
