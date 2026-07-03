"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { chatCompletion, type ChatMessage } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import { goToLogin } from "@/lib/auth-return";
import { DEFAULT_CHAT_MODEL, getChatModel } from "@/lib/chat-models";
import { resolveChatModelId, useLiveChatModels } from "@/lib/use-live-chat-models";
import {
  scopedStorageKey,
  STORAGE_BASE,
  USER_CHANGED_EVENT,
} from "@/lib/user-scoped-storage";

export interface ChatBubble {
  id: string;
  role: "user" | "assistant";
  content: string;
  modelId: string;
  createdAt: number;
}

function storageKey(userId: string | null | undefined) {
  return scopedStorageKey(STORAGE_BASE.chatHistory, userId);
}

function loadMessages(userId: string | null | undefined): ChatBubble[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = sessionStorage.getItem(storageKey(userId));
    return raw ? (JSON.parse(raw) as ChatBubble[]) : [];
  } catch {
    return [];
  }
}

function saveMessages(userId: string | null | undefined, messages: ChatBubble[]) {
  if (typeof window === "undefined") return;
  sessionStorage.setItem(storageKey(userId), JSON.stringify(messages.slice(-80)));
}

export function useChatDock() {
  const { user, isLoggedIn, syncQuotaFromServer } = useAuth();
  const userId = user?.id ?? null;
  const { chatModels } = useLiveChatModels(user?.apiKey);
  const [chatModelId, setChatModelId] = useState(DEFAULT_CHAT_MODEL);
  const [chatInput, setChatInput] = useState("");
  const [messages, setMessages] = useState<ChatBubble[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const userRef = useRef(userId);

  useEffect(() => {
    setChatModelId((current) => resolveChatModelId(current, chatModels));
  }, [chatModels]);

  useEffect(() => {
    const onUserChanged = () => setMessages(loadMessages(userRef.current));
    window.addEventListener(USER_CHANGED_EVENT, onUserChanged);
    return () => window.removeEventListener(USER_CHANGED_EVENT, onUserChanged);
  }, []);

  useEffect(() => {
    userRef.current = userId;
    setMessages(loadMessages(userId));
  }, [userId]);

  useEffect(() => {
    saveMessages(userId, messages);
  }, [messages, userId]);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollTop = el.scrollHeight;
  }, [messages, loading]);

  const sendChat = useCallback(async () => {
    const text = chatInput.trim();
    if (!text || loading) return;

    if (!isLoggedIn) {
      goToLogin(window.location.pathname + window.location.search);
      return;
    }

    const model = getChatModel(chatModelId, chatModels);
    const userBubble: ChatBubble = {
      id: `chat-${Date.now()}-u`,
      role: "user",
      content: text,
      modelId: chatModelId,
      createdAt: Date.now(),
    };

    setChatInput("");
    setError(null);
    setLoading(true);
    setMessages((prev) => [...prev, userBubble]);

    const history: ChatMessage[] = [...messages, userBubble]
      .filter((m) => m.modelId === chatModelId)
      .slice(-12)
      .map((m) => ({ role: m.role, content: m.content }));

    try {
      const result = await chatCompletion(model.apiId, history, user?.apiKey);
      const assistantBubble: ChatBubble = {
        id: `chat-${Date.now()}-a`,
        role: "assistant",
        content: result.content || "（无回复内容）",
        modelId: chatModelId,
        createdAt: Date.now(),
      };
      setMessages((prev) => [...prev, assistantBubble]);
      await syncQuotaFromServer();
    } catch (e) {
      setError(e instanceof Error ? e.message : "对话失败");
      setMessages((prev) => prev.filter((m) => m.id !== userBubble.id));
      setChatInput(text);
    } finally {
      setLoading(false);
    }
  }, [
    chatInput,
    chatModelId,
    chatModels,
    isLoggedIn,
    loading,
    messages,
    syncQuotaFromServer,
    user?.apiKey,
  ]);

  const clearChat = useCallback(() => {
    setMessages([]);
    setError(null);
    saveMessages(userId, []);
  }, [userId]);

  return {
    chatModelId,
    setChatModelId,
    chatModels,
    chatInput,
    setChatInput,
    messages,
    loading,
    error,
    scrollRef,
    sendChat,
    clearChat,
  };
}
