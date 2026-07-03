import { NextResponse } from "next/server";

import { requireAdminFromRequest } from "@/lib/admin-auth-server";

export const dynamic = "force-dynamic";

/** Nginx auth_request — 200 only for allowlisted admin (New API console). */
export async function GET(request: Request) {
  const admin = await requireAdminFromRequest(request);
  if (!admin) {
    return new NextResponse(null, { status: 401 });
  }
  return new NextResponse(null, { status: 200 });
}
