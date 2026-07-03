"use client";

import { useEffect, useState } from "react";
import { X, Sparkles } from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { useTranslations } from "@/lib/i18n";
import { BenefitGrid } from "./BenefitGrid";
import Link from "next/link";

const WELCOME_KEY = "spart_welcome_shown";

export function WelcomeModal() {
  const { isLoggedIn, loading, user } = useAuth();
  const { t, tf } = useTranslations();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (loading || !isLoggedIn) {
      setOpen(false);
      return;
    }
    if (sessionStorage.getItem(WELCOME_KEY)) return;
    const id = window.setTimeout(() => setOpen(true), 400);
    return () => clearTimeout(id);
  }, [isLoggedIn, loading]);

  const dismiss = () => {
    sessionStorage.setItem(WELCOME_KEY, "1");
    setOpen(false);
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center bg-ink/55 p-4 backdrop-blur-sm">
      <div className="relative w-full max-w-[420px] modal-shell">
        <button
          type="button"
          onClick={dismiss}
          className="absolute right-4 top-4 z-10 rounded-full p-1.5 text-gray-400 hover:bg-gray-100"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="bg-gradient-to-b from-hermes/10 via-orange-50/40 to-white px-6 pb-2 pt-8 text-center">
          <span className="inline-flex items-center gap-1 rounded-full bg-white/90 px-3 py-1 text-[10px] font-bold text-hermes shadow-sm">
            <Sparkles className="h-3 w-3" />
            {t.welcome.badge}
          </span>
          <p className="mt-3 text-xl font-bold text-ink">
            {tf(t.welcome.title, { name: user?.username || "" })}
          </p>
          <p className="mt-2 text-sm text-slate-600">{tf(t.welcome.subtitle)}</p>
        </div>

        <div className="px-6 pb-6">
          <BenefitGrid className="mt-2" />
          <Link
            href="/ai-tool/image-generator"
            onClick={dismiss}
            className="btn-primary mt-4 w-full"
          >
            {t.welcome.cta}
          </Link>
          <button
            type="button"
            onClick={dismiss}
            className="mt-3 w-full text-center text-xs text-gray-400 hover:text-gray-600"
          >
            {t.welcome.later}
          </button>
        </div>
      </div>
    </div>
  );
}
