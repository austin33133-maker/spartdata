"use client";

import { useEffect, useState } from "react";

interface TypewriterOptions {
  typeMs?: number;
  deleteMs?: number;
  pauseMs?: number;
  enabled?: boolean;
  /** cycle: type → pause → delete → next phrase; once: type once and hold (d.design Agent hint) */
  variant?: "cycle" | "once";
}

/** Cycles phrases with type → pause → delete → next, or types once and holds. */
export function useTypewriterPlaceholder(
  phrases: readonly string[],
  {
    typeMs = 42,
    deleteMs = 24,
    pauseMs = 2200,
    enabled = true,
    variant = "cycle",
  }: TypewriterOptions = {}
) {
  const [text, setText] = useState("");
  const [index, setIndex] = useState(0);
  const [charIndex, setCharIndex] = useState(0);
  const [deleting, setDeleting] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!enabled || phrases.length === 0) {
      setText("");
      setDone(false);
      return;
    }

    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reduced) {
      setText(variant === "once" ? phrases[0] : phrases[0]);
      setDone(variant === "once");
      if (variant === "cycle") {
        let i = 0;
        const id = window.setInterval(() => {
          i = (i + 1) % phrases.length;
          setText(phrases[i]);
        }, Math.max(pauseMs, 3000));
        return () => window.clearInterval(id);
      }
      return;
    }

    if (variant === "once") {
      const phrase = phrases[0] ?? "";
      if (done || charIndex >= phrase.length) {
        setText(phrase);
        setDone(true);
        return;
      }
      const id = window.setTimeout(() => {
        setCharIndex((c) => c + 1);
        setText(phrase.slice(0, charIndex + 1));
      }, typeMs);
      return () => window.clearTimeout(id);
    }

    const phrase = phrases[index % phrases.length];

    if (!deleting) {
      if (charIndex < phrase.length) {
        const id = window.setTimeout(() => {
          setCharIndex((c) => c + 1);
          setText(phrase.slice(0, charIndex + 1));
        }, typeMs);
        return () => window.clearTimeout(id);
      }
      const id = window.setTimeout(() => setDeleting(true), pauseMs);
      return () => window.clearTimeout(id);
    }

    if (charIndex > 0) {
      const id = window.setTimeout(() => {
        setCharIndex((c) => c - 1);
        setText(phrase.slice(0, charIndex - 1));
      }, deleteMs);
      return () => window.clearTimeout(id);
    }

    setDeleting(false);
    setIndex((i) => (i + 1) % phrases.length);
  }, [
    phrases,
    index,
    charIndex,
    deleting,
    done,
    enabled,
    typeMs,
    deleteMs,
    pauseMs,
    variant,
  ]);

  useEffect(() => {
    if (!enabled) return;
    setIndex(0);
    setCharIndex(0);
    setDeleting(false);
    setDone(false);
    setText("");
  }, [phrases, enabled, variant]);

  return text;
}
