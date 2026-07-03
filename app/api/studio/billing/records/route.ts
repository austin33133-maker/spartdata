import { NextRequest, NextResponse } from "next/server";
import { fetchUserOrders, fetchUserQuotaLogs } from "@/lib/billing-server";
import { fetchSelfFromRequest } from "@/lib/studio-auth-server";

export async function GET(request: NextRequest) {
  const user = await fetchSelfFromRequest(request);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const tab = request.nextUrl.searchParams.get("tab") || "orders";

  if (tab === "quota") {
    const items = fetchUserQuotaLogs(user.id);
    return NextResponse.json({ items });
  }

  const items = fetchUserOrders(user.id);
  return NextResponse.json({ items });
}
