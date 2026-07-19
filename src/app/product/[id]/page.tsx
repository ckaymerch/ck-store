import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  getAllProducts,
  getBundleSuggestions,
  getRelatedProducts,
} from "@/lib/products";
import { getProduct, listProducts } from "@/lib/product-service";
import { formatPrice } from "@/lib/utils";
import { LOCAL, SITE_NAME } from "@/lib/site-config";
import ProductDetailActions from "@/components/ProductDetailActions";
import ProductCard from "@/components/ProductCard";
import PackageCard from "@/components/PackageCard";
import SocialShare from "@/components/SocialShare";
import LowStockBanner from "@/components/LowStockBanner";
import SizeGuide from "@/components/SizeGuide";
import ProductJsonLd from "@/components/ProductJsonLd";
import ProductViewTracker from "@/components/ProductViewTracker";
import { ProductRating, SoldTodayBadge } from "@/components/SocialProof";
import type { Product } from "@/lib/types";

interface PageProps {
  params: { id: string };
}

export const dynamic = "force-dynamic";

export async function generateStaticParams() {
  return getAllProducts().map((p) => ({ id: p.id }));
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const product = await getProduct(params.id);
  if (!product) return { title: "Product not found" };
  const title = `${product.title} | Pre-loved ${product.category}`;
  const description = `${product.description.slice(0, 140)}… Handpicked at C & K · ${LOCAL.city}, ${LOCAL.region}. Condition: ${product.condition}.`;
  return {
    title,
    description,
    keywords: [
      product.title,
      product.category,
      ...product.tags,
      `${LOCAL.city} thrift`,
      "pre-loved",
    ],
    openGraph: {
      title: `${product.title} | ${SITE_NAME}`,
      description,
      images: product.images.map((url) => ({ url, alt: product.title })),
      type: "website",
      locale: "en_CA",
    },
    twitter: {
      card: "summary_large_image",
      title: product.title,
      description,
      images: product.images[0] ? [product.images[0]] : undefined,
    },
    alternates: {
      canonical: `/product/${product.id}`,
    },
  };
}

export default async function ProductPage({ params }: PageProps) {
  const product = await getProduct(params.id);
  if (!product) notFound();

  const all = await listProducts();
  const related = relatedFromList(product, all, 4);
  const bundles = getBundleSuggestions(product.id);
  const savings =
    product.compareAtPrice && product.compareAtPrice > product.price
      ? product.compareAtPrice - product.price
      : 0;

  return (
    <div className="section-white">
      <ProductJsonLd product={product} />
      <ProductViewTracker productId={product.id} title={product.title} />

      <div className="container-ck py-8 lg:py-14">
        <nav className="mb-6 text-sm text-ck-gray-400" aria-label="Breadcrumb">
          <Link href="/shop" className="hover:text-ck-black">
            Shop
          </Link>
          <span className="mx-2">/</span>
          <Link
            href={`/shop?category=${encodeURIComponent(product.category)}`}
            className="hover:text-ck-black"
          >
            {product.category}
          </Link>
          <span className="mx-2">/</span>
          <span className="text-ck-black">{product.title}</span>
        </nav>

        <div className="grid gap-10 lg:grid-cols-2">
          <div className="space-y-3">
            <div className="relative aspect-square overflow-hidden rounded-3xl bg-ck-gray-100">
              <Image
                src={product.images[0]}
                alt={product.title}
                fill
                className="object-cover"
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
                unoptimized={product.images[0]?.startsWith("/uploads/")}
              />
              {product.isNewArrival && (
                <span className="absolute left-4 top-4 rounded-full bg-ck-black px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-ck-teal">
                  New arrival
                </span>
              )}
            </div>
            {product.images.length > 1 && (
              <div className="grid grid-cols-4 gap-3">
                {product.images.map((img, i) => (
                  <div
                    key={img + i}
                    className="relative aspect-square overflow-hidden rounded-xl bg-ck-gray-100"
                  >
                    <Image
                      src={img}
                      alt={`${product.title} view ${i + 1}`}
                      fill
                      className="object-cover"
                      sizes="120px"
                      loading="lazy"
                      unoptimized={img.startsWith("/uploads/")}
                    />
                  </div>
                ))}
              </div>
            )}
            {/* Model wearing placeholder */}
            <div className="rounded-2xl border border-dashed border-ck-gray-200 bg-ck-gray-50 p-4 text-sm text-ck-gray-600">
              <p className="font-semibold text-ck-black">Model / fit note</p>
              <p className="mt-1">
                {product.modelWearing ||
                  "Photos show true color and fabric. Fit varies by brand and era — check the size guide and message us if you’re unsure."}
              </p>
            </div>
          </div>

          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-ck-gray-400">
              {product.category} · {product.condition}
              {product.size ? ` · Size ${product.size}` : ""}
            </p>
            <h1 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">
              {product.title}
            </h1>

            <div className="mt-3 flex flex-wrap items-center gap-3">
              <ProductRating productId={product.id} />
              <SoldTodayBadge productId={product.id} />
            </div>

            <div className="mt-4 flex flex-wrap items-baseline gap-3">
              <span className="text-3xl font-black">
                {formatPrice(product.price)}
              </span>
              {product.compareAtPrice &&
                product.compareAtPrice > product.price && (
                  <>
                    <span className="text-lg text-ck-gray-400 line-through">
                      {formatPrice(product.compareAtPrice)}
                    </span>
                    <span className="badge-accent">
                      Save {formatPrice(savings)}
                    </span>
                  </>
                )}
            </div>

            <div className="mt-4">
              <LowStockBanner stock={product.stock} />
            </div>

            <p className="mt-6 leading-relaxed text-ck-gray-600">
              {product.description}
            </p>

            <ul className="mt-6 space-y-2 text-sm">
              <li className="flex gap-2">
                <span className="font-semibold">Condition:</span>
                <span>{product.condition}</span>
              </li>
              <li className="flex gap-2">
                <span className="font-semibold">Stock:</span>
                <span>
                  {product.stock > 0
                    ? `${product.stock} available`
                    : "Sold out"}
                </span>
              </li>
              {product.size && (
                <li className="flex gap-2">
                  <span className="font-semibold">Size:</span>
                  <span>{product.size}</span>
                </li>
              )}
              <li className="flex flex-wrap gap-2">
                <span className="font-semibold">Tags:</span>
                {product.tags.map((t) => (
                  <span
                    key={t}
                    className="rounded-full bg-ck-gray-100 px-2.5 py-0.5 text-xs"
                  >
                    {t}
                  </span>
                ))}
              </li>
            </ul>

            <div className="mt-6">
              <SizeGuide
                category={product.category}
                selectedSize={product.size}
              />
            </div>

            <div className="mt-8">
              <ProductDetailActions product={product} />
            </div>

            <div className="mt-8 border-t border-ck-gray-200 pt-6">
              <SocialShare title={product.title} />
            </div>

            <div className="mt-6 rounded-2xl border border-ck-gray-200 bg-ck-gray-50 p-4 text-xs text-ck-gray-600">
              Secure checkout (Square · Stripe ready) · Guest checkout · Honest
              condition photos · Handpicked in {LOCAL.city}, {LOCAL.region}
            </div>
          </div>
        </div>

        {bundles.length > 0 && (
          <section className="mt-16">
            <h2 className="text-2xl font-black">Save more in a bundle</h2>
            <p className="mt-1 text-sm text-ck-gray-600">
              This item is included in these packages.
            </p>
            <div className="mt-6 grid gap-6 md:grid-cols-2">
              {bundles.map((pkg) => (
                <PackageCard key={pkg.id} pkg={pkg} />
              ))}
            </div>
          </section>
        )}

        {related.length > 0 && (
          <section className="mt-16">
            <h2 className="text-2xl font-black">Complete the look</h2>
            <p className="mt-1 text-sm text-ck-gray-600">
              Smart upsells — same vibe, still in stock.
            </p>
            <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {related.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

function relatedFromList(
  product: Product,
  all: Product[],
  limit: number
): Product[] {
  const related = all.filter(
    (p) =>
      p.id !== product.id &&
      p.stock > 0 &&
      (p.category === product.category ||
        p.tags.some((t) => product.tags.includes(t)))
  );
  if (related.length > 0) return related.slice(0, limit);
  return getRelatedProducts(product, limit);
}
