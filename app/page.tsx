import type { Metadata } from "next";
import { StudioHomeClientMount } from "@/components/studio/StudioHomeClientMount";
import { StudioHomeSsrShell } from "@/components/studio/StudioHomeSsrShell";
import { pageMetadata } from "@/lib/site-metadata";

export const metadata: Metadata = pageMetadata(
  "/",
  "Spart Data — AI 創作ワークスペース",
  "複数モデル対応 · 日本語ワークフロー · データは AWS 東京リージョン保管"
);

export default function Page() {
  return (
    <div className="studio-page-stack">
      <StudioHomeSsrShell />
      <StudioHomeClientMount />
    </div>
  );
}
