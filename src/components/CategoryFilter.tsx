"use client";

import { CATEGORIES } from "@/lib/products";
import { cn } from "@/lib/utils";

interface CategoryFilterProps {
  value: string;
  onChange: (category: string) => void;
}

export default function CategoryFilter({ value, onChange }: CategoryFilterProps) {
  const options = ["All", ...CATEGORIES];

  return (
    <div className="scrollbar-hide -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
      {options.map((cat) => (
        <button
          key={cat}
          type="button"
          onClick={() => onChange(cat)}
          className={cn(
            "shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition",
            value === cat
              ? "bg-ck-black text-ck-white"
              : "border border-ck-gray-200 bg-ck-white text-ck-gray-600 hover:border-ck-black hover:text-ck-black"
          )}
        >
          {cat}
        </button>
      ))}
    </div>
  );
}
