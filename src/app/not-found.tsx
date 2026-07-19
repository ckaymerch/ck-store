import Link from "next/link";

export default function NotFound() {
  return (
    <div className="container-ck py-24 text-center">
      <p className="text-xs font-bold uppercase tracking-widest text-ck-gray-400">
        404
      </p>
      <h1 className="mt-2 text-4xl font-black">Page not found</h1>
      <p className="mt-3 text-ck-gray-600">
        That treasure doesn&apos;t exist — try the shop instead.
      </p>
      <Link href="/shop" className="btn-primary mt-8 inline-flex">
        Back to Shop
      </Link>
    </div>
  );
}
