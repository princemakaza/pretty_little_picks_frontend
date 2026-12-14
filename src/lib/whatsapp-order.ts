import { formatZAR } from "./money";
import type { CartLine } from "./types";

/** Pre-filled WhatsApp message describing the cart (fallback ordering route). */
export function cartToWhatsAppMessage(
  lines: CartLine[],
  totals: { subtotal: number; delivery: number },
): string {
  const rows = lines.map(
    (l) =>
      `• ${l.quantity} × ${l.name}${l.variantName ? ` (${l.variantName})` : ""} @ ${formatZAR(l.unitPriceCents)} = ${formatZAR(l.quantity * l.unitPriceCents)}`,
  );
  return [
    "Hi Pretty Little Picks! ✦ I'd like to place a reseller order:",
    "",
    ...rows,
    "",
    `Subtotal: ${formatZAR(totals.subtotal)}`,
    `Delivery: ${totals.delivery ? formatZAR(totals.delivery) : "Free"}`,
    `Total: ${formatZAR(totals.subtotal + totals.delivery)}`,
    "",
    "My name:",
    "Delivery address:",
  ].join("\n");
}
