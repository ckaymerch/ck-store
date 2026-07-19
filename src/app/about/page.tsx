import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Heart, Search, Sparkles } from "lucide-react";

export const metadata: Metadata = {
  title: "About",
  description:
    "The story behind C & K — handpicked used merchandise chosen for quality, style, and a second chance to shine.",
};

const values = [
  {
    icon: Search,
    title: "Handpicked, always",
    desc: "Nothing is bulk-listed. Every piece is selected for quality, condition, and style.",
  },
  {
    icon: Heart,
    title: "Second lives, better price",
    desc: "Great merch shouldn't need a full-price tag. We make treasure hunting easy.",
  },
  {
    icon: Sparkles,
    title: "Honest & approachable",
    desc: "Clear photos, real condition notes, and packaging that feels special.",
  },
];

export default function AboutPage() {
  return (
    <div className="section-white">
      <div className="border-b border-ck-gray-200 bg-ck-black text-ck-white">
        <div className="container-ck py-12 lg:py-16">
          <p className="text-xs font-bold uppercase tracking-widest text-ck-teal">
            About C & K
          </p>
          <h1 className="mt-2 max-w-2xl text-4xl font-black tracking-tight sm:text-5xl">
            Treasures with a past.{" "}
            <span className="text-ck-teal">Style with a future.</span>
          </h1>
        </div>
      </div>

      <section className="container-ck grid items-center gap-10 py-14 lg:grid-cols-2 lg:py-20">
        <div className="relative aspect-[4/3] overflow-hidden rounded-3xl">
          <Image
            src="https://images.unsplash.com/photo-1445205170230-053b83016050?w=900&q=80"
            alt="Curated clothing and accessories at C & K"
            fill
            className="object-cover"
            sizes="(max-width: 1024px) 100vw, 50vw"
            priority
          />
        </div>
        <div>
          <h2 className="text-2xl font-black sm:text-3xl">Our story</h2>
          <div className="mt-4 space-y-4 text-ck-gray-600 leading-relaxed">
            <p>
              C & K was built for people who love the hunt — the feeling of
              finding something unique that wasn&apos;t mass-produced for everyone
              else. We specialize in handpicked used merchandise: clothing,
              accessories, vintage pieces, collectibles, and thoughtfully
              built packages.
            </p>
            <p>
              Behind the scenes, Kay carefully sources and inspects every
              item. Condition is honest. Photos are real. Prices are fair.
              Whether you&apos;re building a wardrobe, gifting a vibe, or
              decorating a corner of home, we want shopping here to feel
              personal.
            </p>
            <p>
              Equal parts modern and approachable — black & white calm, with
              just enough color to make checkout exciting.
            </p>
          </div>
          <Link href="/shop" className="btn-primary mt-8">
            Shop the collection
          </Link>
        </div>
      </section>

      <section className="section-black py-14 lg:py-20">
        <div className="container-ck">
          <h2 className="text-center text-3xl font-black">What we stand for</h2>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {values.map(({ icon: Icon, title, desc }) => (
              <div
                key={title}
                className="rounded-2xl border border-ck-gray-800 bg-ck-gray-900 p-6"
              >
                <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-full bg-ck-teal text-ck-black">
                  <Icon className="h-5 w-5" aria-hidden />
                </div>
                <h3 className="text-lg font-bold">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ck-gray-400">
                  {desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="container-ck py-14 text-center lg:py-20">
        <h2 className="text-3xl font-black">Questions? We&apos;re here.</h2>
        <p className="mx-auto mt-3 max-w-md text-ck-gray-600">
          Reach out anytime about sizing, condition, custom bundles, or
          wholesale interest.
        </p>
        <Link href="/contact" className="btn-purple mt-8 inline-flex">
          Contact C & K
        </Link>
      </section>
    </div>
  );
}
