import { NextResponse } from "next/server";
import { getProduct } from "@/lib/product-service";
import { generateMarketingKit } from "@/lib/marketing-copy";

/**
 * POST { productId } or full product fields — return marketing kit only (no webhooks).
 * Handy for previewing captions before enabling auto-post.
 */
export async function POST(request: Request) {
  try {
    const body = await request.json();

    if (body.productId) {
      const product = await getProduct(String(body.productId));
      if (!product) {
        return NextResponse.json({ error: "Not found" }, { status: 404 });
      }
      return NextResponse.json({ kit: generateMarketingKit(product) });
    }

    // Ad-hoc preview from form fields (before save)
    if (body.title && body.price != null) {
      const now = new Date().toISOString();
      const kit = generateMarketingKit({
        id: "preview",
        title: String(body.title),
        description: String(body.description || ""),
        price: Number(body.price),
        compareAtPrice: body.compareAtPrice
          ? Number(body.compareAtPrice)
          : undefined,
        category: body.category || "Clothing",
        images: body.images || [],
        stock: Number(body.stock ?? 1),
        condition: body.condition || "Excellent",
        tags: Array.isArray(body.tags) ? body.tags : [],
        size: body.size,
        createdAt: now,
        updatedAt: now,
      });
      return NextResponse.json({ kit });
    }

    return NextResponse.json(
      { error: "productId or title+price required" },
      { status: 400 }
    );
  } catch {
    return NextResponse.json({ error: "Generate failed" }, { status: 500 });
  }
}
