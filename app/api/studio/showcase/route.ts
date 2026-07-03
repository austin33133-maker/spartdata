import { NextResponse } from "next/server";
import { getShowcaseEntries, showcaseToWorkItem } from "@/lib/showcase";

/** Runtime showcase catalog — avoids stale client bundle missing new entries. */
export async function GET() {
  const items = getShowcaseEntries().map(showcaseToWorkItem);
  return NextResponse.json(
    { items, count: items.length },
    {
      headers: {
        "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
      },
    }
  );
}
