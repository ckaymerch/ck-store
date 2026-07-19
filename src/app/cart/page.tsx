"use client";

import Image from "next/image";
import Link from "next/link";
import { Minus, Plus, Trash2 } from "lucide-react";
import { useCart } from "@/lib/cart-context";
import { formatPrice } from "@/lib/utils";

export default function CartPage() {
  const {
    items,
    getLineDetails,
    updateQuantity,
    removeItem,
    subtotal,
    clearCart,
  } = useCart();
  const lines = getLineDetails();

  if (items.length === 0) {
    return (
      <div className="container-ck py-20 text-center">
        <h1 className="text-3xl font-black">Your cart is empty</h1>
        <p className="mt-2 text-ck-gray-600">
          Browse the shop and add some treasures.
        </p>
        <Link href="/shop" className="btn-primary mt-8 inline-flex">
          Shop Now
        </Link>
      </div>
    );
  }

  return (
    <div className="section-white">
      <div className="border-b border-ck-gray-200 bg-ck-black text-ck-white">
        <div className="container-ck py-10">
          <h1 className="text-3xl font-black sm:text-4xl">Cart</h1>
        </div>
      </div>

      <div className="container-ck grid gap-10 py-10 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-4">
          {lines.map(({ item, product, pkg, lineTotal }) => {
            const title = product?.title || pkg?.title || "Item";
            const image =
              product?.images[0] ||
              pkg?.images[0] ||
              "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=200&q=80";
            return (
              <div
                key={`${item.productId}-${item.isPackage}`}
                className="flex flex-col gap-4 rounded-2xl border border-ck-gray-200 p-4 sm:flex-row sm:items-center"
              >
                <div className="relative h-28 w-full shrink-0 overflow-hidden rounded-xl bg-ck-gray-100 sm:h-24 sm:w-24">
                  <Image
                    src={image}
                    alt={title}
                    fill
                    className="object-cover"
                    sizes="96px"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-bold">{title}</p>
                      {item.isPackage && (
                        <span className="text-[10px] font-bold uppercase text-ck-purple">
                          Bundle
                        </span>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => removeItem(item.productId)}
                      className="text-ck-gray-400 hover:text-ck-black"
                      aria-label={`Remove ${title}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  <p className="mt-1 font-black">{formatPrice(lineTotal)}</p>
                  <div className="mt-2 flex items-center gap-2">
                    <button
                      type="button"
                      className="flex h-8 w-8 items-center justify-center rounded-full border"
                      onClick={() =>
                        updateQuantity(item.productId, item.quantity - 1)
                      }
                    >
                      <Minus className="h-3 w-3" />
                    </button>
                    <span className="w-6 text-center text-sm font-semibold">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      className="flex h-8 w-8 items-center justify-center rounded-full border"
                      onClick={() =>
                        updateQuantity(item.productId, item.quantity + 1)
                      }
                    >
                      <Plus className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
          <button
            type="button"
            onClick={clearCart}
            className="text-sm text-ck-gray-400 underline-offset-2 hover:text-ck-black hover:underline"
          >
            Clear cart
          </button>
        </div>

        <aside className="h-fit rounded-2xl border border-ck-gray-200 bg-ck-gray-50 p-6">
          <h2 className="text-lg font-bold">Order summary</h2>
          <div className="mt-4 flex justify-between text-sm">
            <span className="text-ck-gray-600">Subtotal</span>
            <span className="font-bold">{formatPrice(subtotal)}</span>
          </div>
          <p className="mt-2 text-xs text-ck-gray-400">
            Shipping & taxes calculated at checkout.
          </p>
          <Link href="/checkout" className="btn-primary mt-6 w-full">
            Proceed to Checkout
          </Link>
          <Link
            href="/shop"
            className="mt-3 block text-center text-sm font-medium underline-offset-2 hover:underline"
          >
            Continue shopping
          </Link>
        </aside>
      </div>
    </div>
  );
}
