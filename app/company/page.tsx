import type { Metadata } from "next";
import Link from "next/link";
import { StudioMarketingPage } from "@/components/studio/StudioMarketingPage";
import {
  LEGAL,
  legalEntityEnDisplay,
  legalEntityJaDisplay,
  legalPhoneDisplay,
  legalRepresentativeDisplay,
  legalAddressDisplay,
} from "@/lib/legal-config";
import { pageMetadata } from "@/lib/site-metadata";

export const metadata: Metadata = pageMetadata(
  "/company",
  "会社概要 · Spart Data",
  "Spart Data 運営法人、事業内容、適格請求書、お問い合わせ先。"
);

export default function CompanyPage() {
  return (
    <StudioMarketingPage title="会社概要">
      <dl className="space-y-4 text-[14px] leading-relaxed text-slate-600">
        <div>
          <dt className="font-semibold text-ink">商号（法人名）</dt>
          <dd>{legalEntityEnDisplay()}</dd>
        </div>
        <div>
          <dt className="font-semibold text-ink">日本語表記</dt>
          <dd>{legalEntityJaDisplay()}</dd>
        </div>
        {LEGAL.crNumber ? (
          <div>
            <dt className="font-semibold text-ink">会社登録番号（CR No.）</dt>
            <dd>{LEGAL.crNumber}</dd>
          </div>
        ) : null}
        <div>
          <dt className="font-semibold text-ink">代表者</dt>
          <dd>{legalRepresentativeDisplay()}</dd>
        </div>
        <div>
          <dt className="font-semibold text-ink">所在地</dt>
          <dd>{legalAddressDisplay()}</dd>
        </div>
        <div>
          <dt className="font-semibold text-ink">事業内容</dt>
          <dd>
            AI 画像・動画生成ワークスペース、Agent 創作、多モデル API プラットフォームの企画・開発・運営（{LEGAL.dataRegion}）
          </dd>
        </div>
        <div>
          <dt className="font-semibold text-ink">適格請求書発行事業者</dt>
          <dd>{LEGAL.invoiceNumber}</dd>
        </div>
        <div>
          <dt className="font-semibold text-ink">お問い合わせ</dt>
          <dd>
            <a href={`mailto:${LEGAL.email}`} className="text-hermes hover:underline">
              {LEGAL.email}
            </a>
            <br />
            電話：{legalPhoneDisplay()}
          </dd>
        </div>
      </dl>

      <p className="mt-8 text-[13px] text-slate-500">
        {LEGAL.newApiAgpl}
        {" · "}
        <a
          href={LEGAL.newApiSourceUrl}
          className="text-hermes hover:underline"
          target="_blank"
          rel="noopener noreferrer"
        >
          修改版ソース
        </a>
      </p>

      <p className="mt-4">
        <Link href="/tokushoho" className="text-hermes hover:underline">
          特定商取引法に基づく表記
        </Link>
        {" · "}
        <Link href="/pricing" className="text-hermes hover:underline">
          料金
        </Link>
      </p>
    </StudioMarketingPage>
  );
}
