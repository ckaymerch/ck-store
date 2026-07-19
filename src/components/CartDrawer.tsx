"use client";

import Image from "next/image";
import Link from "next/link";
import { Minus, Plus, ShoppingBag, Trash2, X, Sparkles } from "lucide-react";
import { useCart } from "@/lib/cart-context";
import { formatPrice } from "@/lib/utils";
import { getAllProducts } from "@/lib/products";

export default function CartDrawer() {
  const {
    isOpen,
    closeCart,
    items,
    updateQuantity,
    removeItem,
    subtotal,
    itemCount,
    getLineDetails,
    upsellIds,
    addItem,
  } = useCart();

  const lines = getLineDetails();
  const products = getAllProducts();
  const upsells = products.filter((p) => upsellIds.includes(p.id));

  return (
    <>
      {/* Backdrop */}
      <div
        className={`fixed inset-0 z-[60] bg-ck-black/50 transition-opacity duration-300 ${
          isOpen ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
        onClick={closeCart}
        aria-hidden
      />

      {/* Panel */}
      <aside
        className={`fixed right-0 top-0 z-[70] flex h-full w-full max-w-md flex-col bg-ck-white shadow-2xl transition-transform duration-300 ease-out will-change-transform ${
          isOpen ? "translate-x-0" : "translate-x-full"
        }`}
        role="dialog"
        aria-modal="true"
        aria-label="Shopping cart"
      >
        <div className="flex items-center justify-between border-b border-ck-gray-200 px-5 py-4">
          <div className="flex items-center gap-2">
            <ShoppingBag className="h-5 w-5" />
            <h2 className="text-lg font-bold">
              Your Cart{" "}
              <span className="text-ck-gray-400">({itemCount})</span>
            </h2>
          </div>
          <button
            type="button"
            onClick={closeCart}
            className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-ck-gray-100"
            aria-label="Close cart"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <ShoppingBag className="mb-3 h-12 w-12 text-ck-gray-200" />
              <p className="font-semibold">Your cart is empty</p>
              <p className="mt-1 text-sm text-ck-gray-400">
                Discover handpicked treasures in the shop.
              </p>
              <Link href="/shop" onClick={closeCart} className="btn-primary mt-6">
                Shop Now
              </Link>
            </div>
          ) : (
            <ul className="space-y-4">
              {lines.map(({ item, product, pkg, lineTotal }) => {
                const title = product?.title || pkg?.title || "Item";
                const image =
                  product?.images[0] ||
                  pkg?.images[0] ||
                  "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=200&q=80";
                return (
                  <li
                    key={`${item.productId}-${item.isPackage}`}
                    className="flex gap-3 border-b border-ck-gray-100 pb-4"
                  >
                    <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-ck-gray-100">
                      <Image
                        src={image}
                        alt={title}
                        fill
                        className="object-cover"
                        sizes="80px"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="truncate font-semibold">{title}</p>
                          {item.isPackage && (
                            <span className="text-[10px] font-bold uppercase tracking-wide text-ck-purple">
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
                      <p className="mt-1 text-sm font-bold">
                        {formatPrice(lineTotal)}
                      </p>
                      <div className="mt-2 flex items-center gap-2">
                        <button
                          type="button"
                          className="flex h-7 w-7 items-center justify-center rounded-full border border-ck-gray-200"
                          onClick={() =>
                            updateQuantity(item.productId, item.quantity - 1)
                          }
                          aria-label="Decrease quantity"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="w-6 text-center text-sm font-semibold">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          className="flex h-7 w-7 items-center justify-center rounded-full border border-ck-gray-200"
                          onClick={() =>
                            updateQuantity(item.productId, item.quantity + 1)
                          }
                          aria-label="Increase quantity"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}

          {/* Upsell suggestions after add */}
          {upsells.length > 0 && items.length > 0 && (
            <div className="mt-6 rounded-2xl border border-ck-teal/30 bg-ck-teal/5 p-4">
              <p className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-ck-black">
                <Sparkles className="h-3.5 w-3.5 text-ck-teal" />
                You might also like
              </p>
              <ul className="space-y-2">
                {upsells.map((p) => (
                  <li
                    key={p.id}
                    className="flex items-center justify-between gap-2"
                  >
                    <span className="truncate text-sm">{p.title}</span>
                    <button
                      type="button"
                      onClick={() => addItem(p.id)}
                      className="shrink-0 rounded-full bg-ck-teal px-3 py-1 text-[10px] font-bold uppercase text-ck-black"
                    >
                      + {formatPrice(p.price)}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t border-ck-gray-200 px-5 py-5">
            <div className="mb-4 flex items-center justify-between">
              <span className="text-sm text-ck-gray-600">Subtotal</span>
              <span className="text-xl font-black">{formatPrice(subtotal)}</span>
            </div>
            <p className="mb-4 text-xs text-ck-gray-400">
              Taxes calculated at checkout. Guest checkout · Square / Stripe.
            </p>
            <Link
              href="/checkout"
              onClick={closeCart}
              className="btn-primary w-full"
            >
              Checkout
            </Link>
            <Link
              href="/cart"
              onClick={closeCart}
              className="mt-2 block text-center text-sm font-medium text-ck-gray-600 underline-offset-2 hover:underline"
            >
              View full cart
            </Link>
          </div>
        )}
      </aside>
    </>
  );
}
