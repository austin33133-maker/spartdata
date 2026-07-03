"use client";

import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { SpartPotato } from "@/components/brand/SpartPotato";
import { HOME_ANNOUNCEMENT } from "@/lib/spart-themes";
import { requestComposeFocus } from "@/lib/compose-modes";
import { useTranslations } from "@/lib/i18n";

/** Spart Luxe 欢迎区 — 公告 + 吉祥物 + 顶级视觉 slogan */
export function StudioHomeWelcome() {
  const { t } = useTranslations();

  return (
    <div className="studio-home-welcome-block studio-home-hero-section">
      <Link href={HOME_ANNOUNCEMENT.href} className="studio-home-announce">
        <span>{HOME_ANNOUNCEMENT.label}</span>
        <ChevronRight className="h-3.5 w-3.5 -rotate-45 opacity-60" />
      </Link>
      <h1 className="studio-dd-greeting">
        <span className="studio-dd-greeting-hey">Hey</span>
        <button
          type="button"
          className="studio-home-potato-btn studio-dd-greeting-avatar"
          onClick={() => requestComposeFocus("agent")}
          aria-label={t.home.openAgent ?? "AI アシスタントを開く"}
        >
          <SpartPotato size="xl" alive />
        </button>
        <span className="studio-dd-greeting-text">
          {t.agent.greetingSuffix ?? t.home.greetingSuffix}
        </span>
      </h1>
    </div>
  );
}
