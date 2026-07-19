import { NextResponse } from "next/server";
import {
  getAutomationSettings,
  listAutomationLogs,
  listMarketingPlatforms,
  PLATFORM_LABELS,
  updateAutomationSettings,
} from "@/lib/automation-settings";
import type { MarketingPlatform } from "@/lib/types";

/**
 * GET — settings + activity log for Admin → Marketing & Automations
 * PUT — update toggles / webhook URLs (no code required for Kay)
 */
export async function GET() {
  return NextResponse.json({
    settings: getAutomationSettings(),
    logs: listAutomationLogs(50),
    platforms: listMarketingPlatforms().map((id) => ({
      id,
      label: PLATFORM_LABELS[id],
    })),
  });
}

export async function PUT(request: Request) {
  try {
    const body = await request.json();
    const platforms = body.platforms as
      | Partial<Record<MarketingPlatform, boolean>>
      | undefined;

    const settings = updateAutomationSettings({
      enabled: body.enabled != null ? Boolean(body.enabled) : undefined,
      autoPost: body.autoPost != null ? Boolean(body.autoPost) : undefined,
      webhookUrl:
        body.webhookUrl != null ? String(body.webhookUrl) : undefined,
      webhookUrlSecondary:
        body.webhookUrlSecondary != null
          ? String(body.webhookUrlSecondary)
          : undefined,
      ownerEmail:
        body.ownerEmail != null ? String(body.ownerEmail) : undefined,
      lowStockThreshold:
        body.lowStockThreshold != null
          ? Number(body.lowStockThreshold)
          : undefined,
      abandonedCartHours:
        body.abandonedCartHours != null
          ? Number(body.abandonedCartHours)
          : undefined,
      platforms,
    });

    return NextResponse.json({ settings, ok: true });
  } catch {
    return NextResponse.json({ error: "Invalid settings" }, { status: 400 });
  }
}
