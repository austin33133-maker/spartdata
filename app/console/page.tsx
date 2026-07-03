"use client";

import { useState } from "react";
import { StudioLayout } from "@/components/layout/AppSidebar";
import { chatCompletion } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import { SITE } from "@/lib/data";
import { Send, Loader2 } from "lucide-react";

interface Message {
  role: "user" | "assistant";
  content: string;
}

export default function ConsolePage() {
  const { user, syncQuotaFromServer } = useAuth();
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content: "你好！我是 Spart Data AI 助手。有什么可以帮你的？",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [model, setModel] = useState("gpt-4o");

  const send = async () => {
    if (!input.trim() || loading) return;
    const userMsg: Message = { role: "user", content: input };
    setMessages((m) => [...m, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const result = await chatCompletion(
        model,
        [...messages, userMsg].map((m) => ({
          role: m.role,
          content: m.content,
        })),
        user?.apiKey
      );
      setMessages((m) => [
        ...m,
        { role: "assistant", content: result.content },
      ]);
      await syncQuotaFromServer();
    } catch (e) {
      setMessages((m) => [
        ...m,
        {
          role: "assistant",
          content: e instanceof Error ? e.message : "请求失败",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <StudioLayout>
      <div className="flex h-full flex-col">
        <div className="border-b bg-white px-6 py-4">
          <h1 className="text-lg font-bold">AI 对话 · Console</h1>
          <p className="text-sm text-gray-500">
            连接 {SITE.apiBase} · 与创作共用算力
          </p>
          <select
            value={model}
            onChange={(e) => setModel(e.target.value)}
            className="mt-2 rounded border px-2 py-1 text-sm"
          >
            <option value="gpt-4o">gpt-4o</option>
            <option value="claude-sonnet-4-20250514">claude-sonnet-4</option>
            <option value="gemini-2.0-flash">gemini-2.0-flash</option>
            <option value="deepseek-chat">deepseek-chat</option>
          </select>
        </div>
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {messages.map((m, i) => (
            <div
              key={i}
              className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm ${
                  m.role === "user"
                    ? "bg-hermes text-white"
                    : "bg-white border border-gray-200"
                }`}
              >
                {m.content}
              </div>
            </div>
          ))}
          {loading && (
            <Loader2 className="h-5 w-5 animate-spin text-hermes" />
          )}
        </div>
        <div className="border-t bg-white p-4">
          <div className="mx-auto flex max-w-3xl gap-2">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && send()}
              placeholder="输入消息..."
              className="flex-1 rounded-xl border px-4 py-3"
            />
            <button
              onClick={send}
              disabled={loading}
              className="rounded-xl bg-hermes px-4 py-3 text-white disabled:opacity-50"
            >
              <Send className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>
    </StudioLayout>
  );
}
