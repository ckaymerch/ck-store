import { AlertTriangle } from "lucide-react";

export default function LowStockBanner({ stock }: { stock: number }) {
  if (stock <= 0) {
    return (
      <div className="flex items-center gap-2 rounded-xl border border-ck-gray-200 bg-ck-gray-100 px-4 py-3 text-sm font-semibold text-ck-gray-600">
        Currently sold out
      </div>
    );
  }
  if (stock > 2) return null;

  return (
    <div
      className="flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-900"
      role="status"
    >
      <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" aria-hidden />
      {stock === 1
        ? "Only 1 left — this is a one-of-one thrift find."
        : `Low stock — only ${stock} left.`}
    </div>
  );
}
