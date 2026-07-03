"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Bot, Headphones, MessageSquareHeart, Send, Sparkles, X } from "lucide-react";
import { SpartPotato } from "@/components/brand/SpartPotato";
import { LEGAL } from "@/lib/legal-config";
import { pathHasInlineCompose, requestComposeFocus } from "@/lib/compose-modes";
import { useTranslations } from "@/lib/i18n";
import { cn } from "@/lib/utils";

type Tab = "agent" | "support" | "feedback";

type ChatMsg = { id: string; role: "user" | "bot"; text: string };

const FEEDBACK_KEY = "spart_user_feedback";

function supportReply(input: string): string {
  const q = input.toLowerCase();
  if (/积分|pt|点数|余额/.test(q)) {
    return "每日登录可领取 20 pt。可在「我的 → 余额」查看明细，或购买加油包补充。";
  }
  if (/会员|订阅|价格|付费/.test(q)) {
    return "会员方案在「我的 → 会员」页面，支持月付与加油包。如需企业方案请发邮件至 contact@spartdata.com。";
  }
  if (/agent|助手|创作|画布/.test(q)) {
    return "点击「创作助手」可打开 Agent 画布，或在本页直接描述需求。Agent 会分步帮你配置参数。";
  }
  if (/登录|注册|密码/.test(q)) {
    return "登录/注册请点击右上角头像。忘记密码可通过邮箱验证码重置。";
  }
  if (/bug|错误|加载|失败/.test(q)) {
    return "若页面加载异常，请尝试 Ctrl+Shift+R 硬刷新。仍有问题请通过「意见反馈」告诉我们，或邮件联系客服。";
  }
  return "已收到你的消息。客服会在工作时间内尽快回复；紧急事项请发邮件至 " + LEGAL.email + "。";
}

export function GlobalAssistDock() {
  const pathname = usePathname();
  const router = useRouter();
  const { t } = useTranslations();
  const a = t.assist ?? {
    openLabel: "助手与客服",
    agentTab: "创作助手",
    supportTab: "在线客服",
    feedbackTab: "意见反馈",
    agentHint: "描述创作需求，Agent 分步协助。",
    openCanvas: "打开 Agent 画布",
    askAgent: "在当前页提问",
    supportGreeting: "你好，有什么可以帮你？",
    supportPlaceholder: "输入问题…",
    supportSend: "发送",
    supportEscalate: "转人工邮件",
    feedbackTitle: "您的建议非常重要",
    feedbackLead: "每一条建议我们都会认真阅读。",
    feedbackPlaceholder: "描述你的想法…",
    feedbackSubmit: "提交建议",
    feedbackThanks: "感谢你的反馈。",
    feedbackImportant: "你的声音对我们很重要",
  };

  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<Tab>("support");
  const [supportInput, setSupportInput] = useState("");
  const [supportMsgs, setSupportMsgs] = useState<ChatMsg[]>([
    { id: "greet", role: "bot", text: a.supportGreeting },
  ]);
  const [feedback, setFeedback] = useState("");
  const [feedbackSent, setFeedbackSent] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);

  const hidden =
    pathname.startsWith("/login") ||
    pathname.startsWith("/register") ||
    pathname.startsWith("/admin") ||
    pathname.startsWith("/canvas");

  const inlineCompose = pathHasInlineCompose(pathname);
  const onCanvas = pathname.startsWith("/canvas");

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
  }, [supportMsgs, open, tab]);

  const sendSupport = useCallback(() => {
    const text = supportInput.trim();
    if (!text) return;
    const userMsg: ChatMsg = { id: `u${Date.now()}`, role: "user", text };
    setSupportMsgs((prev) => [...prev, userMsg]);
    setSupportInput("");
    window.setTimeout(() => {
      setSupportMsgs((prev) => [
        ...prev,
        { id: `b${Date.now()}`, role: "bot", text: supportReply(text) },
      ]);
    }, 600);
  }, [supportInput]);

  const submitFeedback = () => {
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
    setFeedbackSent(true);
    setFeedback("");
  };

  const openAgent = () => {
    setOpen(false);
    if (onCanvas) return;
    if (inlineCompose) {
      requestComposeFocus("agent");
      return;
    }
    router.push("/canvas");
  };

  if (hidden) return null;

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className={cn(
          "global-assist-fab",
          open && "global-assist-fab-open"
        )}
        aria-label={a.openLabel}
        aria-expanded={open}
      >
        {open ? <X className="h-5 w-5" /> : <Headphones className="h-5 w-5" />}
        {!open && <span className="global-assist-fab-pulse" aria-hidden />}
      </button>

      {open && (
        <div className="global-assist-panel" role="dialog" aria-label={a.openLabel}>
          <div className="global-assist-tabs">
            {(
              [
                ["agent", a.agentTab, Bot],
                ["support", a.supportTab, Headphones],
                ["feedback", a.feedbackTab, MessageSquareHeart],
              ] as const
            ).map(([id, label, Icon]) => (
              <button
                key={id}
                type="button"
                className={cn("global-assist-tab", tab === id && "global-assist-tab-active")}
                onClick={() => {
                  setTab(id);
                  setFeedbackSent(false);
                }}
              >
                <Icon className="h-3.5 w-3.5" />
                {label}
              </button>
            ))}
          </div>

          {tab === "agent" && (
            <div className="global-assist-body">
              <div className="flex items-center gap-3 rounded-[14px] bg-[#fff8f3] p-3">
                <SpartPotato size="sm" alive glow={false} />
                <p className="text-[13px] leading-relaxed text-slate-600">{a.agentHint}</p>
              </div>
              <button type="button" className="global-assist-action mt-3" onClick={openAgent}>
                <Sparkles className="h-4 w-4" />
                {onCanvas ? a.askAgent : a.openCanvas}
              </button>
              {!onCanvas && inlineCompose && (
                <button
                  type="button"
                  className="global-assist-action-secondary mt-2"
                  onClick={() => {
                    setOpen(false);
                    requestComposeFocus("agent");
                  }}
                >
                  {a.askAgent}
                </button>
              )}
            </div>
          )}

          {tab === "support" && (
            <div className="global-assist-body global-assist-chat">
              <div ref={listRef} className="global-assist-messages">
                {supportMsgs.map((m) => (
                  <div
                    key={m.id}
                    className={cn(
                      "global-assist-msg",
                      m.role === "user" ? "global-assist-msg-user" : "global-assist-msg-bot"
                    )}
                  >
                    {m.text}
                  </div>
                ))}
              </div>
              <div className="global-assist-compose">
                <input
                  value={supportInput}
                  onChange={(e) => setSupportInput(e.target.value)}
                  placeholder={a.supportPlaceholder}
                  className="global-assist-input"
                  onKeyDown={(e) => e.key === "Enter" && sendSupport()}
                />
                <button type="button" className="global-assist-send" onClick={sendSupport} aria-label={a.supportSend}>
                  <Send className="h-4 w-4" />
                </button>
              </div>
              <a href={`mailto:${LEGAL.email}`} className="global-assist-escalate">
                {a.supportEscalate}
              </a>
            </div>
          )}

          {tab === "feedback" && (
            <div className="global-assist-body">
              <p className="text-[15px] font-bold text-ink">{a.feedbackTitle}</p>
              <p className="mt-1 text-[12px] font-medium text-hermes">{a.feedbackImportant}</p>
              <p className="mt-2 text-[13px] leading-relaxed text-slate-500">{a.feedbackLead}</p>
              {feedbackSent ? (
                <p className="mt-4 rounded-[12px] bg-emerald-50 px-3 py-3 text-[13px] text-emerald-700">
                  {a.feedbackThanks}
                </p>
              ) : (
                <>
                  <textarea
                    value={feedback}
                    onChange={(e) => setFeedback(e.target.value)}
                    placeholder={a.feedbackPlaceholder}
                    rows={4}
                    className="global-assist-feedback-input mt-3"
                  />
                  <button
                    type="button"
                    className="global-assist-action mt-3"
                    onClick={submitFeedback}
                    disabled={!feedback.trim()}
                  >
                    {a.feedbackSubmit}
                  </button>
                </>
              )}
            </div>
          )}
        </div>
      )}
    </>
  );
}
