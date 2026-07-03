"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import { MessageSquareHeart } from "lucide-react";
import { useTranslations } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const FEEDBACK_KEY = "spart_user_feedback";

export function FeedbackForm({ fullPage = false }: { fullPage?: boolean }) {
  const pathname = usePathname();
  const { t } = useTranslations();
  const a = t.assist ?? {
    feedbackTitle: "您的建议非常重要",
    feedbackLead: "每一条用户建议我们都会认真阅读。",
    feedbackPlaceholder: "描述你的想法…",
    feedbackSubmit: "提交建议",
    feedbackThanks: "感谢你的反馈。",
    feedbackImportant: "你的声音对我们很重要",
  };

  const [feedback, setFeedback] = useState("");
  const [sent, setSent] = useState(false);

  const submit = () => {
    const text = feedback.trim();
    if (!text) return;
    try {
      const prev = JSON.parse(localStorage.getItem(FEEDBACK_KEY) || "[]") as unknown[];
      localStorage.setItem(
        FEEDBACK_KEY,
        JSON.stringify([...prev, { text, path: pathname, at: new Date().toISOString() }].slice(-50))
      );
    } catch {
      /* ignore */
    }
    setSent(true);
    setFeedback("");
  };

  return (
    <div className={cn(fullPage && "max-w-lg")}>
      <div className="flex items-start gap-3 rounded-[16px] border border-hermes/20 bg-[#fff8f3] p-4">
        <MessageSquareHeart className="mt-0.5 h-5 w-5 shrink-0 text-hermes" />
        <div>
          <p className="text-[15px] font-bold text-ink">{a.feedbackTitle}</p>
          <p className="mt-1 text-[12px] font-semibold text-hermes">{a.feedbackImportant}</p>
          <p className="mt-2 text-[13px] leading-relaxed text-slate-600">{a.feedbackLead}</p>
        </div>
      </div>

      {sent ? (
        <p className="mt-6 rounded-[12px] bg-emerald-50 px-4 py-4 text-[14px] text-emerald-700">
          {a.feedbackThanks}
        </p>
      ) : (
        <>
          <textarea
            value={feedback}
            onChange={(e) => setFeedback(e.target.value)}
            placeholder={a.feedbackPlaceholder}
            rows={fullPage ? 8 : 4}
            className="mt-6 w-full rounded-[14px] border border-[#ebebeb] bg-white px-4 py-3 text-[14px] leading-relaxed outline-none focus:border-hermes/40"
          />
          <button
            type="button"
            onClick={submit}
            disabled={!feedback.trim()}
            className="btn-primary mt-4 w-full sm:w-auto"
          >
            {a.feedbackSubmit}
          </button>
        </>
      )}
    </div>
  );
}
