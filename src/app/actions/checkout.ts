"use server";
import { headers } from "next/headers";
import { placeOrderSchema, type PlaceOrderInput } from "@/lib/validation";
import { createPendingOrder, CheckoutError } from "@/lib/orders";
import { getPaymentProvider } from "@/lib/payments";
import type { PaymentStart } from "@/lib/payments/types";
import { getSettings } from "@/lib/settings";
import { rateLimit } from "@/lib/ratelimit";
import { siteUrl } from "@/lib/site";

export type PlaceOrderResult =
  | { ok: true; orderNumber: string; payment: PaymentStart }
  | { ok: false; error: string; fieldErrors?: Record<string, string[]> };

/**
 * Creates a PENDING_PAYMENT order from the cart (re-priced on the server)
 * and returns what the browser needs to start payment.
 */
export async function placeOrder(input: PlaceOrderInput): Promise<PlaceOrderResult> {
  const parsed = placeOrderSchema.safeParse(input);
  if (!parsed.success) {
    const flat = parsed.error.flatten();
    return {
      ok: false,
      error: flat.formErrors[0] ?? "Please check your details.",
      fieldErrors:
        (parsed.error.flatten((i) => i.message).fieldErrors as Record<string, string[]>) ?? undefined,
    };
  }

  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const rl = await rateLimit(`checkout:${ip}`, 15, 60 * 60_000);
  if (!rl.ok)
    return { ok: false, error: "Too many checkout attempts. Please wait a while or order via WhatsApp." };

  try {
    const order = await createPendingOrder(parsed.data.details, parsed.data.lines);
    const settings = await getSettings();
    const provider = getPaymentProvider({ forceSandbox: settings.payfastMode === "sandbox" });
    const payment = await provider.createPayment(
      {
        id: order.id,
        number: order.number,
        totalCents: order.totalCents,
        name: order.name,
        email: order.email,
        phone: order.phone,
        itemSummary: order.items
          .map((i) => `${i.quantity}x ${i.productName}${i.variantName ? ` (${i.variantName})` : ""}`)
          .join(", "),
      },
      {
        returnUrl: siteUrl(`/checkout/success?order=${order.number}`),
        cancelUrl: siteUrl(`/checkout/cancelled?order=${order.number}`),
        notifyUrl: siteUrl(`/api/payments/${provider.id}/notify`),
      },
    );
    return { ok: true, orderNumber: order.number, payment };
  } catch (e) {
    if (e instanceof CheckoutError) return { ok: false, error: e.message };
    console.error("[checkout] failed", e);
    return {
      ok: false,
      error: "Something went wrong creating your order. Please try again or order via WhatsApp.",
    };
  }
}
