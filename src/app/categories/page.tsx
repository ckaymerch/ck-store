import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { CATEGORIES, getProductsByCategory } from "@/lib/products";
import type { Category } from "@/lib/types";

export const metadata: Metadata = {
  title: "Categories",
  description:
    "Browse C & K merchandise by category — clothing, accessories, vintage, collectibles, home, shoes, and bags.",
};

const categoryBlurb: Record<Category, string> = {
  Clothing: "Jackets, knits, shirts, and bottoms with character.",
  Accessories: "Jewelry, scarves, sunglasses — small pieces, big impact.",
  Vintage: "Timeless finds with a story behind every stitch.",
  Collectibles: "Cameras, clocks, and conversation pieces.",
  Home: "Planters, decor, and desk-friendly upgrades.",
  Shoes: "Sneakers and more — gently worn, carefully chosen.",
  Bags: "Crossbodies and carryalls ready for a second life.",
};

export default function CategoriesPage() {
  return (
    <div className="section-white">
      <div className="border-b border-ck-gray-200 bg-ck-black text-ck-white">
        <div className="container-ck py-12 lg:py-16">
          <p className="text-xs font-bold uppercase tracking-widest text-ck-teal">
            Explore
          </p>
          <h1 className="mt-2 text-4xl font-black tracking-tight sm:text-5xl">
            Categories
          </h1>
          <p className="mt-3 max-w-xl text-ck-gray-400">
            Jump straight to the vibe you&apos;re hunting for.
          </p>
        </div>
      </div>

      <div className="container-ck py-10 lg:py-14">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {CATEGORIES.map((cat) => {
            const count = getProductsByCategory(cat).length;
            return (
              <Link
                key={cat}
                href={`/shop?category=${encodeURIComponent(cat)}`}
                className="group flex flex-col justify-between rounded-2xl border border-ck-gray-200 bg-ck-white p-6 transition hover:-translate-y-1 hover:border-ck-black hover:shadow-lg"
              >
                <div>
                  <h2 className="text-xl font-bold">{cat}</h2>
                  <p className="mt-2 text-sm text-ck-gray-600">
                    {categoryBlurb[cat]}
                  </p>
                </div>
                <div className="mt-6 flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wide text-ck-gray-400">
                    {count} item{count === 1 ? "" : "s"}
                  </span>
                  <span className="flex items-center gap-1 text-sm font-bold text-ck-black group-hover:text-ck-purple">
                    Shop
                    <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
