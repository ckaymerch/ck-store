"use client";

import { useEffect } from "react";
import { trackEvent } from "@/lib/analytics";

/** Fires product_view once per mount for analytics insights */
export default function ProductViewTracker({
  productId,
  title,
}: {
  productId: string;
  title: string;
}) {
  useEffect(() => {
    trackEvent("product_view", { productId, title });
  }, [productId, title]);
  return null;
}
