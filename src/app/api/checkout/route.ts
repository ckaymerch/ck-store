import { NextResponse } from "next/server";
import { decrementProductStock } from "@/lib/product-service";
import { createPayment, isSquareConfigured } from "@/lib/square";
import {
  createStripePaymentIntent,
  isStripeConfigured,
  retrieveStripePaymentIntent,
} from "@/lib/stripe";
import { trackEvent } from "@/lib/analytics";

/**
 * Checkout endpoint.
 * Providers:
 *  - square (default): Web Payments nonce → Payments API
 *  - stripe: PaymentIntent confirm path (client confirms, server verifies)
 *  - demo: no keys → simulated success (guest checkout friendly)
 */
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      sourceId,
      amountCents,
      email,
      name,
      items,
      provider = "square",
      stripePaymentIntentId,
      guest = true,
    } = body;

    if (!amountCents || amountCents <= 0) {
      return NextResponse.json({ error: "Invalid amount" }, { status: 400 });
    }

    if (!Array.isArray(items) || items.length === 0) {
      return NextResponse.json({ error: "Cart is empty" }, { status: 400 });
    }

    // Guest checkout only needs email; name optional but recommended
    if (!email || typeof email !== "string") {
      return NextResponse.json(
        { error: "Email is required for guest checkout & receipts" },
        { status: 400 }
      );
    }

    let paymentId: string | undefined;
    let mode: "square" | "stripe" | "demo" = "demo";
    let stripeClientSecret: string | undefined;

    // ── Stripe path ──────────────────────────────────────────
    if (provider === "stripe" && isStripeConfigured()) {
      if (stripePaymentIntentId) {
        const pi = await retrieveStripePaymentIntent(
          String(stripePaymentIntentId)
        );
        if (!pi || !["succeeded", "processing"].includes(pi.status)) {
          return NextResponse.json(
            { error: "Stripe payment not completed yet" },
            { status: 402 }
          );
        }
        paymentId = String(stripePaymentIntentId);
        mode = "stripe";
      } else {
        // Start PI — client completes with Apple Pay / Google Pay / card
        const pi = await createStripePaymentIntent({
          amountCents: Number(amountCents),
          email,
          metadata: {
            guest: guest ? "1" : "0",
            name: String(name || ""),
          },
        });
        if (!pi) {
          return NextResponse.json(
            { error: "Could not start Stripe payment" },
            { status: 500 }
          );
        }
        return NextResponse.json({
          success: false,
          requiresAction: true,
          mode: "stripe",
          clientSecret: pi.clientSecret,
          paymentIntentId: pi.id,
          message:
            "Complete payment with Stripe.js (supports Apple Pay / Google Pay when enabled).",
        });
      }
    }
    // ── Square path ──────────────────────────────────────────
    else if (provider === "square" || provider === "demo" || !provider) {
      if (!sourceId || typeof sourceId !== "string") {
        return NextResponse.json(
          { error: "Payment source is required" },
          { status: 400 }
        );
      }

      const isDemoNonce = sourceId === "cnon:card-nonce-ok";

      if (isSquareConfigured() && !isDemoNonce) {
        try {
          const { payment } = await createPayment({
            sourceId,
            amountCents: Number(amountCents),
            buyerEmail: email,
            note: `C & K order for ${name || email || "guest"}`,
          });
          paymentId = payment?.id;
          mode = "square";
        } catch (err) {
          console.error("[C&K] Square payment failed", err);
          // Optional Stripe fallback if configured
          if (isStripeConfigured()) {
            return NextResponse.json(
              {
                error:
                  "Square failed. Retry with provider: 'stripe' for fallback.",
                stripeAvailable: true,
              },
              { status: 402 }
            );
          }
          return NextResponse.json(
            {
              error:
                err instanceof Error
                  ? err.message
                  : "Payment failed. Check card details and try again.",
            },
            { status: 402 }
          );
        }
      } else if (isSquareConfigured() && isDemoNonce) {
        try {
          const { payment } = await createPayment({
            sourceId,
            amountCents: Number(amountCents),
            buyerEmail: email,
            note: `C & K sandbox order for ${name || email || "guest"}`,
          });
          paymentId = payment?.id;
          mode = "square";
        } catch (err) {
          console.warn(
            "[C&K] Square sandbox nonce failed, falling back to demo",
            err
          );
          paymentId = `demo_${Date.now()}`;
        }
      } else {
        paymentId = `demo_${Date.now()}`;
        console.info(
          `[C&K Demo Checkout] $${(amountCents / 100).toFixed(2)} for ${email} (guest=${guest})`
        );
        console.info(
          `[C&K Email Receipt Stub] To: ${email} | Order: ${paymentId} | Amount: $${(amountCents / 100).toFixed(2)}`
        );
      }
    } else {
      return NextResponse.json(
        { error: `Unknown payment provider: ${provider}` },
        { status: 400 }
      );
    }

    for (const item of items) {
      await decrementProductStock(
        item.id,
        item.quantity || 1,
        !!item.isPackage
      );
    }

    trackEvent("purchase", {
      orderId: paymentId,
      subtotal: amountCents / 100,
      mode,
      guest,
      itemCount: items.length,
    });

    return NextResponse.json({
      success: true,
      mode,
      paymentId,
      orderId: paymentId,
      stripeClientSecret,
      message:
        mode === "demo"
          ? "Demo checkout complete. Connect Square or Stripe for live payments."
          : mode === "stripe"
            ? "Stripe payment recorded. Enable wallets in Stripe Dashboard for Apple/Google Pay."
            : "Payment successful. Square will email a receipt when configured.",
    });
  } catch (err) {
    console.error("[C&K Checkout Error]", err);
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Checkout failed. Try again.",
      },
      { status: 500 }
    );
  }
}
