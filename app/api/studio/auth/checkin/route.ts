import { NextResponse } from "next/server";

import { checkinFromRequest } from "@/lib/studio-checkin-server";

export const dynamic = "force-dynamic";

/** Claim daily check-in quota (20 pt) via New API. Safe to call on every session load. */
export async function POST(request: Request) {
  const { checkin, quota } = await checkinFromRequest(request);
  if (checkin.message === "未登录") {
    return NextResponse.json({ success: false, message: checkin.message }, { status: 401 });
  }
  return NextResponse.json({
    success: true,
    data: {
      claimed: checkin.claimed,
      quotaAwarded: checkin.quotaAwarded,
      message: checkin.message,
      quota,
    },
  });
}
