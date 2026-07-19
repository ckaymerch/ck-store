/** Skeleton loaders for product grids — perceived performance on slow networks */

export function ProductCardSkeleton() {
  return (
    <div className="card-product animate-pulse">
      <div className="aspect-[4/5] bg-ck-gray-100" />
      <div className="space-y-3 p-4">
        <div className="h-3 w-16 rounded bg-ck-gray-100" />
        <div className="h-4 w-3/4 rounded bg-ck-gray-100" />
        <div className="h-5 w-20 rounded bg-ck-gray-100" />
        <div className="h-10 w-full rounded-full bg-ck-gray-100" />
      </div>
    </div>
  );
}

export function ProductGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {Array.from({ length: count }).map((_, i) => (
        <ProductCardSkeleton key={i} />
      ))}
    </div>
  );
}
