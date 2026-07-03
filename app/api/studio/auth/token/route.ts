import { NextResponse } from "next/server";

import {
  readStudioUserIdFromCookie,
  setStudioUserIdCookie,
} from "@/lib/studio-auth-proxy";
import { fetchUserTokenFromRequest } from "@/lib/studio-auth-server";

export const dynamic = "force-dynamic";

/** Return or generate the user's New API access token (Bearer key for /v1). */
export async function GET(request: Request) {
  const token = await fetchUserTokenFromRequest(request);
  if (!token) {
    return NextResponse.json(
      { success: false, message: "未能获取 API Key，请重新登录后再试" },
      { status: 404 }
    );
  }

  const userId = readStudioUserIdFromCookie(request.headers.get("cookie"));
  const res = NextResponse.json({ success: true, data: token });
  if (userId) setStudioUserIdCookie(userId, res);
  return res;
}
