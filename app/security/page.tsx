import type { Metadata } from "next";
import { StudioMarketingPage } from "@/components/studio/StudioMarketingPage";
import { pageMetadata } from "@/lib/site-metadata";

export const metadata: Metadata = pageMetadata(
  "/security",
  "セキュリティ · Spart Data",
  "AWS Tokyo、HTTPS、Turnstile、レート制限、New API 認証基盤。"
);

export default function SecurityPage() {
  return (
    <StudioMarketingPage title="セキュリティ">
      <ul className="list-disc space-y-2 pl-5">
        <li>全通信 HTTPS（TLS 1.2+）で暗号化</li>
        <li>アプリ・API データは AWS 東京リージョンで処理</li>
        <li>ログインは New API 認証基盤 + オプション Cloudflare Turnstile</li>
        <li>登録・ログイン API にレート制限を適用</li>
        <li>決済カード情報は当社サーバーに保存しません（決済代行経由）</li>
        <li>管理者画面（/admin）および New API コンソール（/dashboard）は許可アカウントのみ</li>
      </ul>
      <p>
        脆弱性報告：
        <a href="mailto:security@spartdata.com" className="text-hermes hover:underline">
          security@spartdata.com
        </a>
      </p>
    </StudioMarketingPage>
  );
}
