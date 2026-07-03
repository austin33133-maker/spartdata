import { NextResponse } from "next/server";

import { fetchEmailVerificationEnabled } from "@/lib/register-config-server";

export const dynamic = "force-dynamic";

export async function GET() {
  const emailVerification = await fetchEmailVerificationEnabled();
  return NextResponse.json({
    success: true,
    data: { emailVerification },
  });
}
