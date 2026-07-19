import { Lock, MapPin, Package, RefreshCw, ShieldCheck, Sparkles } from "lucide-react";

const badges = [
  {
    icon: ShieldCheck,
    title: "Secure Checkout",
    desc: "Square primary · Stripe fallback",
  },
  {
    icon: Package,
    title: "Handpicked Quality",
    desc: "Every item inspected by C & K",
  },
  {
    icon: Sparkles,
    title: "One-of-a-kind",
    desc: "Curated finds, not bulk thrift",
  },
  {
    icon: MapPin,
    title: "Kamloops, BC",
    desc: "Local pickup · ship across Canada",
  },
  {
    icon: Lock,
    title: "Guest checkout",
    desc: "No account required",
  },
  {
    icon: RefreshCw,
    title: "Honest condition",
    desc: "Clear photos & real descriptions",
  },
];

export default function TrustBadges({ dark = false }: { dark?: boolean }) {
  return (
    <section className={dark ? "section-black py-12" : "section-white py-12"}>
      <div className="container-ck grid grid-cols-2 gap-6 md:grid-cols-3 lg:grid-cols-6">
        {badges.map(({ icon: Icon, title, desc }) => (
          <div
            key={title}
            className="flex flex-col items-start gap-2 sm:flex-row sm:items-center sm:gap-3"
          >
            <div
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${
                dark ? "bg-ck-teal/15 text-ck-teal" : "bg-ck-black text-ck-teal"
              }`}
            >
              <Icon className="h-5 w-5" aria-hidden />
            </div>
            <div>
              <p className="text-sm font-bold">{title}</p>
              <p
                className={`text-xs ${
                  dark ? "text-ck-gray-400" : "text-ck-gray-600"
                }`}
              >
                {desc}
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
