import type { Metadata } from "next";
import { StudioLegalFrame } from "@/components/studio/StudioLegalFrame";
import { LEGAL, legalEntityEnDisplay } from "@/lib/legal-config";
import { pageMetadata } from "@/lib/site-metadata";

export const metadata: Metadata = pageMetadata(
  "/terms",
  "利用規約 · Spart Data",
  "Spart Data 利用規約 — pt 有効期限、返金条件、商用利用、禁止事項。"
);

export default function TermsPage() {
  return (
    <StudioLegalFrame>
      <h1 className="text-2xl font-bold text-ink">利用規約</h1>
      <p className="mt-4 text-sm text-slate-500">最終改定日：{LEGAL.lastUpdated}</p>
      <p className="mt-1 text-sm text-slate-500">運営者：{legalEntityEnDisplay()}</p>

      <div className="mt-8 space-y-6 text-[14px] leading-relaxed text-slate-600">
        <section>
          <h2 className="text-base font-semibold text-ink">1. 適用</h2>
          <p className="mt-2">
            本規約は {legalEntityEnDisplay()}（以下「当社」）が提供する {LEGAL.brandName}{" "}
            サービス（以下「本サービス」）の利用条件を定めます。登録または利用により本規約に同意したものとみなします。
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-ink">2. アカウント</h2>
          <p className="mt-2">
            利用者は正確な情報で登録し、パスワード等を自己責任で管理してください。アカウントの不正利用が疑われる場合、当社は利用停止等の措置を取ることがあります。
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-ink">3. pt（算力）・料金</h2>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            <li>本サービスは pt 制を採用します。生成・API 利用等で pt を消費します。</li>
            <li>料金・プランは料金ページおよび会員センターに表示します。</li>
            <li>
              購入または付与された pt の有効期限は {LEGAL.ptExpiry} です。期限経過後、未使用 pt
              は失効します。
            </li>
            <li>生成失敗等、当社が不適切と判断した場合は pt を返還することがあります。</li>
            <li>
              返金は次の場合に行います：①サービスが提供されなかった場合 ②当社起因のシステム障害により pt
              が正常に利用できなかった場合 ③法令上返金義務がある場合。
            </li>
          </ul>
        </section>

        <section>
          <h2 className="text-base font-semibold text-ink">4. 商用利用</h2>
          <p className="mt-2">
            無料プランでの生成物の商用利用は、当社または各モデル提供者の条件で許可される場合を除き禁止されます。Pro
            プラン以上では、当社が別途定める範囲で商用利用が可能です。第三者モデルの利用条件も遵守してください。
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-ink">5. 禁止事項</h2>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            <li>法令・公序良俗に反するコンテンツの生成・公開</li>
            <li>他者の権利（著作権、肖像権等）を侵害する利用</li>
            <li>不正アクセス、スクレイピング、API キーの共有・転売</li>
            <li>サービスの妨害、虚偽登録、ボットによる大量登録</li>
          </ul>
        </section>

        <section>
          <h2 className="text-base font-semibold text-ink">6. 知的財産</h2>
          <p className="mt-2">
            本サービスの UI・ソフトウェア・ブランドは当社またはライセンサーに帰属します。生成物の権利関係は適用法令および各 AI
            モデルの利用条件に従います。
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-ink">7. 免責・保証</h2>
          <p className="mt-2">
            本サービスは現状有姿で提供されます。AI
            生成結果の正確性・適合性を保証しません。当社の故意または重過失による場合を除き、間接損害・逸失利益について責任を負いません。
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-ink">8. 解約・停止</h2>
          <p className="mt-2">
            利用者はいつでもアカウント削除を請求できます。当社は規約違反時に事前通知なく利用停止できる場合があります。
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-ink">9. 準拠法・お問い合わせ</h2>
          <p className="mt-2">
            本規約は日本法を準拠法とします。お問い合わせ：
            <a href={`mailto:${LEGAL.email}`} className="text-hermes hover:underline">
              {LEGAL.email}
            </a>
          </p>
        </section>
      </div>
    </StudioLegalFrame>
  );
}
