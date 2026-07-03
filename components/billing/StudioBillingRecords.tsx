"use client";



import { useEffect, useState } from "react";

import Link from "next/link";

import { ChevronDown, ChevronRight, Loader2 } from "lucide-react";

import { SpartMark } from "@/components/brand/SpartMark";

import type { ConsumptionCategory } from "@/lib/consumption-records";

import { CONSUMPTION_CATEGORY_LABEL } from "@/lib/consumption-records";

import { cn } from "@/lib/utils";



interface OrderRow {

  id: string;

  title: string;

  amountJpy: number;

  paidAt: string;

  effectiveAt: string;

  expiresAt: string;

  invoiceStatus: string;

}



interface QuotaRow {

  id: string;

  event: string;

  category: ConsumptionCategory;

  modelName: string;

  occurredAt: string;

  delta: number;

  expiresAt: string;

  promptTokens: number;

  completionTokens: number;

}



export function StudioBillingRecords({

  initialTab = "orders",

  variant = "page",

}: {

  initialTab?: "orders" | "quota";

  variant?: "page" | "modal";

}) {

  const [tab, setTab] = useState<"orders" | "quota">(initialTab);

  const [orders, setOrders] = useState<OrderRow[]>([]);

  const [quota, setQuota] = useState<QuotaRow[]>([]);

  const [loading, setLoading] = useState(true);

  const [authed, setAuthed] = useState(true);

  const [expandedId, setExpandedId] = useState<string | null>(null);



  useEffect(() => {

    setLoading(true);

    void fetch(`/api/studio/billing/records?tab=${tab === "quota" ? "quota" : "orders"}`, {

      credentials: "include",

    })

      .then(async (res) => {

        if (res.status === 401) {

          setAuthed(false);

          return null;

        }

        return res.json();

      })

      .then((data) => {

        if (!data) return;

        if (tab === "quota") setQuota(data.items || []);

        else setOrders(data.items || []);

      })

      .finally(() => setLoading(false));

  }, [tab]);



  const rows = tab === "quota" ? quota : orders;



  return (

    <div className={cn("studio-billing-records", variant === "modal" && "studio-billing-records-modal")}>

      <div className="studio-billing-tabs">

        <button

          type="button"

          className={cn("studio-billing-tab", tab === "orders" && "studio-billing-tab-active")}

          onClick={() => setTab("orders")}

        >

          订单记录

        </button>

        <button

          type="button"

          className={cn("studio-billing-tab", tab === "quota" && "studio-billing-tab-active")}

          onClick={() => setTab("quota")}

        >

          Spart pt 记录

        </button>

      </div>



      <div className="studio-billing-table-wrap">

        {!authed ? (

          <BillingEmpty

            title="登录后查看消费记录"

            actionLabel="去登录"

            actionHref="/login?next=/me/billing"

          />

        ) : loading ? (

          <div className="flex min-h-[280px] items-center justify-center">

            <Loader2 className="h-6 w-6 animate-spin text-slate-300" />

          </div>

        ) : rows.length === 0 ? (

          <BillingEmpty title="暂时还没有记录" />

        ) : tab === "orders" ? (

          <table className="studio-billing-table">

            <thead>

              <tr>

                <th>订阅内容</th>

                <th>金额</th>

                <th>付款时间</th>

                <th>生效/失效</th>

                <th>订单 ID</th>

                <th>开票状态</th>

                <th>操作</th>

              </tr>

            </thead>

            <tbody>

              {(orders as OrderRow[]).map((row) => (

                <tr key={row.id || row.paidAt}>

                  <td>{row.title}</td>

                  <td className="tabular-nums">¥{row.amountJpy}</td>

                  <td>{row.paidAt}</td>

                  <td>

                    {row.effectiveAt} / {row.expiresAt}

                  </td>

                  <td className="max-w-[120px] truncate font-mono text-[11px]">{row.id || "—"}</td>

                  <td>{row.invoiceStatus}</td>

                  <td>

                    <Link href="/me/topup" className="text-hermes hover:underline">

                      续费

                    </Link>

                  </td>

                </tr>

              ))}

            </tbody>

          </table>

        ) : (

          <table className="studio-billing-table">

            <thead>

              <tr>

                <th>消费事件</th>

                <th>发生时间</th>

                <th>pt 变化</th>

                <th>过期时间</th>

                <th />

              </tr>

            </thead>

            <tbody>

              {(quota as QuotaRow[]).map((row) => {

                const expanded = expandedId === row.id;

                const hasDetail = Boolean(
                  row.modelName || row.promptTokens > 0 || row.completionTokens > 0
                );

                return (

                  <QuotaRowGroup

                    key={row.id}

                    row={row}

                    expanded={expanded}

                    hasDetail={hasDetail}

                    onToggle={() => setExpandedId(expanded ? null : row.id)}

                  />

                );

              })}

            </tbody>

          </table>

        )}

      </div>

    </div>

  );

}



function QuotaRowGroup({

  row,

  expanded,

  hasDetail,

  onToggle,

}: {

  row: QuotaRow;

  expanded: boolean;

  hasDetail: boolean;

  onToggle: () => void;

}) {

  return (

    <>

      <tr>

        <td>

          <div className="flex flex-wrap items-center gap-2">

            <span

              className={cn(

                "studio-billing-category",

                `studio-billing-category-${row.category}`

              )}

            >

              {CONSUMPTION_CATEGORY_LABEL[row.category]}

            </span>

            <span>{row.event}</span>

          </div>

        </td>

        <td className="whitespace-nowrap">{row.occurredAt}</td>

        <td

          className={cn(

            "tabular-nums font-medium",

            row.delta >= 0 ? "text-emerald-600" : "text-ink"

          )}

        >

          {row.delta >= 0 ? `+${row.delta}` : row.delta} pt

        </td>

        <td>{row.expiresAt}</td>

        <td className="text-right">

          {hasDetail ? (

            <button type="button" className="studio-billing-expand" onClick={onToggle}>

              {expanded ? (

                <>

                  收起明细

                  <ChevronDown className="h-3.5 w-3.5" />

                </>

              ) : (

                <>

                  展开明细

                  <ChevronRight className="h-3.5 w-3.5" />

                </>

              )}

            </button>

          ) : (

            "—"

          )}

        </td>

      </tr>

      {expanded && hasDetail && (

        <tr className="studio-billing-detail-row">

          <td colSpan={5}>

            <div className="studio-billing-detail-grid">

              {row.modelName && (

                <div>

                  <span className="studio-billing-detail-label">模型</span>

                  <span>{row.modelName}</span>

                </div>

              )}

              {(row.promptTokens > 0 || row.completionTokens > 0) && (

                <div>

                  <span className="studio-billing-detail-label">Token</span>

                  <span>

                    输入 {row.promptTokens} · 输出 {row.completionTokens}

                  </span>

                </div>

              )}

              <div>

                <span className="studio-billing-detail-label">扣费</span>

                <span>{Math.abs(row.delta)} pt</span>

              </div>

            </div>

          </td>

        </tr>

      )}

    </>

  );

}



function BillingEmpty({

  title,

  actionLabel,

  actionHref,

}: {

  title: string;

  actionLabel?: string;

  actionHref?: string;

}) {

  return (

    <div className="studio-billing-empty">

      <div className="studio-billing-empty-art">

        <SpartMark size="md" className="rounded-[12px] shadow-sm" />

      </div>

      <p className="mt-4 text-[14px] text-slate-500">{title}</p>

      {actionLabel && actionHref && (

        <Link href={actionHref} className="studio-billing-cta mt-4">

          {actionLabel}

        </Link>

      )}

    </div>

  );

}


