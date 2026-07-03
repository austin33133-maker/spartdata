"use client";

import Link from "next/link";
import { SpartSpark } from "./SpartSpark";
import { cn } from "@/lib/utils";

/** 品牌吉祥物 GIF — 透明底循环动效（可用 img 标签直接引用） */
export const SPARK_GIF = "/brand/spart-spark.gif";

/** Spart 品牌吉祥物 — 原创 SVG 动效（全站默认） */
export function SpartPotato({
  size = "md",
  className,
  href,
  linkLabel,
  alive = true,
  glow = true,
}: {
  size?: "xs" | "sm" | "md" | "lg" | "xl" | "hero";
  className?: string;
  href?: string;
  /** 链接/tooltip 文案（非角色名） */
  linkLabel?: string;
  alive?: boolean;
  glow?: boolean;
}) {
  const box =
    size === "xs"
      ? "h-7 w-7"
      : size === "sm"
        ? "h-9 w-9"
        : size === "lg"
          ? "h-14 w-14"
          : size === "xl"
            ? "h-[72px] w-[72px]"
            : size === "hero"
              ? "h-32 w-32 overflow-visible md:h-44 md:w-44"
              : "h-11 w-11";

  const inner = (
    <div
      className={cn(
        "relative shrink-0 overflow-visible bg-transparent",
        alive && "spart-spark-alive-wrap",
        glow && alive && "spart-spark-glow",
        box,
        className
      )}
      aria-hidden
    >
      <SpartSpark />
    </div>
  );

  if (href) {
    return (
      <Link
        href={href}
        className="inline-block transition hover:scale-[1.04]"
        title={linkLabel}
        aria-label={linkLabel}
      >
        {inner}
      </Link>
    );
  }

  return inner;
}

export const SpartBean = SpartPotato;
export const SpartMango = SpartPotato;
export const SpartSparkMascot = SpartPotato;
