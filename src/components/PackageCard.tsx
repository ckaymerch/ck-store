"use client";

import Image from "next/image";
import Link from "next/link";
import { Package as PackageIcon, ShoppingBag } from "lucide-react";
import type { Package } from "@/lib/types";
import { formatPrice } from "@/lib/utils";
import { useCart } from "@/lib/cart-context";

interface PackageCardProps {
  pkg: Package;
  dark?: boolean;
}

export default function PackageCard({ pkg, dark = false }: PackageCardProps) {
  const { addItem } = useCart();
  const savings = Math.round(
    ((pkg.compareAtPrice - pkg.price) / pkg.compareAtPrice) * 100
  );
  const outOfStock = pkg.stock <= 0;

  return (
    <article
      className={
        dark
          ? "group flex flex-col overflow-hidden rounded-2xl border border-ck-gray-800 bg-ck-gray-900"
          : "card-product group"
      }
    >
      <div className="relative aspect-[16/10] overflow-hidden bg-ck-gray-100">
        <Image
          src={pkg.images[0]}
          alt={pkg.title}
          fill
          className="object-cover transition duration-500 group-hover:scale-105"
          sizes="(max-width: 768px) 100vw, 50vw"
        />
        <span className="badge-accent absolute left-3 top-3 flex items-center gap-1">
          <PackageIcon className="h-3 w-3" aria-hidden />
          Bundle · Save {savings}%
        </span>
      </div>

      <div className={`flex flex-1 flex-col p-5 ${dark ? "text-ck-white" : ""}`}>
        <h3 className="text-xl font-bold">{pkg.title}</h3>
        <p
          className={`mt-2 line-clamp-3 text-sm leading-relaxed ${
            dark ? "text-ck-gray-400" : "text-ck-gray-600"
          }`}
        >
          {pkg.description}
        </p>
        <div className="mt-4 flex items-baseline gap-2">
          <span className="text-2xl font-black text-ck-teal">
            {formatPrice(pkg.price)}
          </span>
          <span
            className={`text-sm line-through ${
              dark ? "text-ck-gray-400" : "text-ck-gray-400"
            }`}
          >
            {formatPrice(pkg.compareAtPrice)}
          </span>
        </div>
        <p className={`mt-1 text-xs ${dark ? "text-ck-gray-400" : "text-ck-gray-400"}`}>
          {pkg.productIds.length} items included
        </p>

        <div className="mt-5 flex flex-wrap gap-2">
          <button
            type="button"
            disabled={outOfStock}
            onClick={() => addItem(pkg.id, 1, true)}
            className="btn-purple flex-1 py-2.5 text-xs"
          >
            <ShoppingBag className="h-3.5 w-3.5" aria-hidden />
            {outOfStock ? "Sold Out" : "Add Bundle"}
          </button>
          <Link
            href={`/packages#${pkg.id}`}
            className={
              dark
                ? "btn-ghost-light flex-1 py-2.5 text-xs"
                : "btn-secondary flex-1 py-2.5 text-xs"
            }
          >
            Details
          </Link>
        </div>
      </div>
    </article>
  );
}
