import type { Metadata } from "next";
import Link from "next/link";
import { StudioMarketingPage } from "@/components/studio/StudioMarketingPage";
import {
  LEGAL,
  legalEntityJaDisplay,
  legalPhoneDisplay,
  legalRepresentativeDisplay,
  legalAddressDisplay,
} from "@/lib/legal-config";
import { PLAN_SALE, formatJpy } from "@/lib/promotions";
import { pageMetadata } from "@/lib/site-metadata";

export const metadata: Metadata = pageMetadata(
  "/tokushoho",
  "特定商取引法に基づく表記 · Spart Data",
  "事業者、価格、支払方法、ポイント有効期限、返金条件等の法定表示。"
);

export default function TokushohoPage() {
  return (
    <StudioMarketingPage title="特定商取引法に基づく表記">
      <dl className="space-y-4">
        <div>
          <dt className="font-semibold text-ink">販売業者</dt>
          <dd>{legalEntityJaDisplay()}</dd>
        </div>
        <div>
          <dt className="font-semibold text-ink">運営責任者</dt>
          <dd>{legalRepresentativeDisplay()}</dd>
        </div>
        <div>
          <dt className="font-semibold text-ink">所在地</dt>
          <dd>{legalAddressDisplay()}</dd>
        </div>
        <div>
          <dt className="font-semibold text-ink">連絡先</dt>
          <dd>
            <a href={`mailto:${LEGAL.email}`} className="text-hermes hover:underline">
              {LEGAL.email}
            </a>
            <br />
            <span className="text-slate-500">電話：{legalPhoneDisplay()}</span>
          </dd>
        </div>
        <div>
          <dt className="font-semibold text-ink">販売価格</dt>
          <dd>
            各プランは
            <Link href="/pricing" className="text-hermes hover:underline">
              料金ページ
            </Link>
            参照（例：Creator {formatJpy(PLAN_SALE.creator.saleJpy)}/月、Pro{" "}
            {formatJpy(PLAN_SALE.pro.saleJpy)}/月）。生成 pt は従量課金。
          </dd>
        </div>
        <div>
          <dt className="font-semibold text-ink">商品代金以外の必要料金</dt>
          <dd>インターネット接続料、通信料はお客様負担。</dd>
        </div>
        <div>
          <dt className="font-semibold text-ink">支払方法</dt>
          <dd>クレジットカード（Stripe 経由）。銀行振込・コンビニ払いは現在非対応。</dd>
        </div>
        <div>
          <dt className="font-semibold text-ink">支払時期</dt>
          <dd>申込時に即時決済。サブスクリプションは更新日に自動課金。</dd>
        </div>
        <div>
          <dt className="font-semibold text-ink">商品の引渡時期</dt>
          <dd>決済完了後、直ちに pt 付与および会員機能を利用可能。</dd>
        </div>
        <div>
          <dt className="font-semibold text-ink">ポイントの有効期限</dt>
          <dd>{LEGAL.ptExpiry}（180日以内の前払式支払手段に該当しない運用）。</dd>
        </div>
        <div>
          <dt className="font-semibold text-ink">ポイントの払い戻し</dt>
          <dd>
            サービス提供不能時、当社起因のシステム障害により pt
            が正常に消費・付与できなかった場合、pt 返還または返金に応じます。詳細は
            <Link href="/terms" className="text-hermes hover:underline">
              利用規約
            </Link>
            を参照。
          </dd>
        </div>
        <div>
          <dt className="font-semibold text-ink">返品・キャンセル</dt>
          <dd>
            デジタルコンテンツの性質上、お客様都合による返金は原則お受けできません。法令上返金義務がある場合、サービス未提供、当社起因の障害の場合は
            <Link href="/terms" className="text-hermes hover:underline">
              利用規約
            </Link>
            に従い返金または pt 返還を行います。
          </dd>
        </div>
      </dl>
    </StudioMarketingPage>
  );
}
