/**
 * Abandoned cart recovery — client nudge + server sequence stubs.
 * Wire Resend / Twilio later using the same payload shape.
 */

export interface AbandonedCartPayload {
  email?: string;
  phone?: string;
  itemCount: number;
  subtotal: number;
  productIds: string[];
  stage: 1 | 2 | 3;
}

/**
 * Stage copy for email/SMS stubs (Kay can paste into Klaviyo/Mailchimp later).
 */
export function abandonedCartCopy(stage: 1 | 2 | 3, subtotal: number) {
  const money = new Intl.NumberFormat("en-CA", {
    style: "currency",
    currency: "CAD",
  }).format(subtotal);

  if (stage === 1) {
    return {
      subject: "You left treasures in your C & K cart ✨",
      body: `Still thinking it over? Your handpicked finds (${money}) are waiting — thrift this good doesn’t last.\n\nComplete checkout before someone else claims them.\n\n— C & K, Kamloops BC`,
      sms: `C&K: Your cart (${money}) is saved. Checkout before it’s gone 💫`,
    };
  }
  if (stage === 2) {
    return {
      subject: "Still available — your C & K cart",
      body: `Friendly nudge: items in your cart (${money}) are still there. Many pieces are one-of-one.\n\nShop now and secure your drop.\n\n— C & K`,
      sms: `C&K reminder: cart still open (${money}). One-of-one merch moves fast.`,
    };
  }
  return {
    subject: "Last call on your C & K picks",
    body: `Final reminder: complete your order (${money}) soon — we can’t hold pre-loved pieces forever.\n\nNeed sizing help? Reply to this email.\n\n— Kay @ C & K`,
    sms: `Last call from C&K 🔥 Cart ${money} — finish checkout when ready.`,
  };
}

/** Server-side log for sequence (no real email until Resend connected) */
export function logAbandonedCartSequence(payload: AbandonedCartPayload) {
  const copy = abandonedCartCopy(payload.stage, payload.subtotal);
  console.info("[C&K Abandoned Cart]", {
    stage: payload.stage,
    email: payload.email || "(anonymous guest)",
    phone: payload.phone || "(no SMS)",
    itemCount: payload.itemCount,
    subtotal: payload.subtotal,
    productIds: payload.productIds,
    subject: copy.subject,
  });
  return copy;
}
