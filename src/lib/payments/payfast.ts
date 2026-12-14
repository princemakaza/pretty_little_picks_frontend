import { createHash } from "node:crypto";
import { promises as dns } from "node:dns";
import { centsToDecimalString } from "../money";
import type { NotificationResult, PaymentOrder, PaymentProvider, PaymentStart, PaymentUrls } from "./types";

export type PayFastConfig = {
  merchantId: string;
  merchantKey: string;
  passphrase: string;
  sandbox: boolean;
  skipIpCheck?: boolean;
};

const VALID_HOSTS = ["www.payfast.co.za", "sandbox.payfast.co.za", "w1w.payfast.co.za", "w2w.payfast.co.za"];

/** PHP-style urlencode (what PayFast uses): spaces → "+", uppercase hex */
export function pfEncode(value: string): string {
  return encodeURIComponent(value.trim())
    .replace(/%20/g, "+")
    .replace(/[!'()*~]/g, (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`);
}

/** Build "k=v&k=v" in the given order, skipping empty values and the signature itself */
export function pfParamString(data: Record<string, string>): string {
  return Object.entries(data)
    .filter(([k, v]) => k !== "signature" && v !== undefined && v !== null && `${v}` !== "")
    .map(([k, v]) => `${k}=${pfEncode(`${v}`)}`)
    .join("&");
}

export function pfSignature(data: Record<string, string>, passphrase?: string): string {
  let str = pfParamString(data);
  if (passphrase) str += `&passphrase=${pfEncode(passphrase)}`;
  return createHash("md5").update(str).digest("hex");
}

export function pfHost(sandbox: boolean): string {
  return sandbox ? "https://sandbox.payfast.co.za" : "https://www.payfast.co.za";
}

/** IPv4 addresses for a host: node:dns, falling back to DNS-over-HTTPS (e.g. on Cloudflare Workers). */
async function resolveA(host: string): Promise<string[]> {
  try {
    return await dns.resolve4(host);
  } catch {
    try {
      const res = await fetch(
        `https://cloudflare-dns.com/dns-query?name=${encodeURIComponent(host)}&type=A`,
        {
          headers: { accept: "application/dns-json" },
        },
      );
      const json = (await res.json()) as { Answer?: { type: number; data: string }[] };
      return (json.Answer ?? []).filter((a) => a.type === 1).map((a) => a.data);
    } catch {
      return []; // ignore DNS failure for one host
    }
  }
}

async function validIps(): Promise<Set<string>> {
  const ips = new Set<string>();
  await Promise.all(
    VALID_HOSTS.map(async (h) => {
      for (const ip of await resolveA(h)) ips.add(ip);
    }),
  );
  return ips;
}

export class PayFastProvider implements PaymentProvider {
  readonly id = "payfast";
  readonly label = "PayFast";
  constructor(private cfg: PayFastConfig) {}

  async createPayment(order: PaymentOrder, urls: PaymentUrls): Promise<PaymentStart> {
    const [first, ...rest] = order.name.trim().split(/\s+/);
    // Field order matters for the signature: follow PayFast's documented order.
    const fields: Record<string, string> = {
      merchant_id: this.cfg.merchantId,
      merchant_key: this.cfg.merchantKey,
      return_url: urls.returnUrl,
      cancel_url: urls.cancelUrl,
      notify_url: urls.notifyUrl,
      name_first: first ?? "",
      name_last: rest.join(" "),
      email_address: order.email,
      m_payment_id: order.number,
      amount: centsToDecimalString(order.totalCents),
      item_name: `Pretty Little Picks order ${order.number}`.slice(0, 100),
      item_description: order.itemSummary.slice(0, 255),
      custom_str1: order.id,
    };
    for (const k of Object.keys(fields)) if (fields[k] === "") delete fields[k];
    fields.signature = pfSignature(fields, this.cfg.passphrase || undefined);
    return { kind: "form", method: "POST", action: `${pfHost(this.cfg.sandbox)}/eng/process`, fields };
  }

  async verifyNotification(
    rawBody: string,
    meta: { sourceIp: string | null },
    lookupAmountCents: (orderNumber: string) => Promise<number | null>,
  ): Promise<NotificationResult> {
    // Keep the exact field order PayFast posted, the signature depends on it.
    const params = new URLSearchParams(rawBody);
    const data: Record<string, string> = {};
    for (const [k, v] of params) data[k] = v;

    // 1. Signature
    const expectedSig = pfSignature(data, this.cfg.passphrase || undefined);
    if (!data.signature || data.signature !== expectedSig)
      return { ok: false, reason: "bad-signature", raw: data };

    // 2. Merchant
    if (data.merchant_id !== this.cfg.merchantId) return { ok: false, reason: "wrong-merchant", raw: data };

    // 3. Source IP is a PayFast host
    if (!this.cfg.skipIpCheck) {
      const ip = (meta.sourceIp ?? "").replace(/^::ffff:/, "");
      const ips = await validIps();
      if (!ip || !ips.has(ip)) return { ok: false, reason: `invalid-source-ip:${ip}`, raw: data };
    }

    // 4. Amount matches our order
    const orderNumber = data.m_payment_id ?? "";
    const expectedCents = await lookupAmountCents(orderNumber);
    if (expectedCents == null) return { ok: false, reason: "unknown-order", raw: data };
    const grossCents = Math.round(parseFloat(data.amount_gross ?? "0") * 100);
    if (Math.abs(grossCents - expectedCents) > 1) return { ok: false, reason: "amount-mismatch", raw: data };

    // 5. Server confirmation with PayFast
    try {
      const res = await fetch(`${pfHost(this.cfg.sandbox)}/eng/query/validate`, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: pfParamString(data),
        cache: "no-store",
      });
      const text = (await res.text()).trim();
      if (text !== "VALID") return { ok: false, reason: `validate:${text.slice(0, 40)}`, raw: data };
    } catch (e) {
      return { ok: false, reason: `validate-error:${(e as Error).message}`, raw: data };
    }

    return {
      ok: true,
      orderNumber,
      paid: data.payment_status === "COMPLETE",
      amountCents: grossCents,
      reference: data.pf_payment_id ?? "",
      providerStatus: data.payment_status ?? "UNKNOWN",
      raw: data,
    };
  }
}
