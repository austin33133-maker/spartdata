"use client";

import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { useTranslations } from "@/lib/i18n";
import { openAuthModal } from "@/lib/auth-modal-context";
import { BenefitGrid, BenefitCta } from "./BenefitGrid";

const EXIT_KEY = "spart_exit_intent_seen";

/** Mouse-leave retention — guests only. */
export function ExitIntentModal() {
  const { isLoggedIn, loading } = useAuth();
  const { t, tf } = useTranslations();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (loading || isLoggedIn) {
      setOpen(false);
      return;
    }
    if (sessionStorage.getItem(EXIT_KEY)) return;

    const onLeave = (e: MouseEvent) => {
      if (e.clientY > 10) return;
      if (sessionStorage.getItem(EXIT_KEY)) return;
      setOpen(true);
      sessionStorage.setItem(EXIT_KEY, "1");
    };

    document.addEventListener("mouseout", onLeave);
    return () => document.removeEventListener("mouseout", onLeave);
  }, [isLoggedIn, loading]);

  const dismiss = () => setOpen(false);

  if (!open || isLoggedIn) return null;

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

        <div className="bg-gradient-to-b from-rose-50/80 to-white px-6 pb-2 pt-8 text-center">
          <p className="text-xl font-bold text-ink">{t.exitIntent.title}</p>
          <p className="mt-2 text-sm text-slate-600">{tf(t.exitIntent.subtitle)}</p>
        </div>

        <div className="px-6 pb-6">
          <BenefitGrid className="mt-2" />
          <BenefitCta
            onClick={() => {
              dismiss();
              openAuthModal("login");
            }}
            label={t.exitIntent.cta}
          />
          <button
            type="button"
            onClick={dismiss}
            className="mt-3 w-full text-center text-xs text-gray-400 hover:text-gray-600"
          >
            {t.exitIntent.later}
          </button>
        </div>
      </div>
    </div>
  );
}
