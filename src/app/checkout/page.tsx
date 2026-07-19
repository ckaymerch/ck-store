"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  CheckCircle,
  CreditCard,
  Lock,
  ShieldCheck,
  Smartphone,
  User,
} from "lucide-react";
import { useCart } from "@/lib/cart-context";
import { formatPrice } from "@/lib/utils";
import { trackEvent } from "@/lib/analytics";
import SquareCardForm, {
  isSquareWebPaymentsConfigured,
} from "@/components/SquareCardForm";

type PayProvider = "square" | "stripe" | "demo";

export default function CheckoutPage() {
  const { items, subtotal, getLineDetails, clearCart } = useCart();
  const [status, setStatus] = useState<
    "idle" | "processing" | "success" | "error"
  >("idle");
  const [error, setError] = useState("");
  const [orderId, setOrderId] = useState("");
  const [cardReady, setCardReady] = useState(false);
  const [provider, setProvider] = useState<PayProvider>("demo");
  const [stripeAvailable, setStripeAvailable] = useState(false);
  const [squareAvailable, setSquareAvailable] = useState(false);
  const tokenizeRef = useRef<(() => Promise<string>) | null>(null);
  const squareLive = isSquareWebPaymentsConfigured();

  const lines = getLineDetails();

  useEffect(() => {
    void fetch("/api/config")
      .then((r) => r.json())
      .then((cfg) => {
        const sq = Boolean(cfg.payments?.squareBrowser || cfg.payments?.square);
        const st = Boolean(cfg.payments?.stripe);
        setSquareAvailable(sq);
        setStripeAvailable(st);
        if (sq && squareLive) setProvider("square");
        else if (st) setProvider("stripe");
        else setProvider("demo");
      })
      .catch(() => undefined);
  }, [squareLive]);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (items.length === 0) return;

    setStatus("processing");
    setError("");
    trackEvent("checkout_start", {
      subtotal,
      itemCount: items.length,
      provider,
      guest: true,
    });

    const form = new FormData(e.currentTarget);
    const email = String(form.get("email") || "");
    const name = String(form.get("name") || "");
    const phone = String(form.get("phone") || "");

    let sourceId = "cnon:card-nonce-ok";
    try {
      if (provider === "square" && squareLive && tokenizeRef.current) {
        sourceId = await tokenizeRef.current();
      }
    } catch (err) {
      setStatus("error");
      setError(
        err instanceof Error ? err.message : "Could not process card details"
      );
      return;
    }

    const basePayload = {
      email,
      name,
      phone,
      guest: true,
      amountCents: Math.round(subtotal * 100),
      items: items.map((i) => ({
        id: i.productId,
        quantity: i.quantity,
        isPackage: !!i.isPackage,
      })),
    };

    try {
      // Stripe: start PaymentIntent — full wallet UI needs Stripe.js on client;
      // we still support server PI create + demo complete for handover.
      if (provider === "stripe") {
        const start = await fetch("/api/checkout", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...basePayload, provider: "stripe" }),
        });
        const startData = await start.json();
        if (startData.requiresAction && startData.clientSecret) {
          // Stub: without @stripe/stripe-js, guide Kay to enable Element later.
          // For now, if only PI was created, show friendly message.
          setStatus("error");
          setError(
            "Stripe PaymentIntent created. Add NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY and Stripe.js to finish Apple Pay / Google Pay / card on this page — or use Square for live cards today. Demo mode works without keys."
          );
          console.info("[C&K Stripe PI]", startData.paymentIntentId, startData.clientSecret);
          return;
        }
        if (!start.ok) throw new Error(startData.error || "Stripe checkout failed");
        setOrderId(startData.orderId || startData.paymentId || "CK-STRIPE");
        setStatus("success");
        clearCart();
        return;
      }

      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...basePayload,
          sourceId,
          provider: provider === "demo" ? "square" : provider,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Checkout failed");

      setOrderId(data.orderId || data.paymentId || "CK-DEMO");
      setStatus("success");
      clearCart();
      trackEvent("purchase", {
        orderId: data.orderId,
        subtotal,
        mode: data.mode,
      });
    } catch (err) {
      setStatus("error");
      setError(err instanceof Error ? err.message : "Checkout failed");
    }
  }

  if (status === "success") {
    return (
      <div className="container-ck py-20 text-center">
        <CheckCircle className="mx-auto h-14 w-14 text-ck-teal" />
        <h1 className="mt-4 text-3xl font-black">Order confirmed!</h1>
        <p className="mt-2 text-ck-gray-600">
          Thanks for shopping C &amp; K — guest checkout complete.
          {squareLive
            ? " A receipt will be emailed when payment is live."
            : " Connect Square or Stripe for automatic receipts."}
        </p>
        <p className="mt-4 font-mono text-sm text-ck-gray-400">
          Order ref: {orderId}
        </p>
        <Link href="/shop" className="btn-primary mt-8 inline-flex">
          Keep shopping
        </Link>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="container-ck py-20 text-center">
        <h1 className="text-3xl font-black">Nothing to checkout</h1>
        <Link href="/shop" className="btn-primary mt-8 inline-flex">
          Shop Now
        </Link>
      </div>
    );
  }

  return (
    <div className="section-white">
      <div className="border-b border-ck-gray-200 bg-ck-black text-ck-white">
        <div className="container-ck py-10">
          <h1 className="text-3xl font-black sm:text-4xl">Checkout</h1>
          <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-ck-gray-400">
            <span className="inline-flex items-center gap-1.5">
              <Lock className="h-4 w-4 text-ck-teal" />
              Secure · Guest checkout (no account)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Smartphone className="h-4 w-4 text-ck-teal" />
              Apple Pay / Google Pay when enabled in Square or Stripe
            </span>
          </p>
        </div>
      </div>

      <div className="container-ck grid gap-10 py-10 lg:grid-cols-5">
        <form onSubmit={handleSubmit} className="space-y-6 lg:col-span-3">
          <section>
            <h2 className="mb-1 flex items-center gap-2 text-lg font-bold">
              <User className="h-4 w-4 text-ck-teal" />
              Contact
            </h2>
            <p className="mb-4 text-xs text-ck-gray-400">
              Guest checkout — we only need an email for your receipt.
            </p>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label
                  htmlFor="email"
                  className="mb-1.5 block text-sm font-semibold"
                >
                  Email *
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  className="input-ck"
                  placeholder="you@email.com"
                  autoComplete="email"
                />
              </div>
              <div>
                <label
                  htmlFor="name"
                  className="mb-1.5 block text-sm font-semibold"
                >
                  Name (optional)
                </label>
                <input
                  id="name"
                  name="name"
                  className="input-ck"
                  placeholder="Kay Customer"
                  autoComplete="name"
                />
              </div>
              <div>
                <label
                  htmlFor="phone"
                  className="mb-1.5 block text-sm font-semibold"
                >
                  Phone (optional · SMS stub)
                </label>
                <input
                  id="phone"
                  name="phone"
                  type="tel"
                  className="input-ck"
                  placeholder="250-555-0100"
                  autoComplete="tel"
                />
              </div>
            </div>
          </section>

          <section>
            <h2 className="mb-4 flex items-center gap-2 text-lg font-bold">
              <CreditCard className="h-4 w-4 text-ck-purple" />
              Payment method
            </h2>

            <div className="mb-4 flex flex-wrap gap-2">
              <ProviderChip
                active={provider === "square" || (provider === "demo" && squareLive)}
                onClick={() => setProvider(squareLive ? "square" : "demo")}
                label={squareLive ? "Square (primary)" : "Demo / Square-ready"}
              />
              {stripeAvailable && (
                <ProviderChip
                  active={provider === "stripe"}
                  onClick={() => setProvider("stripe")}
                  label="Stripe fallback"
                />
              )}
            </div>

            {(provider === "square" || provider === "demo") && (
              <SquareCardForm
                onReadyChange={setCardReady}
                tokenizeRef={tokenizeRef}
              />
            )}

            {provider === "stripe" && (
              <div className="rounded-2xl border border-ck-purple/30 bg-ck-purple/5 p-4 text-sm text-ck-gray-700">
                <p className="font-semibold text-ck-black">Stripe fallback</p>
                <p className="mt-1 text-xs leading-relaxed">
                  Server creates a PaymentIntent with{" "}
                  <code className="text-ck-purple">automatic_payment_methods</code>{" "}
                  (Apple Pay, Google Pay, cards when enabled in Stripe Dashboard).
                  Drop in Stripe Payment Element for full wallet UI — keys:
                  STRIPE_SECRET_KEY + NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY.
                </p>
                {!stripeAvailable && (
                  <p className="mt-2 text-xs text-amber-700">
                    Stripe keys not detected — add them to .env.local
                  </p>
                )}
              </div>
            )}

            <p className="mt-3 text-[11px] text-ck-gray-400">
              Wallet buttons appear automatically in Square Web Payments / Stripe
              when the domain is verified and the device supports them.{" "}
              {squareAvailable || stripeAvailable
                ? "At least one live provider is configured."
                : "Running in demo mode until keys are added."}
            </p>
          </section>

          {error && (
            <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={
              status === "processing" ||
              (provider === "square" && squareLive && !cardReady)
            }
            className="btn-primary w-full text-base"
          >
            {status === "processing"
              ? "Processing..."
              : `Pay ${formatPrice(subtotal)} · Guest checkout`}
          </button>

          <div className="flex items-center justify-center gap-2 text-xs text-ck-gray-400">
            <ShieldCheck className="h-4 w-4 text-ck-teal" />
            Encrypted card fields · PCI via Square/Stripe · No account required
          </div>
        </form>

        <aside className="h-fit rounded-2xl border border-ck-gray-200 p-6 lg:col-span-2">
          <h2 className="text-lg font-bold">Order summary</h2>
          <ul className="mt-4 space-y-3 border-b border-ck-gray-200 pb-4">
            {lines.map(({ item, product, pkg, lineTotal }) => (
              <li
                key={`${item.productId}-${item.isPackage}`}
                className="flex justify-between gap-3 text-sm"
              >
                <span className="truncate">
                  {(product?.title || pkg?.title) ?? "Item"} × {item.quantity}
                </span>
                <span className="shrink-0 font-semibold">
                  {formatPrice(lineTotal)}
                </span>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex justify-between">
            <span className="font-semibold">Total</span>
            <span className="text-xl font-black">{formatPrice(subtotal)}</span>
          </div>
          <p className="mt-4 text-[11px] leading-relaxed text-ck-gray-400">
            Ships from Kamloops, BC · Honest pre-loved condition · Secure
            payments
          </p>
        </aside>
      </div>
    </div>
  );
}

function ProviderChip({
  active,
  onClick,
  label,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-full px-4 py-2 text-xs font-bold uppercase tracking-wide transition ${
        active
          ? "bg-ck-black text-ck-teal"
          : "border border-ck-gray-200 bg-ck-white text-ck-gray-600 hover:border-ck-black"
      }`}
    >
      {label}
    </button>
  );
}
