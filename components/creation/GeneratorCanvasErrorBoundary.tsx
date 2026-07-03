"use client";

import { Component, type ReactNode } from "react";
import Link from "next/link";

/** 生成页兜底 — 避免单点渲染错误导致整页白屏 */
export class GeneratorCanvasErrorBoundary extends Component<
  { children: ReactNode },
  { error: Error | null }
> {
  state = { error: null as Error | null };

  static getDerivedStateFromError(error: Error) {
    return { error };
  }

  render() {
    if (this.state.error) {
      return (
        <div className="generator-canvas flex flex-col items-center justify-center gap-4 px-6 py-20 text-center">
          <p className="text-[15px] font-medium text-slate-700">生成页加载失败</p>
          <p className="max-w-md text-[13px] text-slate-400">
            可能是本地缓存异常。请刷新页面；若仍失败，可清除本站缓存后重试。
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              className="generator-canvas-action-btn generator-canvas-action-primary"
              onClick={() => {
                this.setState({ error: null });
                window.location.reload();
              }}
            >
              刷新页面
            </button>
            <Link href="/" className="generator-canvas-action-btn">
              返回首页
            </Link>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
