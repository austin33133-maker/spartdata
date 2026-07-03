import type { Metadata } from "next";
import Link from "next/link";
import { StudioMarketingPage } from "@/components/studio/StudioMarketingPage";
import { pageMetadata } from "@/lib/site-metadata";

export const metadata: Metadata = pageMetadata(
  "/help",
  "ヘルプ · Spart Data",
  "はじめての方へ — 画像生成、動画、Agent、API のクイックスタート。"
);

const LINKS = [
  { label: "画像を生成する", href: "/ai-tool/image-generator" },
  { label: "動画を生成する", href: "/ai-tool/video-generator" },
  { label: "Agent 創作を始める", href: "/canvas" },
  { label: "インスピレーションを見る", href: "/inspiration" },
  { label: "API ドキュメント", href: "/docs" },
  { label: "会員・チャージ", href: "/me/membership" },
];

export default function HelpPage() {
  return (
    <StudioMarketingPage title="ヘルプセンター">
      <p>クイックスタートガイド。詳細は各機能ページまたは FAQ をご覧ください。</p>
      <ul className="not-prose mt-6 space-y-2">
        {LINKS.map((l) => (
          <li key={l.href}>
            <Link href={l.href} className="text-[14px] text-hermes hover:underline">
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
      <p className="mt-8">
        <Link href="/faq" className="text-hermes hover:underline">
          よくある質問
        </Link>
        {" · "}
        <Link href="/contact" className="text-hermes hover:underline">
          お問い合わせ
        </Link>
      </p>
    </StudioMarketingPage>
  );
}
