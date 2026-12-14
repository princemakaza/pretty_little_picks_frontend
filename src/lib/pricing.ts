// Pure cart maths + MOQ rules. Shared by the browser (cart slice) and the server (checkout).

import type { ProductStatus } from "./types";

export type PricedLine = {
  productId: string;
  variantId: string | null;
  quantity: number;
  unitPriceCents: number;
};

export type MoqIssue = { productId: string; name: string; moq: number; quantity: number };

/** Total packs per product (colourways of the same product are added together) */
export function quantitiesByProduct(
  lines: Pick<PricedLine, "productId" | "quantity">[],
): Map<string, number> {
  const map = new Map<string, number>();
  for (const l of lines) map.set(l.productId, (map.get(l.productId) ?? 0) + l.quantity);
  return map;
}

/**
 * MOQ applies per product. Resellers may mix colourways, but the total
 * packs of one product must reach that product's minimum.
 */
export function findMoqIssues(
  lines: { productId: string; quantity: number; moq: number; name: string }[],
): MoqIssue[] {
  const totals = quantitiesByProduct(lines);
  const seen = new Set<string>();
  const issues: MoqIssue[] = [];
  for (const l of lines) {
    if (seen.has(l.productId)) continue;
    seen.add(l.productId);
    const qty = totals.get(l.productId) ?? 0;
    if (qty < l.moq) issues.push({ productId: l.productId, name: l.name, moq: l.moq, quantity: qty });
  }
  return issues;
}

/** Smallest quantity a single cart line may be set to without breaking the product's MOQ */
export function minLineQuantity(
  lines: { key: string; productId: string; quantity: number }[],
  key: string,
  moq: number,
): number {
  const line = lines.find((l) => l.key === key);
  if (!line) return moq;
  const others = lines
    .filter((l) => l.productId === line.productId && l.key !== key)
    .reduce((s, l) => s + l.quantity, 0);
  return Math.max(1, moq - others);
}

export function subtotalCents(lines: Pick<PricedLine, "quantity" | "unitPriceCents">[]): number {
  return lines.reduce((s, l) => s + l.quantity * l.unitPriceCents, 0);
}

export function deliveryFeeCents(
  subtotal: number,
  opts: { flatRateCents: number; freeThresholdCents: number | null },
): number {
  if (subtotal <= 0) return 0;
  if (opts.freeThresholdCents != null && opts.freeThresholdCents > 0 && subtotal >= opts.freeThresholdCents)
    return 0;
  return opts.flatRateCents;
}

/**
 * Status shown to shoppers. Manual statuses (coming soon / hidden / out of stock)
 * win; otherwise it's derived from the stock count and the low-stock threshold.
 */
export function effectiveStatus(
  manual: ProductStatus,
  stock: number,
  lowStockThreshold: number,
): ProductStatus {
  if (manual === "HIDDEN" || manual === "COMING_SOON" || manual === "OUT_OF_STOCK") return manual;
  if (stock <= 0) return "OUT_OF_STOCK";
  if (stock <= lowStockThreshold) return "LOW_STOCK";
  return "IN_STOCK";
}

export function isPurchasable(status: ProductStatus): boolean {
  return status === "IN_STOCK" || status === "LOW_STOCK";
}
