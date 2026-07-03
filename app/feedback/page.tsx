import type { Metadata } from "next";
import { StudioMarketingPage } from "@/components/studio/StudioMarketingPage";
import { pageMetadata } from "@/lib/site-metadata";
import { FeedbackForm } from "@/components/support/FeedbackForm";

export const metadata: Metadata = pageMetadata(
  "/feedback",
  "意见反馈 · Spart Studio",
  "您的建议非常重要 — 帮助我们打造更好的 AI 设计体验。"
);

export default function FeedbackPage() {
  return (
    <StudioMarketingPage title="意见反馈">
      <FeedbackForm fullPage />
    </StudioMarketingPage>
  );
}
