"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowUp,
  ImageIcon,
  ImagePlus,
  Settings2,
  Sparkles,
  Video,
  Wand2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  composeExamplesForMode,
  fullComposePhrase,
} from "@/lib/compose-placeholders";
import { useTypewriterPlaceholder } from "@/lib/use-typewriter-placeholder";

type MediaMode = "image" | "video";

/** Bottom compose box — cycling typewriter placeholder. */
export function ForgeCommandBar({
  className,
  compact = false,
}: {
  className?: string;
  compact?: boolean;
}) {
  const router = useRouter();
  const [prompt, setPrompt] = useState("");
  const [mode, setMode] = useState<MediaMode>("image");
  const [focused, setFocused] = useState(false);

  const phrases = useMemo(
    () => composeExamplesForMode(mode).map((ex) => fullComposePhrase(ex, mode)),
    [mode]
  );

  const typewriter = useTypewriterPlaceholder(phrases, {
    enabled: !prompt && !focused,
  });

  const submit = () => {
    const q = prompt.trim();
    const base =
      mode === "video" ? "/ai-tool/video-generator" : "/ai-tool/image-generator";
    router.push(q ? `${base}?prompt=${encodeURIComponent(q)}` : base);
  };

  const showGhost = !prompt && !focused;

  return (
    <div
      className={cn(
        "pointer-events-none fixed bottom-4 left-0 right-0 z-40 flex justify-center px-4 md:left-[var(--sidebar-width)]",
        className
      )}
    >
      <div
        className={cn(
          "pointer-events-auto w-full max-w-[780px] rounded-[20px] border border-[var(--border-strong)] bg-white/96 p-3 shadow-dock backdrop-blur-md",
          compact && "max-w-[680px]"
        )}
      >
        <div className="flex gap-3">
          <button
            type="button"
            onClick={() =>
              router.push(
                mode === "video"
                  ? "/ai-tool/video-generator"
                  : "/ai-tool/image-generator"
              )
            }
            className="flex h-[72px] w-[52px] shrink-0 flex-col items-center justify-center gap-1 rounded-[12px] border border-dashed border-[var(--border)] bg-[var(--bg-subtle)] text-[10px] text-slate-500 transition hover:border-hermes/40 hover:text-hermes"
            title="上传参考图"
          >
            <ImagePlus className="h-4 w-4" />
            参考图
          </button>

          <div className="min-w-0 flex-1">
            <div className="relative min-h-[44px]">
              {showGhost && (
                <p
                  className="pointer-events-none absolute inset-0 flex items-start pt-0.5 text-[13px] leading-relaxed text-slate-400"
                  aria-hidden
                >
                  {typewriter}
                  <span className="ml-0.5 inline-block h-[1.1em] w-[2px] animate-pulse bg-slate-300 align-middle" />
                </p>
              )}
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                onFocus={() => setFocused(true)}
                onBlur={() => setFocused(false)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    submit();
                  }
                }}
                rows={2}
                className="relative z-[1] min-h-[44px] w-full resize-none bg-transparent text-[13px] leading-relaxed text-ink outline-none"
              />
            </div>

            <div className="mt-2 flex flex-wrap items-center gap-2 border-t border-[var(--border)] pt-2">
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setMode("image")}
                  className={cn(
                    "forge-mode-tab gap-1",
                    mode === "image" && "forge-mode-tab-active"
                  )}
                >
                  <ImageIcon className="h-3 w-3" />
                  图片
                </button>
                <button
                  type="button"
                  onClick={() => setMode("video")}
                  className={cn(
                    "forge-mode-tab gap-1",
                    mode === "video" && "forge-mode-tab-active"
                  )}
                >
                  <Video className="h-3 w-3" />
                  视频
                </button>
                <span className="mx-1 hidden h-4 w-px bg-[var(--border)] sm:inline" />
                <span className="hidden items-center gap-1 rounded-[6px] px-2 py-1 text-[11px] text-slate-500 sm:inline-flex">
                  <Sparkles className="h-3 w-3" />
                  Spart 模型
                </span>
                <button
                  type="button"
                  className="hidden items-center gap-1 rounded-[6px] px-2 py-1 text-[11px] text-slate-500 hover:bg-[var(--bg-subtle)] sm:inline-flex"
                  title="参数"
                >
                  <Settings2 className="h-3 w-3" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (!prompt.trim() && typewriter) {
                      setPrompt(typewriter.replace(/^一句话生成创意，如：/, ""));
                    }
                  }}
                  className="hidden items-center gap-1 rounded-[6px] px-2 py-1 text-[11px] text-slate-500 hover:bg-[var(--bg-subtle)] sm:inline-flex"
                >
                  <Wand2 className="h-3 w-3" />
                  填入示例
                </button>
              </div>

              <button
                type="button"
                onClick={submit}
                className="ml-auto inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-ink text-white transition hover:bg-ink-800 disabled:opacity-40"
                aria-label="开始生成"
              >
                <ArrowUp className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
