import { NextResponse } from "next/server";
import { requireAdminFromRequest } from "@/lib/admin-auth-server";
import { loginCockpitTool } from "@/lib/cockpit-auth-server";

export const dynamic = "force-dynamic";

/** Issue NewAPI-Tool JWT after SpartData admin session is verified. */
export async function POST(request: Request) {
  const admin = await requireAdminFromRequest(request);
  if (!admin) {
    return NextResponse.json({ error: "admin_only" }, { status: 403 });
  }

  const session = await loginCockpitTool();
  if (!session) {
    return NextResponse.json({ error: "cockpit_unavailable" }, { status: 503 });
  }

  return NextResponse.json({
    ok: true,
    token: session.token,
    expiresAtMs: session.expiresAtMs,
    tokenKey: session.tokenKey,
    expiryKey: session.expiryKey,
  });
}
