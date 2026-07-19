import type { Metadata } from "next";
import ShopClient from "@/components/ShopClient";
import { listProducts } from "@/lib/product-service";
import { LOCAL } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Shop Handpicked Merch",
  description: `Browse handpicked used merchandise at C & K in ${LOCAL.city}, ${LOCAL.region} — clothing, accessories, vintage, and more.`,
  openGraph: {
    title: "Shop | C & K Handpicked Treasures",
    description: `Pre-loved finds from ${LOCAL.city}, BC.`,
  },
};

export const dynamic = "force-dynamic";

interface ShopPageProps {
  searchParams: { category?: string };
}

export default async function ShopPage({ searchParams }: ShopPageProps) {
  const products = await listProducts();
  const initialCategory = searchParams.category || "All";

  return (
    <div className="section-white">
      <div className="border-b border-ck-gray-200 bg-ck-black text-ck-white">
        <div className="container-ck py-12 lg:py-16">
          <p className="text-xs font-bold uppercase tracking-widest text-ck-teal">
            The collection · {LOCAL.city}
          </p>
          <h1 className="mt-2 text-4xl font-black tracking-tight sm:text-5xl">
            Shop
          </h1>
          <p className="mt-3 max-w-xl text-ck-gray-400">
            Instant filters and one-click add to cart. Every piece is
            one-of-a-kind (or nearly so).
          </p>
        </div>
      </div>
      <div className="container-ck py-10 lg:py-14">
        <ShopClient products={products} initialCategory={initialCategory} />
      </div>
    </div>
  );
}
