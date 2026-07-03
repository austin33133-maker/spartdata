"use client";

import Link from "next/link";
import { LEGAL, legalEntityEnDisplay } from "@/lib/legal-config";

/** Site-wide legal & support links for public pages. */
export function StudioSiteFooter({ className = "" }: { className?: string }) {
  const year = new Date().getFullYear();
  const links = [
    { href: "/terms", label: "利用規約" },
    { href: "/privacy", label: "プライバシーポリシー" },
    { href: "/tokushoho", label: "特定商取引法に基づく表記" },
    { href: "/company", label: "会社概要" },
    { href: "/contact", label: "お問い合わせ" },
  ];

  return (
    <footer
      className={`mt-12 border-t border-[#e8e8e8] pt-8 pb-28 text-[12px] text-slate-500 md:pb-32 ${className}`}
    >
      <nav className="flex flex-wrap gap-x-4 gap-y-2">
        {links.map(({ href, label }) => (
          <Link key={href} href={href} className="hover:text-hermes">
            {label}
          </Link>
        ))}
      </nav>
      <p className="mt-4 leading-relaxed">
        © {year} {legalEntityEnDisplay()} · {LEGAL.dataRegion}
      </p>
      <p className="mt-1">
        {LEGAL.newApiAgpl}
        {" · "}
        <a
          href={LEGAL.newApiSourceUrl}
          className="hover:text-hermes"
          target="_blank"
          rel="noopener noreferrer"
        >
          ソース
        </a>
      </p>
      <p className="mt-1">
        <a href={`mailto:${LEGAL.email}`} className="hover:text-hermes">
          {LEGAL.email}
        </a>
      </p>
    </footer>
  );
}
