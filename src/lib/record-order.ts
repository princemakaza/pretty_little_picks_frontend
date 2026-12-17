import type { CartLine } from "./types";
import type { CheckoutDetails } from "./validation";
import { loadAuth } from "./firebase";
import { API_URL } from "./site";

export type RecordedOrder = { orderNumber: string; subtotalCents: number; deliveryCents: number };

/** The backend refused the order (e.g. out of stock). The message can be shown to the shopper. */
export class OrderRejectedError extends Error {}

/**
 * Saves the order on the backend, which works out the prices itself.
 * Returns null when there is no backend or it can't be reached: the order can
 * still go through on WhatsApp, so a technical problem never loses a sale.
 */
export async function recordOrder(
  lines: Pick<CartLine, "productId" | "variantId" | "quantity">[],
  details: CheckoutDetails,
): Promise<RecordedOrder | null> {
  if (!API_URL) return null;
  const { acceptTerms: _acceptTerms, ...customer } = details;
  // Links the order to the shopper's account. Guests, and any sign-in trouble, simply go without.
  const token = await loadAuth()
    .then(({ auth }) => auth.currentUser?.getIdToken())
    .catch(() => undefined);
  let response: Response;
  let body: unknown;
  try {
    response = await fetch(`${API_URL}/transactions`, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: JSON.stringify({
        customer,
        items: lines.map(({ productId, variantId, quantity }) => ({ productId, variantId, quantity })),
      }),
      signal: AbortSignal.timeout(10_000),
    });
    body = await response.json();
  } catch (error) {
    console.warn("Backend unavailable, the order was not recorded", error);
    return null;
  }
  if (response.ok) return body as RecordedOrder;
  if (response.status === 400 || response.status === 409) {
    const message = (body as { message?: string | string[] }).message;
    throw new OrderRejectedError([message ?? "Please check your order"].flat().join(". "));
  }
  console.warn(`The order was not recorded: ${response.status}`);
  return null;
}
