import { NextResponse } from "next/server";
import { getEvents, getInsights, trackEvent } from "@/lib/analytics";
import type { AnalyticsEventType } from "@/lib/types";

export async function GET() {
  return NextResponse.json({
    events: getEvents(),
    insights: getInsights(),
  });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const type = body.type as AnalyticsEventType;
    if (!type) {
      return NextResponse.json({ error: "type required" }, { status: 400 });
    }
    const event = trackEvent(type, body.payload);
    return NextResponse.json({ event });
  } catch {
    return NextResponse.json({ error: "Invalid event" }, { status: 400 });
  }
}
