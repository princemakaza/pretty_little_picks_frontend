// Gateway-agnostic payment contract. Checkout only talks to this interface,
// so Yoco / Ozow can be added later as new providers without touching checkout.

export type PaymentOrder = {
  id: string;
  number: string;
  totalCents: number;
  name: string;
  email: string;
  phone: string;
  itemSummary: string;
};

export type PaymentUrls = { returnUrl: string; cancelUrl: string; notifyUrl: string };

/** What the browser must do to start payment */
export type PaymentStart =
  | { kind: "form"; action: string; method: "POST"; fields: Record<string, string> }
  | { kind: "redirect"; url: string };

export type NotificationResult =
  | {
      ok: true;
      orderNumber: string;
      paid: boolean;
      amountCents: number;
      reference: string;
      providerStatus: string;
      raw: Record<string, string>;
    }
  | { ok: false; reason: string; raw?: Record<string, string> };

export interface PaymentProvider {
  readonly id: string;
  readonly label: string;
  createPayment(order: PaymentOrder, urls: PaymentUrls): Promise<PaymentStart>;
  /**
   * Verify an incoming server-to-server notification. `expectedAmountCents`
   * is looked up from our DB by the caller, never trusted from the request.
   */
  verifyNotification(
    rawBody: string,
    meta: { sourceIp: string | null },
    lookupAmountCents: (orderNumber: string) => Promise<number | null>,
  ): Promise<NotificationResult>;
}
