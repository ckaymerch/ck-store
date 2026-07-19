import type { Metadata } from "next";
import Image from "next/image";
import PackageCard from "@/components/PackageCard";
import { getAllPackages, getProductById } from "@/lib/products";
import { formatPrice } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Packages",
  description:
    "Curated multi-item packages at C & K — starter bundles, outfit packs, and accessory edits with combo pricing.",
};

export default function PackagesPage() {
  const packages = getAllPackages();

  return (
    <div className="section-white">
      <div className="border-b border-ck-gray-200 bg-ck-black text-ck-white">
        <div className="container-ck py-12 lg:py-16">
          <p className="text-xs font-bold uppercase tracking-widest text-ck-purple">
            Better value
          </p>
          <h1 className="mt-2 text-4xl font-black tracking-tight sm:text-5xl">
            Packages & Bundles
          </h1>
          <p className="mt-3 max-w-xl text-ck-gray-400">
            Multi-item combos styled to work together. Strong savings, less
            decision fatigue — just add the bundle and go.
          </p>
        </div>
      </div>

      <div className="container-ck py-10 lg:py-14">
        <div className="grid gap-8 md:grid-cols-2">
          {packages.map((pkg) => (
            <div key={pkg.id} id={pkg.id} className="scroll-mt-28">
              <PackageCard pkg={pkg} />
              <div className="mt-4 rounded-2xl border border-ck-gray-200 bg-ck-gray-50 p-4">
                <p className="mb-3 text-xs font-bold uppercase tracking-widest text-ck-gray-400">
                  What&apos;s included
                </p>
                <ul className="space-y-3">
                  {pkg.productIds.map((id) => {
                    const product = getProductById(id);
                    if (!product) return null;
                    return (
                      <li key={id} className="flex items-center gap-3">
                        <div className="relative h-12 w-12 overflow-hidden rounded-lg bg-ck-gray-200">
                          <Image
                            src={product.images[0]}
                            alt={product.title}
                            fill
                            className="object-cover"
                            sizes="48px"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold">
                            {product.title}
                          </p>
                          <p className="text-xs text-ck-gray-400">
                            {product.category} · {formatPrice(product.price)} alone
                          </p>
                        </div>
                      </li>
                    );
                  })}
                </ul>
                <p className="mt-4 text-sm font-bold text-ck-purple">
                  Bundle price: {formatPrice(pkg.price)}{" "}
                  <span className="font-normal text-ck-gray-400 line-through">
                    {formatPrice(pkg.compareAtPrice)}
                  </span>
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
