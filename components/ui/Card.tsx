import { cn } from "@/lib/utils";
import type { HTMLAttributes, ReactNode } from "react";

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  interactive?: boolean;
  padding?: "none" | "sm" | "md";
}

export function Card({
  children,
  className,
  interactive = true,
  padding = "md",
  ...props
}: CardProps) {
  return (
    <div
      className={cn(
        interactive ? "surface-card" : "rounded-md border border-[var(--border)] bg-white",
        padding === "sm" && "p-4",
        padding === "md" && "p-5",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}
