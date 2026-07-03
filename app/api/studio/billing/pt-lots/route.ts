import { NextRequest, NextResponse } from "next/server";
import { fetchSelfFromRequest } from "@/lib/studio-auth-server";
import { listActivePtLots, grantPtLot } from "@/lib/pt-lots-server";

export async function GET(request: NextRequest) {
  const user = await fetchSelfFromRequest(request);
  if (!user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const lots = await listActivePtLots(String(user.id));
  return NextResponse.json({ lots, count: lots.length });
}

/** Admin/test grant — production grants via Stripe webhook + grantPtLot. */
export async function POST(request: NextRequest) {
  const user = await fetchSelfFromRequest(request);
  if (!user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  let body: { amount?: number; source?: "purchase" | "grant" | "migration" };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const amount = Number(body.amount);
  if (!Number.isFinite(amount) || amount <= 0) {
    return NextResponse.json({ error: "amount required" }, { status: 400 });
  }

  const lot = await grantPtLot({
    userId: String(user.id),
    amount,
    source: body.source ?? "purchase",
  });

  return NextResponse.json({ lot });
}
