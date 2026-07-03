import type { Metadata } from "next";
import { pageMetadata } from "@/lib/site-metadata";

export const metadata: Metadata = pageMetadata(
  "/login",
  "ログイン · Spart Data Studio",
  "Sign in to Spart Data Studio — one account for image, video, workflow, and API."
);

export default function LoginLayout({ children }: { children: React.ReactNode }) {
  return children;
}
