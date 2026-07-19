import Image from "next/image";
import Link from "next/link";
import { ArrowRight, MapPin, Sparkles } from "lucide-react";

export default function Hero() {
  return (
    <section className="relative min-h-[88vh] overflow-hidden bg-ck-black text-ck-white">
      {/* Background collage */}
      <div className="absolute inset-0 grid grid-cols-2 md:grid-cols-3">
        <div className="relative hidden md:block">
          <Image
            src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=900&q=80"
            alt="Curated clothing rack of handpicked merch in Kamloops"
            fill
            className="object-cover opacity-50"
            priority
            sizes="33vw"
          />
        </div>
        <div className="relative col-span-2 md:col-span-1">
          <Image
            src="https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=900&q=80"
            alt="Styled fashion accessories and apparel — C & K handpicked"
            fill
            className="object-cover opacity-40"
            priority
            sizes="(max-width: 768px) 100vw, 33vw"
          />
        </div>
        <div className="relative hidden md:block">
          <Image
            src="https://images.unsplash.com/photo-1469334031218-e382a71b716b?w=900&q=80"
            alt="Vintage fashion accessories flat lay"
            fill
            className="object-cover opacity-50"
            sizes="33vw"
          />
        </div>
      </div>

      <div className="absolute inset-0 bg-gradient-to-t from-ck-black via-ck-black/70 to-ck-black/40" />

      <div className="container-ck relative flex min-h-[88vh] flex-col items-start justify-center py-20">
        <div className="mb-6 flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-2 rounded-full border border-ck-white/20 bg-ck-white/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest backdrop-blur">
            <Sparkles className="h-3.5 w-3.5 text-ck-teal" aria-hidden />
            Handpicked · Pre-loved · One-of-a-kind
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-ck-teal/30 bg-ck-teal/10 px-3 py-1.5 text-xs font-semibold text-ck-teal">
            <MapPin className="h-3 w-3" aria-hidden />
            Kamloops, BC
          </span>
        </div>

        <h1 className="max-w-3xl text-4xl font-black leading-[1.05] tracking-tight sm:text-5xl md:text-6xl lg:text-7xl">
          Handpicked Treasures{" "}
          <span className="text-ck-teal">at C &amp; K</span>
        </h1>

        <p className="mt-6 max-w-xl text-base leading-relaxed text-ck-gray-200 sm:text-lg">
          Unique used finds — clothing, accessories, vintage pieces, and
          curated bundles. Every item is carefully selected so you score
          quality merch without the full-price tag.
        </p>

        <div className="mt-10 flex flex-wrap items-center gap-4">
          <Link href="/shop" className="btn-primary text-base">
            Shop Now
            <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
          <Link href="/packages" className="btn-ghost-light">
            View Packages
          </Link>
        </div>

        <div className="mt-14 flex flex-wrap gap-8 text-sm text-ck-gray-400">
          <div>
            <p className="text-2xl font-bold text-ck-white">100%</p>
            <p>Hand-inspected</p>
          </div>
          <div className="h-10 w-px bg-ck-white/20" aria-hidden />
          <div>
            <p className="text-2xl font-bold text-ck-white">Secure</p>
            <p>Square · Stripe ready</p>
          </div>
          <div className="h-10 w-px bg-ck-white/20" aria-hidden />
          <div>
            <p className="text-2xl font-bold text-ck-white">Local</p>
            <p>Kamloops &amp; ship BC</p>
          </div>
        </div>
      </div>
    </section>
  );
}
