"use client";

import { Star, Flame, MapPin } from "lucide-react";
import { getReviewMeta, getSoldToday, STORE_REVIEWS } from "@/lib/reviews";

/** Compact stars + count for product cards */
export function ProductRating({ productId }: { productId: string }) {
  const { rating, count } = getReviewMeta(productId);
  return (
    <div className="flex items-center gap-1 text-[11px] text-ck-gray-600">
      <Star className="h-3 w-3 fill-amber-400 text-amber-400" aria-hidden />
      <span className="font-semibold text-ck-black">{rating}</span>
      <span className="text-ck-gray-400">({count})</span>
    </div>
  );
}

/** “X sold today” urgency chip */
export function SoldTodayBadge({ productId }: { productId: string }) {
  const n = getSoldToday(productId);
  if (n <= 0) return null;
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-ck-purple/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-ck-purple">
      <Flame className="h-3 w-3" aria-hidden />
      {n} sold today
    </span>
  );
}

/** Homepage / PDP review strip */
export function ReviewsStrip({ compact = false }: { compact?: boolean }) {
  const list = compact ? STORE_REVIEWS.slice(0, 2) : STORE_REVIEWS;
  return (
    <section className="section-white border-y border-ck-gray-100 py-12">
      <div className="container-ck">
        <div className="mb-8 text-center">
          <p className="text-xs font-bold uppercase tracking-widest text-ck-gray-400">
            Social proof
          </p>
          <h2 className="mt-2 text-2xl font-black sm:text-3xl">
            Loved by local shoppers
          </h2>
          <p className="mt-2 flex items-center justify-center gap-1 text-sm text-ck-gray-600">
            <MapPin className="h-3.5 w-3.5 text-ck-teal" />
            Kamloops &amp; BC · Real vibes, stub reviews until you add yours
          </p>
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {list.map((r) => (
            <blockquote
              key={r.id}
              className="rounded-2xl border border-ck-gray-200 bg-ck-gray-50 p-5"
            >
              <div className="mb-2 flex gap-0.5" aria-label={`${r.rating} stars`}>
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className={`h-3.5 w-3.5 ${
                      i < r.rating
                        ? "fill-amber-400 text-amber-400"
                        : "text-ck-gray-200"
                    }`}
                  />
                ))}
              </div>
              <p className="text-sm leading-relaxed text-ck-gray-700">
                “{r.text}”
              </p>
              <footer className="mt-3 text-xs font-semibold text-ck-black">
                {r.author}
                {r.location && (
                  <span className="font-normal text-ck-gray-400">
                    {" "}
                    · {r.location}
                  </span>
                )}
              </footer>
            </blockquote>
          ))}
        </div>
      </div>
    </section>
  );
}
