import { NextResponse } from "next/server";
import { isSquareConfigured } from "@/lib/square";
import { isStripeConfigured, isStripeBrowserConfigured } from "@/lib/stripe";
import { isSupabaseConfigured } from "@/lib/supabase";
import { getProductBackend } from "@/lib/product-service";

/** Public-safe feature flags for the storefront (no secrets). */
export async function GET() {
  return NextResponse.json({
    payments: {
      square: isSquareConfigured(),
      squareBrowser: Boolean(
        process.env.NEXT_PUBLIC_SQUARE_APPLICATION_ID &&
          process.env.NEXT_PUBLIC_SQUARE_LOCATION_ID
      ),
      stripe: isStripeConfigured(),
      stripeBrowser: isStripeBrowserConfigured(),
      appleGooglePayHint:
        "Enable Apple Pay / Google Pay in Square Dashboard or Stripe Dashboard; Web Payments SDK / Payment Request Button pick them up when eligible.",
    },
    data: {
      backend: getProductBackend(),
      supabase: isSupabaseConfigured(),
    },
    siteUrl: process.env.NEXT_PUBLIC_SITE_URL || null,
  });
}
