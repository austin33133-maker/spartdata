import type { Metadata } from "next";
import Link from "next/link";
import { StudioMarketingPage } from "@/components/studio/StudioMarketingPage";
import { LEGAL, legalEntityEnDisplay } from "@/lib/legal-config";
import { pageMetadata } from "@/lib/site-metadata";

export const metadata: Metadata = pageMetadata(
  "/cases",
  "導入事例 · Spart Data",
  "EC 商品图、短视频广告、Agent 创意工作流等应用场景。"
);

const CASES = [
  {
    title: "EC 商品ビジュアル",
    body: "商品写真から背景差し替え・サイズ展開を一括生成。",
    href: "/ai-tool/image-generator",
  },
  {
    title: "ショート動画広告",
    body: "テキストから 5〜10 秒のプロモ動画を pt 従量で生成。",
    href: "/ai-tool/video-generator",
  },
  {
    title: "Agent 創作フロー",
    body: "Skill を @mention しながら要件整理 → 生成器へワンクリック。",
    href: "/canvas",
  },
];

export default function CasesPage() {
  return (
    <StudioMarketingPage title="導入事例">
      <p>{LEGAL.brandName}（{legalEntityEnDisplay()} 運営）はクリエイター、EC 運営、マーケチーム向けに以下のワークフローを提供します。</p>
      <div className="not-prose mt-6 space-y-4">
        {CASES.map((c) => (
          <Link
            key={c.title}
            href={c.href}
            className="block rounded-[14px] border border-[var(--border)] bg-white p-5 transition hover:border-hermes/40"
          >
            <p className="font-semibold text-ink">{c.title}</p>
            <p className="mt-1 text-[13px] text-slate-500">{c.body}</p>
          </Link>
        ))}
      </div>
    </StudioMarketingPage>
  );
}
