"use client";

import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { useAuth } from "@/lib/auth-context";

const DISMISS_KEY = "spart_credits_reminder_dismissed";

interface CreditsReminderToastProps {
  title: string;
  subtitle: string;
  cta: string;
}

export function CreditsReminderToast({ title, subtitle, cta }: CreditsReminderToastProps) {
  const { isLoggedIn, loading, user } = useAuth();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (loading || !isLoggedIn) return;
    if (sessionStorage.getItem(DISMISS_KEY)) return;
    if ((user?.credits ?? 0) > 0) {
      const t = setTimeout(() => setVisible(true), 2500);
      return () => clearTimeout(t);
    }
  }, [isLoggedIn, loading, user?.credits]);

  if (!visible) return null;

  const dismiss = () => {
    sessionStorage.setItem(DISMISS_KEY, "1");
    setVisible(false);
  };

  return (
    <div className="fixed right-6 top-24 z-[60] w-[260px] overflow-hidden rounded-2xl bg-ink text-white shadow-premium-lg">
      <button
        type="button"
        onClick={dismiss}
        className="absolute right-2 top-2 rounded-full p-1 text-white/60 hover:bg-white/10 hover:text-white"
      >
        <X className="h-3.5 w-3.5" />
      </button>
      <div className="px-4 pb-4 pt-5">
        <p className="pr-6 text-[13px] font-semibold leading-snug">{title}</p>
        <p className="mt-1.5 text-[11px] text-white/70">{subtitle}</p>
        <button
          type="button"
          onClick={dismiss}
          className="mt-3 w-full rounded-xl bg-white py-2 text-[12px] font-semibold text-ink transition hover:bg-white/90"
        >
          {cta}
        </button>
      </div>
    </div>
  );
}
