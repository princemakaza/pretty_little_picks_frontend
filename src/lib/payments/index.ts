import "server-only";
import { PayFastProvider } from "./payfast";
import type { PaymentProvider } from "./types";

/**
 * Returns the active payment provider. Keys always come from env; the admin
 * "sandbox / live" switch can only force sandbox on, never expose secrets.
 */
export function getPaymentProvider(opts: { forceSandbox?: boolean } = {}): PaymentProvider {
  const sandbox = opts.forceSandbox || process.env.PAYFAST_SANDBOX !== "false";
  return new PayFastProvider({
    merchantId: process.env.PAYFAST_MERCHANT_ID ?? "",
    merchantKey: process.env.PAYFAST_MERCHANT_KEY ?? "",
    passphrase: process.env.PAYFAST_PASSPHRASE ?? "",
    sandbox,
    skipIpCheck: process.env.PAYFAST_SKIP_IP_CHECK === "true",
  });
}

export type { PaymentProvider } from "./types";
