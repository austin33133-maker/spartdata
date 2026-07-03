"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Loader2, RefreshCw, TrendingUp } from "lucide-react";
import type { AdminOverview } from "@/lib/newapi-admin-bridge";
import { dashboardDeepLink } from "@/lib/dashboard-routes";

function formatMoney(n: number): string {
  if (n >= 1000) return `$${(n / 150).toFixed(0).replace(/\B(?=(\d{3})+(?!\d))/g, ",")}`;
  return `¥${Math.round(n).toLocaleString("ja-JP")}`;
}

function formatPtAsCost(n: number): string {
  return `$${Math.max(0, Math.round(n / 100))}`;
}

interface AdminRoiDashboardProps {
  className?: string;
}

export function AdminRoiDashboard({ className }: AdminRoiDashboardProps) {
  const [data, setData] = useState<AdminOverview | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/studio/admin/overview", { credentials: "include", cache: "no-store" });
      const body = await res.json();
      if (!res.ok) {
        setError(body.error === "admin_only" ? "需要管理员账号" : "无法加载 ROI 数据");
        setData(null);
        return;
      }
      setData(body as AdminOverview);
    } catch {
      setError("网络异常，请稍后重试");
      setData(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  if (loading && !data) {
    return (
      <div className={`flex min-h-[320px] items-center justify-center ${className ?? ""}`}>
        <Loader2 className="h-6 w-6 animate-spin text-hermes" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className={`rounded-[16px] border border-[var(--border)] bg-white p-8 text-center ${className ?? ""}`}>
        <p className="text-[14px] text-slate-600">{error ?? "暂无数据"}</p>
        <button type="button" className="btn-primary mt-4 px-5 py-2 text-[13px]" onClick={() => void load()}>
          重试
        </button>
      </div>
    );
  }

  const { kpis, monthly, provider_costs, period_label, revenue_mom_pct, db_ok } = data;
  const maxBar = Math.max(1, ...monthly.map((m) => Math.max(m.revenue_jpy, m.cost_jpy)));

  return (
    <div className={`space-y-6 ${className ?? ""}`}>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-hermes">投资回报摘要</p>
          <h1 className="mt-1 text-xl font-bold text-ink md:text-2xl">管理员视图 · {period_label}</h1>
          <p className="mt-1 text-[12px] text-slate-500">
            汇总自 New API 充值表与 logs（估算）· 完整后台请用「New API 控制台」标签 ·{" "}
            {db_ok ? "MySQL 已连接" : "数据库未就绪"}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            className="studio-billing-ghost inline-flex items-center gap-1.5 text-[13px]"
            onClick={() => void load()}
          >
            <RefreshCw className="h-3.5 w-3.5" />
            刷新
          </button>
          <a
            href="/api/studio/admin/reconciliation"
            className="studio-billing-ghost inline-flex items-center text-[13px]"
            download
          >
            生成对账脚本
          </a>
          <Link href={dashboardDeepLink("/console/setting")} className="btn-primary px-4 py-2 text-[13px]">
            倍率设置教程
          </Link>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          label="收入（用户充值）"
          value={formatMoney(kpis.revenue_jpy)}
          sub={
            revenue_mom_pct != null ? (
              <span className="text-emerald-600">↑ {revenue_mom_pct}% 较上月</span>
            ) : (
              "本月暂无对比"
            )
          }
        />
        <KpiCard
          label="成本（上游账单）"
          value={formatPtAsCost(kpis.provider_cost_jpy)}
          sub={
            provider_costs.length > 0
              ? provider_costs
                  .slice(0, 2)
                  .map((p) => `${p.name} ${formatPtAsCost(p.cost_jpy)}`)
                  .join(" · ")
              : "按渠道 logs 估算"
          }
        />
        <KpiCard
          label="毛利"
          value={formatMoney(kpis.gross_profit_jpy)}
          sub={`毛利率 ${kpis.gross_margin_rate}%`}
        />
        <KpiCard
          label="ROI"
          value={`${kpis.roi}%`}
          sub="(收入 − 成本) / 成本"
          accent
        />
      </div>

      <div className="rounded-[16px] border border-[var(--border)] bg-white p-6 shadow-premium">
        <div className="mb-6 flex items-center gap-2">
          <TrendingUp className="h-4 w-4 text-hermes" />
          <h2 className="text-[15px] font-semibold text-ink">近 6 个月 · 收入 vs 成本</h2>
        </div>
        <div className="flex items-end justify-between gap-2 sm:gap-4" style={{ minHeight: 180 }}>
          {monthly.map((m) => (
            <div key={m.month_key} className="flex flex-1 flex-col items-center gap-2">
              <div className="flex h-[140px] w-full max-w-[56px] items-end justify-center gap-1">
                <div
                  className="w-[42%] rounded-t-md bg-emerald-500/90"
                  style={{ height: `${Math.max(4, (m.revenue_jpy / maxBar) * 100)}%` }}
                  title={`收入 ${m.revenue_jpy}`}
                />
                <div
                  className="w-[42%] rounded-t-md bg-slate-300"
                  style={{
                    height: `${Math.max(4, (m.cost_jpy / maxBar) * 100)}%`,
                    backgroundImage:
                      "repeating-linear-gradient(-45deg, transparent, transparent 3px, rgba(255,255,255,.5) 3px, rgba(255,255,255,.5) 6px)",
                  }}
                  title={`成本 ${m.cost_jpy}`}
                />
              </div>
              <span className="text-[11px] font-medium text-slate-500">{m.label}</span>
            </div>
          ))}
        </div>
        <div className="mt-4 flex flex-wrap gap-4 text-[11px] text-slate-500">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-emerald-500" />
            收入
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-slate-300" />
            成本
          </span>
          <span>API 调用 {kpis.api_calls.toLocaleString()} 次（本月）</span>
        </div>
      </div>

      <p className="text-[11px] leading-relaxed text-slate-400">
        说明：New API 原生后台仅展示 quota 与 logs；本看板将充值金额与消费 quota 按倍率换算后对账。
        上游 OpenAI / Claude 分项来自今日渠道 logs，月度成本为估算值。
      </p>
    </div>
  );
}

function KpiCard({
  label,
  value,
  sub,
  accent,
}: {
  label: string;
  value: string;
  sub: React.ReactNode;
  accent?: boolean;
}) {
  return (
    <div
      className={
        accent
          ? "rounded-[14px] border border-hermes/20 bg-gradient-to-br from-[#fff8f3] to-white p-5"
          : "rounded-[14px] border border-[var(--border)] bg-white p-5 shadow-premium"
      }
    >
      <p className="text-[11px] font-medium text-slate-500">{label}</p>
      <p className="mt-2 text-[26px] font-bold tabular-nums tracking-tight text-ink">{value}</p>
      <p className="mt-1 text-[11px] text-slate-400">{sub}</p>
    </div>
  );
}
