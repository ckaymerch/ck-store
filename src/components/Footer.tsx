import Link from "next/link";
import { Mail, ShieldCheck } from "lucide-react";

const footerLinks = [
  {
    title: "Shop",
    links: [
      { href: "/shop", label: "All Merch" },
      { href: "/packages", label: "Packages" },
      { href: "/categories", label: "Categories" },
    ],
  },
  {
    title: "Company",
    links: [
      { href: "/about", label: "Our Story" },
      { href: "/contact", label: "Contact" },
      { href: "/admin", label: "Owner Login" },
    ],
  },
];

export default function Footer() {
  return (
    <footer className="section-black">
      <div className="container-ck py-14 lg:py-16">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="lg:col-span-2">
            <div className="mb-4 flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-ck-teal text-sm font-black text-ck-black">
                C&K
              </span>
              <span className="text-xl font-bold">C & K</span>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-ck-gray-400">
              Handpicked used treasures — clothing, accessories, vintage finds,
              and curated bundles. Unique pieces with a second life, chosen with
              care.
            </p>
            <div className="mt-6 flex items-center gap-3 text-xs text-ck-gray-400">
              <ShieldCheck className="h-4 w-4 text-ck-teal" aria-hidden />
              Secure checkout powered by Square
            </div>
          </div>

          {footerLinks.map((group) => (
            <div key={group.title}>
              <h3 className="mb-4 text-xs font-bold uppercase tracking-widest text-ck-teal">
                {group.title}
              </h3>
              <ul className="space-y-2">
                {group.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-sm text-ck-gray-400 transition hover:text-ck-white"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-ck-gray-800 pt-8 sm:flex-row sm:items-center">
          <p className="text-xs text-ck-gray-400">
            © {new Date().getFullYear()} C & K. All rights reserved.
          </p>
          <div className="flex items-center gap-4">
            <a
              href="mailto:hello@candk.store"
              className="flex items-center gap-2 text-sm text-ck-gray-400 transition hover:text-ck-teal"
              aria-label="Email C & K"
            >
              <Mail className="h-4 w-4" />
              hello@candk.store
            </a>
            <a
              href="https://instagram.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-ck-gray-400 transition hover:text-ck-purple"
              aria-label="Instagram"
            >
              <svg
                className="h-5 w-5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden
              >
                <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
              </svg>
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
