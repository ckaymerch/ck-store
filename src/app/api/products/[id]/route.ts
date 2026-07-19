import { NextResponse } from "next/server";
import {
  deleteProductRecord,
  getProduct,
  getProductBackend,
  updateProductRecord,
} from "@/lib/product-service";
import { runLowStockAutomation, runProductAutomations } from "@/lib/automations";
import type { Category, Product } from "@/lib/types";

interface RouteParams {
  params: { id: string };
}

export async function GET(_request: Request, { params }: RouteParams) {
  const product = await getProduct(params.id);
  if (!product) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  return NextResponse.json({ product, backend: getProductBackend() });
}

export async function PUT(request: Request, { params }: RouteParams) {
  try {
    const body = await request.json();
    const updated = await updateProductRecord(params.id, {
      title: body.title != null ? String(body.title) : undefined,
      description:
        body.description != null ? String(body.description) : undefined,
      price: body.price != null ? Number(body.price) : undefined,
      compareAtPrice:
        body.compareAtPrice != null ? Number(body.compareAtPrice) : undefined,
      category: body.category as Category | undefined,
      images: Array.isArray(body.images) ? body.images : undefined,
      stock: body.stock != null ? Number(body.stock) : undefined,
      condition: body.condition as Product["condition"] | undefined,
      tags: Array.isArray(body.tags) ? body.tags : undefined,
      featured: body.featured != null ? Boolean(body.featured) : undefined,
      size: body.size != null ? String(body.size) : undefined,
      modelWearing:
        body.modelWearing != null ? String(body.modelWearing) : undefined,
      isNewArrival:
        body.isNewArrival != null ? Boolean(body.isNewArrival) : undefined,
      soldCount: body.soldCount != null ? Number(body.soldCount) : undefined,
    });

    if (!updated) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    // Re-run marketing kit on update (toggleable master switch)
    const runMarketing = body.runAutomations !== false;
    let automation = null;
    if (runMarketing) {
      automation = await runProductAutomations(updated, "product_update");
    }
    if (updated.stock <= 2 && updated.stock > 0) {
      await runLowStockAutomation(updated);
    }

    return NextResponse.json({
      product: updated,
      backend: getProductBackend(),
      automation: automation
        ? {
            message: automation.message,
            skipped: automation.skipped,
            kit: automation.kit,
          }
        : null,
    });
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}

export async function DELETE(_request: Request, { params }: RouteParams) {
  const ok = await deleteProductRecord(params.id);
  if (!ok) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  return NextResponse.json({ success: true, backend: getProductBackend() });
}
