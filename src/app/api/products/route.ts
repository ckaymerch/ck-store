import { NextResponse } from "next/server";
import {
  createProductRecord,
  getProductBackend,
  listLowStock,
  listProducts,
} from "@/lib/product-service";
import { runLowStockAutomation, runProductAutomations } from "@/lib/automations";
import type { Category, Product } from "@/lib/types";

export async function GET() {
  const products = await listProducts();
  const lowStock = await listLowStock(2);
  return NextResponse.json({
    products,
    lowStock,
    backend: getProductBackend(),
  });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();

    if (!body.title || body.price == null || !body.category) {
      return NextResponse.json(
        { error: "title, price, and category are required" },
        { status: 400 }
      );
    }

    const product = await createProductRecord({
      title: String(body.title),
      description: String(body.description || ""),
      price: Number(body.price),
      compareAtPrice: body.compareAtPrice
        ? Number(body.compareAtPrice)
        : undefined,
      category: body.category as Category,
      images:
        Array.isArray(body.images) && body.images.length > 0
          ? body.images
          : [
              "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=800&q=80",
            ],
      stock: Number(body.stock ?? 1),
      condition: (body.condition || "Good") as Product["condition"],
      tags: Array.isArray(body.tags) ? body.tags : [],
      featured: Boolean(body.featured),
      size: body.size ? String(body.size) : undefined,
      modelWearing: body.modelWearing
        ? String(body.modelWearing)
        : body.category === "Clothing"
          ? "Model wearing: photos show true color & drape — fit varies by body."
          : undefined,
      // Auto New Arrivals for marketing + homepage section
      isNewArrival: body.isNewArrival != null ? Boolean(body.isNewArrival) : true,
      soldCount: body.soldCount != null ? Number(body.soldCount) : 0,
    });

    // ── Automations (captions, classifieds, webhooks, owner notify) ──
    const automation = await runProductAutomations(product, "product_create");
    if (product.stock <= 2 && product.stock > 0) {
      await runLowStockAutomation(product);
    }

    return NextResponse.json(
      {
        product,
        backend: getProductBackend(),
        automation: {
          message: automation.message,
          skipped: automation.skipped,
          kit: automation.kit,
        },
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}
