import type { Metadata } from "next";
import { StudioMarketingPage } from "@/components/studio/StudioMarketingPage";
import { pageMetadata } from "@/lib/site-metadata";

export const metadata: Metadata = pageMetadata(
  "/contact",
  "お問い合わせ · Spart Data",
  "contact@spartdata.com — サポート・法人契約・API 連携。"
);

export default function ContactPage() {
  return (
    <StudioMarketingPage title="お問い合わせ">
      <p>以下のメールアドレスまでご連絡ください。通常 2 営業日以内に返信します。</p>
      <dl className="mt-6 space-y-3 rounded-[14px] border border-[var(--border)] bg-[var(--bg-muted)] p-5">
        <div>
          <dt className="text-[12px] font-semibold uppercase tracking-wide text-slate-400">一般</dt>
          <dd>
            <a href="mailto:contact@spartdata.com" className="text-hermes hover:underline">
              contact@spartdata.com
            </a>
          </dd>
        </div>
        <div>
          <dt className="text-[12px] font-semibold uppercase tracking-wide text-slate-400">API / 法人</dt>
          <dd>
            <a href="mailto:api@spartdata.com" className="text-hermes hover:underline">
              api@spartdata.com
            </a>
          </dd>
        </div>
        <div>
          <dt className="text-[12px] font-semibold uppercase tracking-wide text-slate-400">セキュリティ</dt>
          <dd>
            <a href="mailto:security@spartdata.com" className="text-hermes hover:underline">
              security@spartdata.com
            </a>
          </dd>
        </div>
      </dl>
    </StudioMarketingPage>
  );
}
