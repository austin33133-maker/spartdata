import type { Metadata } from "next";
import Link from "next/link";
import { StudioMarketingPage } from "@/components/studio/StudioMarketingPage";
import { pageMetadata } from "@/lib/site-metadata";

export const metadata: Metadata = pageMetadata(
  "/faq",
  "よくある質問 · Spart Data",
  "pt 換算、会員、API、返金に関する FAQ。"
);

const FAQ = [
  {
    q: "pt（算力）とは？",
    a: "100 pt = $1 換算の利用単位です。画像・動画・LLM 生成ごとに pt が消費されます。",
  },
  {
    q: "無料で使えますか？",
    a: "毎日チェックインで 20 pt を付与。有料プランは /me/membership から選択できます。",
  },
  {
    q: "API キーはどこで取得？",
    a: "ログイン後、会員センターまたは /apis ドキュメントから New API トークンを発行できます。",
  },
  {
    q: "生成物の商用利用は？",
    a: "利用規約に従い、各モデル提供者のライセンスもご確認ください。",
  },
];

export default function FaqPage() {
  return (
    <StudioMarketingPage title="よくある質問">
      <div className="space-y-6">
        {FAQ.map((item) => (
          <div key={item.q}>
            <p className="font-semibold text-ink">{item.q}</p>
            <p className="mt-1">{item.a}</p>
          </div>
        ))}
      </div>
      <p className="mt-8">
        解決しない場合は
        <Link href="/contact" className="text-hermes hover:underline">
          お問い合わせ
        </Link>
        へ。
      </p>
    </StudioMarketingPage>
  );
}
