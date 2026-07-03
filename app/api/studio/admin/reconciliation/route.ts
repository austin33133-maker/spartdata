import { NextResponse } from "next/server";
import { requireAdminFromRequest } from "@/lib/admin-auth-server";
import { buildAdminOverview } from "@/lib/newapi-admin-bridge";
import { SITE } from "@/lib/data";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const admin = await requireAdminFromRequest(request);
  if (!admin) {
    return NextResponse.json({ error: "admin_only" }, { status: 403 });
  }

  const overview = buildAdminOverview(SITE.dashboardBase);
  const lines = [
    "month,revenue_jpy,cost_jpy,gross_profit_jpy",
    ...overview.monthly.map(
      (m) => `${m.month_key},${m.revenue_jpy},${m.cost_jpy},${m.gross_profit_jpy}`
    ),
    "",
    `# period,${overview.period_label}`,
    `# roi_pct,${overview.kpis.roi}`,
    `# gross_margin_pct,${overview.kpis.gross_margin_rate}`,
    `# generated,${overview.as_of}`,
  ];

  return new NextResponse(lines.join("\n"), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="spart-roi-${overview.period_label.replace(/[^\d]/g, "")}.csv"`,
    },
  });
}
