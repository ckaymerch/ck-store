/**
 * Simple size guides for clothing — shown on product pages when category is Clothing.
 * Kay can ignore sizes that don't apply; values are guidance only for thrift/pre-loved.
 */

export type SizeGuideRow = {
  size: string;
  bust: string;
  waist: string;
  hips: string;
  note?: string;
};

/** Approximate women's size chart (inches) */
export const CLOTHING_SIZE_GUIDE: SizeGuideRow[] = [
  { size: "XS", bust: "31–33", waist: "24–26", hips: "34–36" },
  { size: "S", bust: "33–35", waist: "26–28", hips: "36–38" },
  { size: "M", bust: "35–38", waist: "28–31", hips: "38–41" },
  { size: "L", bust: "38–41", waist: "31–34", hips: "41–44" },
  { size: "XL", bust: "41–44", waist: "34–38", hips: "44–48" },
  { size: "XXL", bust: "44–48", waist: "38–42", hips: "48–52" },
  { size: "1X", bust: "44–46", waist: "38–40", hips: "48–50" },
  { size: "2X", bust: "46–50", waist: "40–44", hips: "50–54" },
  { size: "3X", bust: "50–54", waist: "44–48", hips: "54–58" },
];

export const SIZE_GUIDE_DISCLAIMER =
  "Thrift sizing varies by brand & era. Measurements are approximate (inches). When in doubt, size up for stretch-free pieces — or message us with your usual size.";

export const SHOE_SIZE_NOTE =
  "Women's US sizes unless noted. Check description for brand-specific fit (runs small/large).";
