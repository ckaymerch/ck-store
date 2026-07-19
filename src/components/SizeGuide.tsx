"use client";

import { useState } from "react";
import { Ruler, ChevronDown } from "lucide-react";
import {
  CLOTHING_SIZE_GUIDE,
  SIZE_GUIDE_DISCLAIMER,
  SHOE_SIZE_NOTE,
} from "@/lib/size-guide";
import type { Category } from "@/lib/types";

export default function SizeGuide({
  category,
  selectedSize,
}: {
  category: Category;
  selectedSize?: string;
}) {
  const [open, setOpen] = useState(false);

  if (category !== "Clothing" && category !== "Shoes") return null;

  return (
    <div className="rounded-2xl border border-ck-gray-200">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center justify-between px-4 py-3 text-left text-sm font-bold"
        aria-expanded={open}
      >
        <span className="flex items-center gap-2">
          <Ruler className="h-4 w-4 text-ck-teal" />
          Size guide
          {selectedSize && (
            <span className="rounded-full bg-ck-teal/20 px-2 py-0.5 text-[10px] font-bold uppercase">
              Listed: {selectedSize}
            </span>
          )}
        </span>
        <ChevronDown
          className={`h-4 w-4 transition ${open ? "rotate-180" : ""}`}
        />
      </button>
      {open && (
        <div className="border-t border-ck-gray-100 px-4 py-4">
          {category === "Shoes" ? (
            <p className="text-sm text-ck-gray-600">{SHOE_SIZE_NOTE}</p>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[320px] text-left text-xs">
                  <thead>
                    <tr className="text-ck-gray-400">
                      <th className="pb-2 pr-2 font-semibold">Size</th>
                      <th className="pb-2 pr-2 font-semibold">Bust&quot;</th>
                      <th className="pb-2 pr-2 font-semibold">Waist&quot;</th>
                      <th className="pb-2 pr-2 font-semibold">Hips&quot;</th>
                      <th className="pb-2 font-semibold">Notes</th>
                    </tr>
                  </thead>
                  <tbody>
                    {CLOTHING_SIZE_GUIDE.map((row) => (
                      <tr
                        key={row.size}
                        className={
                          selectedSize === row.size
                            ? "bg-ck-teal/10 font-semibold"
                            : ""
                        }
                      >
                        <td className="py-1.5 pr-2">{row.size}</td>
                        <td className="py-1.5 pr-2">{row.bust}</td>
                        <td className="py-1.5 pr-2">{row.waist}</td>
                        <td className="py-1.5 pr-2">{row.hips}</td>
                        <td className="py-1.5 text-ck-purple">{row.note || "—"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="mt-3 text-[11px] leading-relaxed text-ck-gray-400">
                {SIZE_GUIDE_DISCLAIMER}
              </p>
            </>
          )}
        </div>
      )}
    </div>
  );
}
