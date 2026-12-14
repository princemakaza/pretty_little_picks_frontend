import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import { PayFastProvider, pfEncode, pfParamString, pfSignature } from "@/lib/payments/payfast";

const md5 = (s: string) => createHash("md5").update(s).digest("hex");

describe("PayFast signature", () => {
  it("encodes like PHP urlencode (spaces → +, uppercase hex)", () => {
    expect(pfEncode("Hello World")).toBe("Hello+World");
    expect(pfEncode("a&b=c/d")).toBe("a%26b%3Dc%2Fd");
    expect(pfEncode("it's (great)!")).toBe("it%27s+%28great%29%21");
    expect(pfEncode("  trimmed ")).toBe("trimmed");
  });

  it("skips empty values and the signature field, keeps insertion order", () => {
    expect(pfParamString({ b: "2", a: "1", empty: "", signature: "x" })).toBe("b=2&a=1");
  });

  it("matches a hand-computed MD5 with passphrase", () => {
    const data = {
      merchant_id: "10000100",
      merchant_key: "46f0cd694581a",
      amount: "180.00",
      item_name: "Test Order",
    };
    const expected = md5(
      "merchant_id=10000100&merchant_key=46f0cd694581a&amount=180.00&item_name=Test+Order&passphrase=jt7NOE43FZPn",
    );
    expect(pfSignature(data, "jt7NOE43FZPn")).toBe(expected);
  });

  it("omits passphrase when not set", () => {
    expect(pfSignature({ a: "1" })).toBe(md5("a=1"));
  });

  it("createPayment returns a signed form post to the sandbox", async () => {
    const pf = new PayFastProvider({
      merchantId: "10000100",
      merchantKey: "46f0cd694581a",
      passphrase: "jt7NOE43FZPn",
      sandbox: true,
    });
    const start = await pf.createPayment(
      {
        id: "o1",
        number: "PLP-ABC123",
        totalCents: 27900,
        name: "Thandi Mokoena",
        email: "t@example.com",
        phone: "0695769233",
        itemSummary: "6x Normal Tissue Pack",
      },
      { returnUrl: "https://x.test/ok", cancelUrl: "https://x.test/no", notifyUrl: "https://x.test/itn" },
    );
    expect(start.kind).toBe("form");
    if (start.kind !== "form") return;
    expect(start.action).toBe("https://sandbox.payfast.co.za/eng/process");
    expect(start.fields.amount).toBe("279.00");
    expect(start.fields.name_first).toBe("Thandi");
    const { signature, ...rest } = start.fields;
    expect(signature).toBe(pfSignature(rest, "jt7NOE43FZPn"));
  });

  it("rejects an ITN with a tampered signature before any network call", async () => {
    const pf = new PayFastProvider({
      merchantId: "10000100",
      merchantKey: "k",
      passphrase: "p",
      sandbox: true,
      skipIpCheck: true,
    });
    const body = new URLSearchParams({
      m_payment_id: "PLP-ABC123",
      amount_gross: "279.00",
      payment_status: "COMPLETE",
      merchant_id: "10000100",
      signature: "deadbeef",
    }).toString();
    const r = await pf.verifyNotification(body, { sourceIp: null }, async () => 27900);
    expect(r).toMatchObject({ ok: false, reason: "bad-signature" });
  });

  it("rejects an ITN whose amount doesn't match the order", async () => {
    const pf = new PayFastProvider({
      merchantId: "10000100",
      merchantKey: "k",
      passphrase: "p",
      sandbox: true,
      skipIpCheck: true,
    });
    const data: Record<string, string> = {
      m_payment_id: "PLP-ABC123",
      pf_payment_id: "1",
      payment_status: "COMPLETE",
      amount_gross: "10.00",
      merchant_id: "10000100",
    };
    data.signature = pfSignature(data, "p");
    const r = await pf.verifyNotification(
      new URLSearchParams(data).toString(),
      { sourceIp: null },
      async () => 27900,
    );
    expect(r).toMatchObject({ ok: false, reason: "amount-mismatch" });
  });
});
