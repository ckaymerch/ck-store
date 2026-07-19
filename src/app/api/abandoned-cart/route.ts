import { NextResponse } from "next/server";
import {
  abandonedCartCopy,
  logAbandonedCartSequence,
} from "@/lib/abandoned-cart";
import { trackEvent } from "@/lib/analytics";

/**
 * POST — log abandoned-cart recovery step (email/SMS stub).
 * Client calls this after idle cart; wire Resend/Twilio in production.
 *
 * Body: { email?, phone?, itemCount, subtotal, productIds, stage?: 1|2|3 }
 */
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const stage = ([1, 2, 3].includes(Number(body.stage))
      ? Number(body.stage)
      : 1) as 1 | 2 | 3;

    const payload = {
      email: body.email ? String(body.email) : undefined,
      phone: body.phone ? String(body.phone) : undefined,
      itemCount: Number(body.itemCount || 0),
      subtotal: Number(body.subtotal || 0),
      productIds: Array.isArray(body.productIds)
        ? body.productIds.map(String)
        : [],
      stage,
    };

    const copy = logAbandonedCartSequence(payload);
    trackEvent("abandoned_cart_nudge", {
      stage,
      itemCount: payload.itemCount,
      subtotal: payload.subtotal,
    });

    return NextResponse.json({
      ok: true,
      stage,
      preview: copy,
      message:
        "Abandoned cart step logged. Connect Resend/Twilio or a webhook to send for real.",
    });
  } catch {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }
}

export async function GET() {
  // Document sequence for admin / Zapier builders
  return NextResponse.json({
    sequence: [
      { stage: 1, when: "2h after abandon", ...abandonedCartCopy(1, 49) },
      { stage: 2, when: "24h after abandon", ...abandonedCartCopy(2, 49) },
      { stage: 3, when: "48h after abandon", ...abandonedCartCopy(3, 49) },
    ],
  });
}
