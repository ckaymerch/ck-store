"use client";

import { CartProvider } from "@/lib/cart-context";
import CartDrawer from "./CartDrawer";
import AbandonedCartBanner from "./AbandonedCartBanner";

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <CartProvider>
      {children}
      <CartDrawer />
      <AbandonedCartBanner />
    </CartProvider>
  );
}
