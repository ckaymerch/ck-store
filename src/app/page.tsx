import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import Hero from "@/components/Hero";
import ProductCard from "@/components/ProductCard";
import PackageCard from "@/components/PackageCard";
import TrustBadges from "@/components/TrustBadges";
import { ReviewsStrip } from "@/components/SocialProof";
import { CATEGORIES, getFeaturedPackages } from "@/lib/products";
import { listFeatured, listNewArrivals } from "@/lib/product-service";
import { LOCAL } from "@/lib/site-config";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const featured = await listFeatured(4);
  const newArrivals = await listNewArrivals(4);
  const packages = getFeaturedPackages().slice(0, 2);

  return (
    <>
      <Hero />
      <TrustBadges />

      {/* New Arrivals — auto-fed when Kay adds products */}
      <section className="section-white py-16 lg:py-20">
        <div className="container-ck">
          <div className="mb-10 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-ck-teal">
                Just dropped
              </p>
              <h2 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">
                New Arrivals
              </h2>
              <p className="mt-2 max-w-lg text-sm text-ck-gray-600">
                Fresh finds auto-appear here when added in Admin — ship from{" "}
                {LOCAL.city}, {LOCAL.region}.
              </p>
            </div>
            <Link href="/shop" className="btn-secondary text-xs">
              Shop all
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {newArrivals.map((product, i) => (
              <ProductCard
                key={product.id}
                product={product}
                priority={i < 2}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Featured products */}
      <section className="section-white border-t border-ck-gray-100 py-16 lg:py-24">
        <div className="container-ck">
          <div className="mb-10 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-ck-gray-400">
                Editor picks
              </p>
              <h2 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">
                Featured Treasures
              </h2>
            </div>
            <Link href="/shop" className="btn-secondary text-xs">
              View all
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {featured.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      <ReviewsStrip />

      {/* Categories strip */}
      <section className="section-black py-16 lg:py-20">
        <div className="container-ck">
          <div className="mb-10 text-center">
            <p className="text-xs font-bold uppercase tracking-widest text-ck-teal">
              Browse by vibe
            </p>
            <h2 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">
              Categories
            </h2>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7">
            {CATEGORIES.map((cat) => (
              <Link
                key={cat}
                href={`/shop?category=${encodeURIComponent(cat)}`}
                className="group rounded-2xl border border-ck-gray-800 bg-ck-gray-900 px-4 py-6 text-center transition hover:border-ck-teal hover:bg-ck-teal hover:text-ck-black"
              >
                <span className="text-sm font-bold">{cat}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Packages preview */}
      <section className="section-white py-16 lg:py-24">
        <div className="container-ck">
          <div className="mb-10 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-ck-purple">
                Better together
              </p>
              <h2 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">
                Curated Packages
              </h2>
              <p className="mt-2 max-w-lg text-sm text-ck-gray-600">
                Multi-item bundles with combo pricing — styled to work together,
                priced to save.
              </p>
            </div>
            <Link href="/packages" className="btn-purple text-xs">
              All packages
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="grid gap-6 md:grid-cols-2">
            {packages.map((pkg) => (
              <PackageCard key={pkg.id} pkg={pkg} />
            ))}
          </div>
        </div>
      </section>

      {/* About teaser */}
      <section className="section-black overflow-hidden">
        <div className="container-ck grid items-center gap-10 py-16 lg:grid-cols-2 lg:py-24">
          <div className="relative aspect-[4/3] overflow-hidden rounded-3xl">
            <Image
              src="https://images.unsplash.com/photo-1558769132-cb1aea458c5e?w=900&q=80"
              alt="C & K founder sorting handpicked merch in Kamloops BC"
              fill
              className="object-cover"
              sizes="(max-width: 1024px) 100vw, 50vw"
            />
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-ck-teal">
              Our story
            </p>
            <h2 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">
              Chosen with care,{" "}
              <span className="text-ck-teal">not listed in bulk</span>
            </h2>
            <p className="mt-4 text-base leading-relaxed text-ck-gray-400">
              C &amp; K started with a simple idea: pre-loved merch deserves a
              second spotlight. Every item is handpicked in {LOCAL.city} for
              quality, style, and character.
            </p>
            <Link href="/about" className="btn-primary mt-8">
              Read our story
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="section-white py-16">
        <div className="container-ck">
          <div className="rounded-3xl bg-ck-black px-8 py-12 text-center text-ck-white sm:px-12">
            <h2 className="text-3xl font-black tracking-tight sm:text-4xl">
              Ready to find your next favorite?
            </h2>
            <p className="mx-auto mt-3 max-w-md text-ck-gray-400">
              Browse the shop or grab a bundle and save. New treasures drop
              regularly — and auto-post when Kay connects webhooks.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-4">
              <Link href="/shop" className="btn-primary">
                Shop Now
              </Link>
              <Link href="/contact" className="btn-ghost-light">
                Get in touch
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
