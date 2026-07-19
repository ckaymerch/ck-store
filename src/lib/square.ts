/**
 * Square Payments integration helpers.
 *
 * Setup for Kay:
 * 1. Create a Square Developer account at https://developer.squareup.com
 * 2. Create an application → copy Access Token + Application ID + Location ID
 * 3. Put them in .env.local (see .env.example)
 * 4. Use Sandbox for testing, Production when ready to sell
 */

import { SquareClient, SquareEnvironment, type Square } from "square";

export function getSquareClient() {
  const token = process.env.SQUARE_ACCESS_TOKEN;
  if (!token) {
    return null;
  }

  const environment =
    process.env.SQUARE_ENVIRONMENT === "production"
      ? SquareEnvironment.Production
      : SquareEnvironment.Sandbox;

  return new SquareClient({
    token,
    environment,
  });
}

export function isSquareConfigured(): boolean {
  return Boolean(
    process.env.SQUARE_ACCESS_TOKEN &&
      process.env.SQUARE_LOCATION_ID &&
      process.env.NEXT_PUBLIC_SQUARE_APPLICATION_ID
  );
}

export async function createPayment(opts: {
  sourceId: string;
  amountCents: number;
  currency?: string;
  note?: string;
  buyerEmail?: string;
}) {
  const client = getSquareClient();
  if (!client) {
    throw new Error(
      "Square is not configured. Add SQUARE_ACCESS_TOKEN to .env.local"
    );
  }

  const locationId = process.env.SQUARE_LOCATION_ID;
  if (!locationId) {
    throw new Error("SQUARE_LOCATION_ID is missing");
  }

  const response = await client.payments.create({
    sourceId: opts.sourceId,
    idempotencyKey: crypto.randomUUID(),
    amountMoney: {
      amount: BigInt(opts.amountCents),
      currency: (opts.currency || "USD") as Square.Currency,
    },
    locationId,
    note: opts.note,
    buyerEmailAddress: opts.buyerEmail,
    autocomplete: true,
  });

  return { payment: response.payment };
}
