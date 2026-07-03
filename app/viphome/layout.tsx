import type { Metadata } from "next";
import { pageMetadata } from "@/lib/site-metadata";

export const metadata: Metadata = pageMetadata(
  "/viphome",
  "会員プラン · Spart Data",
  "Member plans, daily credits, and Pro queue for marketplace sellers."
);

export default function VipHomeLayout({ children }: { children: React.ReactNode }) {
  return children;
}
