import type { Metadata } from "next";
import { Mail, MapPin, Clock } from "lucide-react";
import ContactForm from "@/components/ContactForm";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Get in touch with C & K — questions about orders, condition, custom bundles, or collaborations.",
};

export default function ContactPage() {
  return (
    <div className="section-white">
      <div className="border-b border-ck-gray-200 bg-ck-black text-ck-white">
        <div className="container-ck py-12 lg:py-16">
          <p className="text-xs font-bold uppercase tracking-widest text-ck-teal">
            Hello
          </p>
          <h1 className="mt-2 text-4xl font-black tracking-tight sm:text-5xl">
            Contact
          </h1>
          <p className="mt-3 max-w-xl text-ck-gray-400">
            Order questions, custom package ideas, or just want to say hi —
            we&apos;d love to hear from you.
          </p>
        </div>
      </div>

      <div className="container-ck grid gap-12 py-12 lg:grid-cols-5 lg:py-16">
        <div className="lg:col-span-2 space-y-6">
          <div className="flex gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-ck-black text-ck-teal">
              <Mail className="h-4 w-4" />
            </div>
            <div>
              <p className="font-bold">Email</p>
              <a
                href="mailto:hello@candk.store"
                className="text-sm text-ck-gray-600 hover:text-ck-purple"
              >
                hello@candk.store
              </a>
            </div>
          </div>
          <div className="flex gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-ck-black text-ck-teal">
              <Clock className="h-4 w-4" />
            </div>
            <div>
              <p className="font-bold">Response time</p>
              <p className="text-sm text-ck-gray-600">
                Usually within 1–2 business days
              </p>
            </div>
          </div>
          <div className="flex gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-ck-black text-ck-teal">
              <MapPin className="h-4 w-4" />
            </div>
            <div>
              <p className="font-bold">Shipping</p>
              <p className="text-sm text-ck-gray-600">
                Ships from the U.S. · Details at checkout
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-ck-gray-200 bg-ck-gray-50 p-5">
            <p className="text-sm font-bold">Secure payments</p>
            <p className="mt-1 text-xs leading-relaxed text-ck-gray-600">
              Checkout is powered by Square. Cards and other Square-supported
              methods keep your payment info protected.
            </p>
          </div>
        </div>

        <div className="lg:col-span-3">
          <ContactForm />
        </div>
      </div>
    </div>
  );
}
