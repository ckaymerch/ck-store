"use client";

import { useState } from "react";
import { Minus, Plus, ShoppingBag, Zap } from "lucide-react";
import type { Product } from "@/lib/types";
import { useCart } from "@/lib/cart-context";
import { useRouter } from "next/navigation";

export default function ProductDetailActions({ product }: { product: Product }) {
  const [qty, setQty] = useState(1);
  const { addItem } = useCart();
  const router = useRouter();
  const outOfStock = product.stock <= 0;

  function handleAdd() {
    addItem(product.id, qty);
  }

  function handleBuyNow() {
    addItem(product.id, qty);
    router.push("/checkout");
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <span className="text-sm font-semibold">Quantity</span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-ck-gray-200"
            onClick={() => setQty((q) => Math.max(1, q - 1))}
            disabled={outOfStock}
            aria-label="Decrease quantity"
          >
            <Minus className="h-4 w-4" />
          </button>
          <span className="w-8 text-center font-bold">{qty}</span>
          <button
            type="button"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-ck-gray-200"
            onClick={() =>
              setQty((q) => Math.min(product.stock || 1, q + 1))
            }
            disabled={outOfStock}
            aria-label="Increase quantity"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <button
          type="button"
          disabled={outOfStock}
          onClick={handleAdd}
          className="btn-primary flex-1"
        >
          <ShoppingBag className="h-4 w-4" />
          {outOfStock ? "Sold Out" : "Add to Cart"}
        </button>
        <button
          type="button"
          disabled={outOfStock}
          onClick={handleBuyNow}
          className="btn-purple flex-1"
        >
          <Zap className="h-4 w-4" />
          Buy Now
        </button>
      </div>
    </div>
  );
}
