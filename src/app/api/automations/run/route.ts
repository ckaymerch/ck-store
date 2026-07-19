import { NextResponse } from "next/server";
import { getProduct } from "@/lib/product-service";
import { runProductAutomations } from "@/lib/automations";

/**
 * POST { productId } — manually re-generate marketing kit + optional webhook.
 * Useful from admin when Kay edits copy needs or tests Zapier.
 */
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const productId = String(body.productId || "");
    if (!productId) {
      return NextResponse.json(
        { error: "productId is required" },
        { status: 400 }
      );
    }
    const product = await getProduct(productId);
    if (!product) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    const result = await runProductAutomations(product, "manual");
    return NextResponse.json({
      ok: true,
      message: result.message,
      kit: result.kit,
      skipped: result.skipped,
    });
  } catch {
    return NextResponse.json({ error: "Run failed" }, { status: 500 });
  }
}
