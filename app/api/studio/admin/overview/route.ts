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
  return NextResponse.json({ ok: true, admin: admin.username, ...overview });
}
