/**
 * Stripe fallback (optional).
 * Square remains primary. When STRIPE_SECRET_KEY is set and checkout
 * requests provider: "stripe", we create a PaymentIntent.
 *
 * Apple Pay / Google Pay: enable in Stripe Dashboard → Payment methods,
 * then use Stripe Payment Element / Payment Request Button on the client.
 * This file is server-only; browser uses Stripe.js when public key is set.
 */

export function isStripeConfigured(): boolean {
  return Boolean(process.env.STRIPE_SECRET_KEY);
}

export function isStripeBrowserConfigured(): boolean {
  return Boolean(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY);
}

export async function createStripePaymentIntent(opts: {
  amountCents: number;
  email?: string;
  metadata?: Record<string, string>;
}): Promise<{ clientSecret: string; id: string } | null> {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) return null;

  // Use Stripe REST API to avoid adding heavy SDK unless Kay needs it.
  // Install `stripe` package later for full features if preferred.
  const params = new URLSearchParams();
  params.set("amount", String(opts.amountCents));
  params.set("currency", "cad");
  params.set("automatic_payment_methods[enabled]", "true");
  if (opts.email) params.set("receipt_email", opts.email);
  if (opts.metadata) {
    for (const [k, v] of Object.entries(opts.metadata)) {
      params.set(`metadata[${k}]`, v);
    }
  }

  const res = await fetch("https://api.stripe.com/v1/payment_intents", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: params.toString(),
  });

  if (!res.ok) {
    const err = await res.text();
    console.error("[C&K Stripe] PaymentIntent failed", err);
    throw new Error("Stripe payment could not be started");
  }

  const data = (await res.json()) as {
    id: string;
    client_secret: string;
  };
  return { id: data.id, clientSecret: data.client_secret };
}

/**
 * Confirm path for demo/server-side when only a PI id is known.
 * Real card confirmation happens client-side with Stripe.js.
 */
export async function retrieveStripePaymentIntent(
  id: string
): Promise<{ status: string } | null> {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) return null;
  const res = await fetch(`https://api.stripe.com/v1/payment_intents/${id}`, {
    headers: { Authorization: `Bearer ${key}` },
  });
  if (!res.ok) return null;
  const data = (await res.json()) as { status: string };
  return { status: data.status };
}
