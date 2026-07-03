"use client";

import Link from "next/link";
import { PlatformShell } from "@/components/platform";

import { StudioSiteFooter } from "./StudioSiteFooter";

interface StudioMarketingPageProps {
  title: string;
  children: React.ReactNode;
}

export function StudioMarketingPage({ title, children }: StudioMarketingPageProps) {
  return (
    <PlatformShell showCreationDock={false}>
      <div className="studio-canvas">
        <div className="studio-canvas-inner max-w-3xl">
          <nav className="mb-6 text-[13px] text-slate-500">
            <Link href="/" className="hover:text-hermes">
              Spart Data
            </Link>
            <span className="mx-2">/</span>
            <span className="text-ink">{title}</span>
          </nav>
          <h1 className="text-2xl font-bold tracking-tight text-ink md:text-3xl">{title}</h1>
          <div className="mt-8 space-y-4 text-[14px] leading-relaxed text-slate-600">{children}</div>
          <StudioSiteFooter />
        </div>
      </div>
    </PlatformShell>
  );
}
