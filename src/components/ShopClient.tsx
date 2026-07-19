"use client";

import { useMemo, useState, useTransition } from "react";
import { Search, SlidersHorizontal } from "lucide-react";
import type { Product } from "@/lib/types";
import CategoryFilter from "./CategoryFilter";
import ProductCard from "./ProductCard";
import { ProductGridSkeleton } from "./ProductSkeleton";
import { trackEvent } from "@/lib/analytics";

const PAGE_SIZE = 12;

type SortKey = "newest" | "price-asc" | "price-desc" | "low-stock";

interface ShopClientProps {
  products: Product[];
  initialCategory?: string;
}

export default function ShopClient({
  products,
  initialCategory = "All",
}: ShopClientProps) {
  const [category, setCategory] = useState(initialCategory);
  const [search, setSearch] = useState("");
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sort, setSort] = useState<SortKey>("newest");
  const [page, setPage] = useState(1);
  const [isPending, startTransition] = useTransition();

  const filtered = useMemo(() => {
    let list = products;
    if (category !== "All") {
      list = list.filter((p) => p.category === category);
    }
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.tags.some((t) => t.toLowerCase().includes(q)) ||
          (p.size && p.size.toLowerCase().includes(q))
      );
    }
    if (inStockOnly) {
      list = list.filter((p) => p.stock > 0);
    }

    const sorted = [...list];
    switch (sort) {
      case "price-asc":
        sorted.sort((a, b) => a.price - b.price);
        break;
      case "price-desc":
        sorted.sort((a, b) => b.price - a.price);
        break;
      case "low-stock":
        sorted.sort((a, b) => a.stock - b.stock);
        break;
      default:
        sorted.sort(
          (a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
    }
    return sorted;
  }, [products, category, search, inStockOnly, sort]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pageItems = filtered.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  function changeCategory(cat: string) {
    startTransition(() => {
      setCategory(cat);
      setPage(1);
      trackEvent("filter", { category: cat });
    });
  }

  return (
    <div>
      <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <CategoryFilter value={category} onChange={changeCategory} />
        <div className="flex w-full flex-col gap-3 lg:max-w-xl">
          <label className="relative block">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ck-gray-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => {
                const v = e.target.value;
                startTransition(() => {
                  setSearch(v);
                  setPage(1);
                });
                if (v.length > 2) trackEvent("search", { q: v });
              }}
              placeholder="Search merch, size, vibe..."
              className="input-ck pl-10"
              aria-label="Search products"
            />
          </label>
          <div className="flex flex-wrap items-center gap-3 text-sm">
            <label className="flex cursor-pointer items-center gap-2 font-medium">
              <input
                type="checkbox"
                checked={inStockOnly}
                onChange={(e) => {
                  startTransition(() => {
                    setInStockOnly(e.target.checked);
                    setPage(1);
                  });
                }}
                className="h-4 w-4 accent-ck-teal"
              />
              In stock
            </label>
            <label className="ml-auto flex items-center gap-2 font-medium">
              <SlidersHorizontal className="h-3.5 w-3.5 text-ck-gray-400" />
              <select
                className="rounded-lg border border-ck-gray-200 bg-ck-white px-2 py-1.5 text-sm"
                value={sort}
                onChange={(e) => {
                  startTransition(() => {
                    setSort(e.target.value as SortKey);
                    setPage(1);
                  });
                }}
                aria-label="Sort products"
              >
                <option value="newest">Newest</option>
                <option value="price-asc">Price ↑</option>
                <option value="price-desc">Price ↓</option>
                <option value="low-stock">Selling fast</option>
              </select>
            </label>
          </div>
        </div>
      </div>

      <p className="mb-6 text-sm text-ck-gray-400">
        Showing {pageItems.length} of {filtered.length} items
        {category !== "All" ? ` in ${category}` : ""}
        {isPending ? " · updating…" : ""}
      </p>

      {isPending && pageItems.length === 0 ? (
        <ProductGridSkeleton count={8} />
      ) : pageItems.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-ck-gray-200 py-20 text-center">
          <p className="text-lg font-semibold">No items found</p>
          <p className="mt-1 text-sm text-ck-gray-400">
            Try another category or clear your search.
          </p>
          <button
            type="button"
            className="btn-secondary mt-6"
            onClick={() => {
              setCategory("All");
              setSearch("");
              setInStockOnly(false);
              setPage(1);
            }}
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div
          className={`animate-stagger grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 ${
            isPending ? "opacity-70 transition-opacity" : ""
          }`}
        >
          {pageItems.map((product, i) => (
            <ProductCard
              key={product.id}
              product={product}
              priority={i < 4}
            />
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <div className="mt-12 flex items-center justify-center gap-2">
          <button
            type="button"
            disabled={currentPage <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="btn-secondary px-4 py-2 text-xs disabled:opacity-40"
          >
            Previous
          </button>
          <span className="px-3 text-sm font-medium text-ck-gray-600">
            Page {currentPage} of {totalPages}
          </span>
          <button
            type="button"
            disabled={currentPage >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="btn-primary px-4 py-2 text-xs disabled:opacity-40"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
