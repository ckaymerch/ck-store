"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { CartItem, Package, Product } from "./types";
import { getAllPackages, getAllProducts } from "./products";
import { trackEvent } from "./analytics";

interface CartContextValue {
  items: CartItem[];
  isOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  toggleCart: () => void;
  addItem: (productId: string, quantity?: number, isPackage?: boolean) => void;
  removeItem: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  itemCount: number;
  subtotal: number;
  getLineDetails: () => Array<{
    item: CartItem;
    product?: Product;
    pkg?: Package;
    lineTotal: number;
  }>;
  lastAddedId: string | null;
  upsellIds: string[];
}

const CartContext = createContext<CartContextValue | null>(null);
const STORAGE_KEY = "ck-cart-v1";

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const [lastAddedId, setLastAddedId] = useState<string | null>(null);
  const [upsellIds, setUpsellIds] = useState<string[]>([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setItems(JSON.parse(raw));
    } catch {
      /* ignore */
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items, hydrated]);

  // Abandoned cart: re-open drawer after 12 minutes if items remain
  useEffect(() => {
    if (!hydrated || items.length === 0) return;
    const timer = setTimeout(() => {
      if (items.length > 0 && !isOpen) {
        const dismissed = sessionStorage.getItem("ck-cart-nudge");
        if (!dismissed) {
          setIsOpen(true);
          sessionStorage.setItem("ck-cart-nudge", "1");
          trackEvent("abandoned_cart_nudge", {
            stage: 0,
            surface: "drawer",
            itemCount: items.length,
          });
        }
      }
    }, 1000 * 60 * 12);
    return () => clearTimeout(timer);
  }, [items, hydrated, isOpen]);

  const computeUpsells = useCallback((productId: string) => {
    const products = getAllProducts();
    const current = products.find((p) => p.id === productId);
    if (!current) return [];
    return products
      .filter(
        (p) =>
          p.id !== productId &&
          p.stock > 0 &&
          (p.category === current.category ||
            p.tags.some((t) => current.tags.includes(t)))
      )
      .slice(0, 3)
      .map((p) => p.id);
  }, []);

  const addItem = useCallback(
    (productId: string, quantity = 1, isPackage = false) => {
      setItems((prev) => {
        const existing = prev.find(
          (i) => i.productId === productId && !!i.isPackage === isPackage
        );
        if (existing) {
          return prev.map((i) =>
            i.productId === productId && !!i.isPackage === isPackage
              ? { ...i, quantity: i.quantity + quantity }
              : i
          );
        }
        return [...prev, { productId, quantity, isPackage }];
      });
      setLastAddedId(productId);
      if (!isPackage) {
        setUpsellIds(computeUpsells(productId));
      }
      setIsOpen(true);
      trackEvent("add_to_cart", { productId, quantity, isPackage });
    },
    [computeUpsells]
  );

  const removeItem = useCallback((productId: string) => {
    setItems((prev) => prev.filter((i) => i.productId !== productId));
  }, []);

  const updateQuantity = useCallback((productId: string, quantity: number) => {
    if (quantity <= 0) {
      setItems((prev) => prev.filter((i) => i.productId !== productId));
      return;
    }
    setItems((prev) =>
      prev.map((i) => (i.productId === productId ? { ...i, quantity } : i))
    );
  }, []);

  const clearCart = useCallback(() => setItems([]), []);

  const products = getAllProducts();
  const packages = getAllPackages();

  const getLineDetails = useCallback(() => {
    return items.map((item) => {
      if (item.isPackage) {
        const pkg = packages.find((p) => p.id === item.productId);
        return {
          item,
          pkg,
          lineTotal: (pkg?.price ?? 0) * item.quantity,
        };
      }
      const product = products.find((p) => p.id === item.productId);
      return {
        item,
        product,
        lineTotal: (product?.price ?? 0) * item.quantity,
      };
    });
  }, [items, products, packages]);

  const subtotal = useMemo(
    () => getLineDetails().reduce((sum, line) => sum + line.lineTotal, 0),
    [getLineDetails]
  );

  const itemCount = useMemo(
    () => items.reduce((sum, i) => sum + i.quantity, 0),
    [items]
  );

  const value: CartContextValue = {
    items,
    isOpen,
    openCart: () => setIsOpen(true),
    closeCart: () => setIsOpen(false),
    toggleCart: () => setIsOpen((o) => !o),
    addItem,
    removeItem,
    updateQuantity,
    clearCart,
    itemCount,
    subtotal,
    getLineDetails,
    lastAddedId,
    upsellIds,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
