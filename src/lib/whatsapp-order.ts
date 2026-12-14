import { formatZAR } from "./money";
import type { CartLine } from "./types";
import type { CheckoutDetails } from "./validation";

type Totals = { subtotal: number; delivery: number };

/** Order reference like PLP-7K2QXM (no 0/O/1/I to avoid mix-ups when read aloud) */
export function newOrderNumber(): string {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = new Uint8Array(6);
  crypto.getRandomValues(bytes);
  return `PLP-${Array.from(bytes, (b) => alphabet[b % alphabet.length]).join("")}`;
}

function itemRows(lines: CartLine[]): string[] {
  return lines.map(
    (l) =>
      `• ${l.quantity} × ${l.name}${l.variantName ? ` (${l.variantName})` : ""} @ ${formatZAR(l.unitPriceCents)} = ${formatZAR(l.quantity * l.unitPriceCents)}`,
  );
}

function totalRows(t: Totals): string[] {
  return [
    `Subtotal: ${formatZAR(t.subtotal)}`,
    `Delivery: ${t.delivery ? formatZAR(t.delivery) : "Free"}`,
    `*Total: ${formatZAR(t.subtotal + t.delivery)}*`,
  ];
}

/** Quick message from the cart, without delivery details */
export function cartToWhatsAppMessage(lines: CartLine[], totals: Totals): string {
  return [
    "Hi Pretty Little Picks! ✦ I'd like to place a reseller order:",
    "",
    ...itemRows(lines),
    "",
    ...totalRows(totals),
    "",
    "My name:",
    "Delivery address:",
  ].join("\n");
}

/** Full order message from the checkout form */
export function orderToWhatsAppMessage(
  orderNumber: string,
  lines: CartLine[],
  totals: Totals,
  d: CheckoutDetails,
): string {
  const address = [d.addressLine1, d.addressLine2, d.suburb, d.city, d.province, d.postalCode]
    .map((x) => x?.trim())
    .filter(Boolean)
    .join(", ");
  return [
    `Hi Pretty Little Picks! ✦ New reseller order *${orderNumber}*`,
    "",
    ...itemRows(lines),
    "",
    ...totalRows(totals),
    "",
    "*My details*",
    `Name: ${d.name}`,
    ...(d.businessName ? [`Business: ${d.businessName}`] : []),
    `Cell: ${d.phone}`,
    `Email: ${d.email}`,
    `Deliver to: ${address}`,
    ...(d.notes ? [`Notes: ${d.notes}`] : []),
    "",
    "Please send me the payment details. Thank you!",
  ].join("\n");
}
