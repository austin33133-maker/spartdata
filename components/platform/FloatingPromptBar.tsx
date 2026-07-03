"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { Plus, ArrowUp, ImageIcon, Video, UserCircle, Move } from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { useTranslations } from "@/lib/i18n";
import { goToLogin } from "@/lib/auth-return";
import { cn } from "@/lib/utils";

export function FloatingPromptBar() {
  const { t } = useTranslations();
  const [prompt, setPrompt] = useState("");
  const [mode, setMode] = useState("image");
  const router = useRouter();
  const { isLoggedIn } = useAuth();

  const modes = useMemo(
    () => [
      { id: "image", label: t.home.promptModes.image, icon: ImageIcon, href: "/ai-tool/image-generator" },
      { id: "video", label: t.home.promptModes.video, icon: Video, href: "/ai-tool/video-generator" },
      { id: "avatar", label: t.home.promptModes.avatar, icon: UserCircle, href: "/ai-tool/video-generator?tab=digital-human" },
      { id: "motion", label: t.home.promptModes.motion, icon: Move, href: "/ai-tool/video-generator?tab=motion" },
    ],
    [t]
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const selected = modes.find((m) => m.id === mode) || modes[0];
    const q = prompt.trim() ? `?prompt=${encodeURIComponent(prompt.trim())}` : "";
    if (!isLoggedIn) {
      goToLogin(`${selected.href}${q}`);
      return;
    }
    router.push(`${selected.href}${q}`);
  };

  return (
    <div className="pointer-events-none fixed bottom-6 left-[228px] right-0 z-50 flex justify-center px-8">
      <div className="pointer-events-auto w-full max-w-[780px]">
        <div className="mb-3 flex justify-center gap-6">
          {modes.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setMode(m.id)}
              className={cn(
                "flex items-center gap-1.5 text-[11px] font-medium transition",
                mode === m.id ? "text-hermes-700" : "text-slate-500 hover:text-ink"
              )}
            >
              <m.icon className="h-3.5 w-3.5" />
              {m.label}
            </button>
          ))}
        </div>
        <form
          onSubmit={handleSubmit}
          className="glass-panel flex items-center gap-2 rounded-full p-2 pl-3 shadow-dock"
        >
          <button
            type="button"
            className="btn-ghost h-10 w-10 shrink-0 rounded-xl bg-[var(--bg-subtle)] p-0 text-slate-500"
          >
            <Plus className="h-4 w-4" />
          </button>
          <input
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder={t.home.promptPlaceholder}
            className="min-w-0 flex-1 bg-transparent px-1 text-[13px] outline-none placeholder:text-slate-400"
          />
          <button
            type="submit"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-ink text-white transition hover:bg-ink-800"
          >
            <ArrowUp className="h-4 w-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
