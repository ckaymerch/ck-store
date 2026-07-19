"use client";

import { useEffect, useRef, useState } from "react";
import { CreditCard, Loader2 } from "lucide-react";

declare global {
  interface Window {
    Square?: {
      payments: (
        appId: string,
        locationId: string
      ) => Promise<{
        card: () => Promise<{
          attach: (selector: string) => Promise<void>;
          tokenize: () => Promise<{
            status: string;
            token?: string;
            errors?: Array<{ message: string }>;
          }>;
          destroy: () => Promise<void>;
        }>;
      }>;
    };
  }
}

type PaymentsCard = {
  attach: (selector: string) => Promise<void>;
  tokenize: () => Promise<{
    status: string;
    token?: string;
    errors?: Array<{ message: string }>;
  }>;
  destroy: () => Promise<void>;
};

interface SquareCardFormProps {
  onReadyChange?: (ready: boolean) => void;
  /** Called when parent needs a card token — register via ref method */
  tokenizeRef?: React.MutableRefObject<(() => Promise<string>) | null>;
}

const APP_ID = process.env.NEXT_PUBLIC_SQUARE_APPLICATION_ID || "";
const LOCATION_ID = process.env.NEXT_PUBLIC_SQUARE_LOCATION_ID || "";
const ENV = process.env.NEXT_PUBLIC_SQUARE_ENVIRONMENT || "sandbox";

export function isSquareWebPaymentsConfigured(): boolean {
  return Boolean(APP_ID && LOCATION_ID);
}

export default function SquareCardForm({
  onReadyChange,
  tokenizeRef,
}: SquareCardFormProps) {
  const cardRef = useRef<PaymentsCard | null>(null);
  const [status, setStatus] = useState<
    "loading" | "ready" | "unavailable" | "error"
  >("loading");
  const [error, setError] = useState("");
  const containerId = "ck-square-card-container";

  useEffect(() => {
    let cancelled = false;

    async function init() {
      if (!APP_ID || !LOCATION_ID) {
        setStatus("unavailable");
        onReadyChange?.(false);
        return;
      }

      try {
        await loadSquareScript(ENV === "production");
        if (cancelled || !window.Square) {
          throw new Error("Square.js failed to load");
        }

        const payments = await window.Square.payments(APP_ID, LOCATION_ID);
        const card = await payments.card();
        await card.attach(`#${containerId}`);

        if (cancelled) {
          await card.destroy();
          return;
        }

        cardRef.current = card;
        if (tokenizeRef) {
          tokenizeRef.current = async () => {
            const result = await card.tokenize();
            if (result.status === "OK" && result.token) {
              return result.token;
            }
            const msg =
              result.errors?.map((e) => e.message).join(", ") ||
              "Card tokenization failed";
            throw new Error(msg);
          };
        }

        setStatus("ready");
        onReadyChange?.(true);
      } catch (err) {
        console.error("[C&K] Square card form init error", err);
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Could not load secure card form"
          );
          setStatus("error");
          onReadyChange?.(false);
        }
      }
    }

    init();

    return () => {
      cancelled = true;
      if (tokenizeRef) tokenizeRef.current = null;
      cardRef.current?.destroy().catch(() => undefined);
      cardRef.current = null;
    };
  }, [onReadyChange, tokenizeRef]);

  if (status === "unavailable") {
    return (
      <div className="rounded-2xl border border-ck-gray-200 bg-ck-gray-50 p-5">
        <p className="flex items-center gap-2 text-sm font-semibold">
          <CreditCard className="h-4 w-4" />
          Demo payment mode
        </p>
        <p className="mt-2 text-sm text-ck-gray-600">
          Square Web Payments is not configured. Checkout still works in demo
          mode. Add{" "}
          <code className="text-ck-purple">NEXT_PUBLIC_SQUARE_APPLICATION_ID</code>{" "}
          and{" "}
          <code className="text-ck-purple">NEXT_PUBLIC_SQUARE_LOCATION_ID</code>{" "}
          to enable live card entry.
        </p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <input
            className="input-ck sm:col-span-2"
            placeholder="Card number (demo)"
            defaultValue="4111 1111 1111 1111"
            disabled
          />
          <input
            className="input-ck"
            placeholder="MM/YY"
            defaultValue="12/30"
            disabled
          />
          <input className="input-ck" placeholder="CVC" defaultValue="123" disabled />
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-ck-gray-200 bg-ck-white p-5">
      <p className="mb-3 flex items-center gap-2 text-sm font-semibold">
        <CreditCard className="h-4 w-4 text-ck-teal" />
        Card details
        {status === "loading" && (
          <Loader2 className="h-4 w-4 animate-spin text-ck-gray-400" />
        )}
        {status === "ready" && (
          <span className="rounded-full bg-ck-teal/20 px-2 py-0.5 text-[10px] font-bold uppercase text-ck-black">
            Secure · Square
          </span>
        )}
      </p>
      <div
        id={containerId}
        className="min-h-[90px] rounded-xl border border-ck-gray-200 bg-ck-gray-50 p-3"
      />
      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
      {ENV !== "production" && status === "ready" && (
        <p className="mt-2 text-xs text-ck-gray-400">
          Sandbox test card: 4111 1111 1111 1111 · any future expiry · any CVC
        </p>
      )}
    </div>
  );
}

function loadSquareScript(production: boolean): Promise<void> {
  if (typeof window === "undefined") return Promise.resolve();
  if (window.Square) return Promise.resolve();

  const existing = document.querySelector<HTMLScriptElement>(
    "script[data-ck-square]"
  );
  if (existing) {
    return new Promise((resolve, reject) => {
      existing.addEventListener("load", () => resolve());
      existing.addEventListener("error", () =>
        reject(new Error("Square script failed"))
      );
    });
  }

  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = production
      ? "https://web.squarecdn.com/v1/square.js"
      : "https://sandbox.web.squarecdn.com/v1/square.js";
    script.async = true;
    script.dataset.ckSquare = "1";
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("Failed to load Square.js"));
    document.head.appendChild(script);
  });
}
