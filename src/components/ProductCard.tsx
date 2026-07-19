"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Check, ShoppingBag } from "lucide-react";
import type { Product } from "@/lib/types";
import { formatPrice } from "@/lib/utils";
import { useCart } from "@/lib/cart-context";
import { ProductRating, SoldTodayBadge } from "./SocialProof";

interface ProductCardProps {
  product: Product;
  priority?: boolean;
}

export default function ProductCard({
  product,
  priority = false,
}: ProductCardProps) {
  const { addItem } = useCart();
  const [justAdded, setJustAdded] = useState(false);
  const outOfStock = product.stock <= 0;
  const savings =
    product.compareAtPrice && product.compareAtPrice > product.price
      ? Math.round(
          ((product.compareAtPrice - product.price) / product.compareAtPrice) *
            100
        )
      : 0;
  const lowStock = product.stock > 0 && product.stock <= 2;

  function handleAdd(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (outOfStock) return;
    addItem(product.id);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1200);
  }

  return (
    <article className="card-product group">
      <Link
        href={`/product/${product.id}`}
        className="relative block aspect-[4/5] overflow-hidden bg-ck-gray-100"
      >
        <Image
          src={product.images[0]}
          alt={product.title}
          fill
          className="object-cover transition duration-500 group-hover:scale-105"
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          loading={priority ? "eager" : "lazy"}
          priority={priority}
          unoptimized={product.images[0]?.startsWith("/uploads/")}
        />
        {savings > 0 && (
          <span className="badge-accent absolute left-3 top-3">-{savings}%</span>
        )}
        {product.isNewArrival && !outOfStock && (
          <span className="absolute right-3 top-3 rounded-full bg-ck-black px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-ck-teal">
            New
          </span>
        )}
        {lowStock && !outOfStock && (
          <span className="absolute bottom-12 left-3 rounded-full bg-amber-400 px-2.5 py-0.5 text-[10px] font-bold uppercase text-ck-black">
            {product.stock === 1 ? "Last one" : "Low stock"}
          </span>
        )}
        {outOfStock && (
          <span className="absolute inset-0 flex items-center justify-center bg-ck-black/50 text-sm font-bold uppercase tracking-wide text-ck-white">
            Sold Out
          </span>
        )}
        <span className="absolute bottom-3 left-3 rounded-full bg-ck-white/90 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-ck-black backdrop-blur">
          {product.condition}
        </span>
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between gap-2">
          <p className="text-[11px] font-semibold uppercase tracking-widest text-ck-gray-400">
            {product.category}
            {product.size ? ` · ${product.size}` : ""}
          </p>
          <ProductRating productId={product.id} />
        </div>
        <Link href={`/product/${product.id}`}>
          <h3 className="mt-1 line-clamp-2 text-base font-bold leading-snug transition group-hover:underline">
            {product.title}
          </h3>
        </Link>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <span className="text-lg font-black">{formatPrice(product.price)}</span>
          {product.compareAtPrice && product.compareAtPrice > product.price && (
            <span className="text-sm text-ck-gray-400 line-through">
              {formatPrice(product.compareAtPrice)}
            </span>
          )}
          <SoldTodayBadge productId={product.id} />
        </div>

        {/* One-click add-to-cart */}
        <button
          type="button"
          disabled={outOfStock}
          onClick={handleAdd}
          className="btn-primary mt-4 w-full py-2.5 text-xs"
        >
          {justAdded ? (
            <>
              <Check className="h-3.5 w-3.5" aria-hidden />
              Added
            </>
          ) : (
            <>
              <ShoppingBag className="h-3.5 w-3.5" aria-hidden />
              {outOfStock ? "Sold Out" : "Add to Cart"}
            </>
          )}
        </button>
      </div>
    </article>
  );
}
