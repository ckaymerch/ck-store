"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ShoppingBag, X } from "lucide-react";
import { useCart } from "@/lib/cart-context";
import { formatPrice } from "@/lib/utils";
import { trackEvent } from "@/lib/analytics";

/**
 * Soft floating nudge when cart has items (earlier than the 15m drawer auto-open).
 * Also pings abandoned-cart API for stage 1 logging.
 */
export default function AbandonedCartBanner() {
  const { items, subtotal, itemCount, openCart } = useCart();
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (items.length === 0) {
      setShow(false);
      return;
    }
    // Show after 90s if still items (fast path for conversion)
    const t = setTimeout(() => {
      const dismissed = sessionStorage.getItem("ck-cart-banner");
      if (!dismissed && items.length > 0) {
        setShow(true);
        trackEvent("abandoned_cart_nudge", {
          stage: 0,
          itemCount,
          subtotal,
          surface: "banner",
        });
        void fetch("/api/abandoned-cart", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            itemCount,
            subtotal,
            productIds: items.map((i) => i.productId),
            stage: 1,
          }),
        }).catch(() => undefined);
      }
    }, 90_000);
    return () => clearTimeout(t);
  }, [items, itemCount, subtotal]);

  if (!show || items.length === 0) return null;

  return (
    <div
      className="fixed bottom-4 left-4 right-4 z-50 mx-auto max-w-md animate-[slideUp_0.4s_ease-out] rounded-2xl border border-ck-teal/40 bg-ck-black p-4 text-ck-white shadow-2xl sm:left-auto sm:right-6"
      role="status"
    >
      <button
        type="button"
        className="absolute right-2 top-2 rounded-full p-1 text-ck-gray-400 hover:text-ck-white"
        aria-label="Dismiss"
        onClick={() => {
          setShow(false);
          sessionStorage.setItem("ck-cart-banner", "1");
        }}
      >
        <X className="h-4 w-4" />
      </button>
      <div className="flex items-start gap-3 pr-6">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-ck-teal text-ck-black">
          <ShoppingBag className="h-5 w-5" />
        </div>
        <div>
          <p className="text-sm font-bold">Your finds are waiting</p>
          <p className="mt-0.5 text-xs text-ck-gray-300">
            {itemCount} item{itemCount === 1 ? "" : "s"} · {formatPrice(subtotal)}{" "}
            — one-of-one thrift moves fast.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                openCart();
                setShow(false);
              }}
              className="rounded-full bg-ck-teal px-3 py-1.5 text-[11px] font-bold uppercase text-ck-black"
            >
              Open cart
            </button>
            <Link
              href="/checkout"
              className="rounded-full border border-ck-white/30 px-3 py-1.5 text-[11px] font-bold uppercase"
            >
              Checkout
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
