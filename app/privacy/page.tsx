import type { Metadata } from "next";
import Link from "next/link";
import { StudioLegalFrame } from "@/components/studio/StudioLegalFrame";
import { AI_DATA_PROCESSORS, PPC_COUNTRY_SYSTEMS_URL } from "@/lib/ai-data-processors";
import { LEGAL, legalEntityEnDisplay } from "@/lib/legal-config";
import { pageMetadata } from "@/lib/site-metadata";

export const metadata: Metadata = pageMetadata(
  "/privacy",
  "プライバシーポリシー · Spart Data",
  "Spart Data プライバシーポリシー — APPI 対応、越境移転、Cookie、ユーザー権利。"
);

export default function PrivacyPage() {
  return (
    <StudioLegalFrame>
      <h1 className="text-2xl font-bold text-ink">プライバシーポリシー</h1>
      <p className="mt-4 text-sm text-slate-500">最終改定日：{LEGAL.lastUpdated}</p>
      <p className="mt-1 text-sm text-slate-500">運営者：{legalEntityEnDisplay()}</p>

      <div className="mt-8 space-y-6 text-[14px] leading-relaxed text-slate-600">
        <section>
          <h2 className="text-base font-semibold text-ink">1. 事業者</h2>
          <p className="mt-2">
            本サービス「{LEGAL.brandName}」の運営者（個人情報の管理者）は {legalEntityEnDisplay()}{" "}
            です。当社は香港に登記された法人であり、日本の個人情報保護法（APPI）の域外適用に基づき同法を遵守します。
            お問い合わせ：
            <a href={`mailto:${LEGAL.email}`} className="text-hermes hover:underline">
              {LEGAL.email}
            </a>
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-ink">2. 取得する情報</h2>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            <li>アカウント情報（メールアドレス、表示名、認証トークン）</li>
            <li>創作データ（プロンプト、生成物、参照画像、アセット履歴）</li>
            <li>利用・課金情報（pt 残高、プラン、決済ステータス — カード番号は決済代行が処理）</li>
            <li>技術情報（IP、アクセスログ、Cookie、デバイス・ブラウザ情報）</li>
            <li>お問い合わせ内容</li>
          </ul>
        </section>

        <section>
          <h2 className="text-base font-semibold text-ink">3. 利用目的</h2>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            <li>アカウント認証、サービス提供、生成処理の実行</li>
            <li>pt 管理、不正利用防止、セキュリティ監視</li>
            <li>機能改善、障害対応、サポート</li>
            <li>法令遵守、利用規約違反への対応</li>
            <li>重要なお知らせの送信（メール等）</li>
          </ul>
        </section>

        <section>
          <h2 className="text-base font-semibold text-ink">4. 第三者提供・委託</h2>
          <p className="mt-2">
            決済代行（Stripe）、クラウドインフラ（AWS）、Bot 対策（Cloudflare Turnstile）、AI
            モデル API プロバイダ等に必要な範囲でデータを委託または送信することがあります。委託先には契約により適切な安全管理を求めます。
          </p>
          {LEGAL.devContractorJa ? (
            <p className="mt-2">
              個人データの取扱いの委託：{LEGAL.devContractorJa}（アプリケーション開発・保守の委託先。販売業者ではありません）
            </p>
          ) : null}
        </section>

        <section>
          <h2 className="text-base font-semibold text-ink">5. 国外移転（APPI）</h2>
          <p className="mt-2">
            主要なアプリケーションデータは {LEGAL.dataRegion} で処理します。生成リクエストに含まれるプロンプト・参照画像等は、選択した AI
            モデルに応じて以下の事業者所在国へ送信される場合があります。
          </p>
          <ul className="mt-3 list-disc space-y-1 pl-5">
            {AI_DATA_PROCESSORS.map((p) => (
              <li key={`${p.country}-${p.name}`}>
                {p.country} — {p.name}
              </li>
            ))}
          </ul>
          <p className="mt-3">
            各国の個人情報保護制度については、個人情報保護委員会の国別制度資料を参照してください：
            <a
              href={PPC_COUNTRY_SYSTEMS_URL}
              className="text-hermes hover:underline"
              target="_blank"
              rel="noopener noreferrer"
            >
              {PPC_COUNTRY_SYSTEMS_URL}
            </a>
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-ink">6. Cookie</h2>
          <p className="mt-2">
            ログインセッション、言語設定、不正登録防止に Cookie / localStorage
            を使用します。ブラウザ設定で無効化できますが、一部機能が利用できなくなる場合があります。
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-ink">7. 保管期間</h2>
          <p className="mt-2">
            アカウント存続中および法令で定められた期間。退会後は合理的期間内に削除または匿名化します（バックアップ副本を除く）。
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-ink">8. ユーザーの権利</h2>
          <p className="mt-2">
            個人情報の開示・訂正・削除・利用停止を {LEGAL.email}{" "}
            までご請求いただけます。合理的な期間内に対応します。
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-ink">9. 改定</h2>
          <p className="mt-2">重要な変更は本ページまたはサービス内で告知します。</p>
        </section>
      </div>
    </StudioLegalFrame>
  );
}
