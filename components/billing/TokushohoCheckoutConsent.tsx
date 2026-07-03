"use client";

import Link from "next/link";
import { LEGAL } from "@/lib/legal-config";

export function TokushohoCheckoutConsent({
  checked,
  onChange,
  id = "tokushoho-consent",
}: {
  checked: boolean;
  onChange: (value: boolean) => void;
  id?: string;
}) {
  return (
    <label htmlFor={id} className="flex cursor-pointer items-start gap-2 text-[12px] leading-snug text-slate-600">
      <input
        id={id}
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="mt-0.5 h-4 w-4 rounded border-slate-300"
      />
      <span>
        <Link href="/tokushoho" className="text-hermes hover:underline" target="_blank">
          ポイントの有効期限（{LEGAL.ptExpiry}）と払い戻し条件
        </Link>
        を確認しました
      </span>
    </label>
  );
}
