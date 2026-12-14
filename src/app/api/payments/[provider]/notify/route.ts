import { NextResponse, type NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { getPaymentProvider } from "@/lib/payments";
import { getSettings } from "@/lib/settings";
import { markOrderPaid } from "@/lib/orders";

/**
 * Payment gateway server-to-server notification (PayFast ITN).
 * Always answers 200 quickly so PayFast doesn't retry forever; problems are logged.
 */
export async function POST(req: NextRequest, { params }: { params: Promise<{ provider: string }> }) {
  const { provider: providerId } = await params;
  const settings = await getSettings();
  const provider = getPaymentProvider({ forceSandbox: settings.payfastMode === "sandbox" });
  if (provider.id !== providerId) return new NextResponse("Unknown provider", { status: 404 });

  const rawBody = await req.text();
  const sourceIp = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip");

  const result = await provider.verifyNotification(rawBody, { sourceIp }, async (orderNumber) => {
    const o = await prisma.order.findUnique({ where: { number: orderNumber }, select: { totalCents: true } });
    return o?.totalCents ?? null;
  });

  if (!result.ok) {
    console.warn(`[itn] rejected: ${result.reason}`, result.raw?.m_payment_id ?? "");
    return new NextResponse("OK", { status: 200 });
  }

  if (result.paid) {
    const processed = await markOrderPaid(result.orderNumber, {
      provider: provider.id,
      reference: result.reference || null,
      amountCents: result.amountCents,
      status: result.providerStatus,
      raw: result.raw,
    });
    console.info(`[itn] ${result.orderNumber} ${processed ? "marked PAID" : "already processed"}`);
  } else {
    // Record non-complete notifications (e.g. CANCELLED) for the audit trail
    const order = await prisma.order.findUnique({
      where: { number: result.orderNumber },
      select: { id: true },
    });
    if (order) {
      await prisma.payment
        .create({
          data: {
            orderId: order.id,
            provider: provider.id,
            reference: null,
            amountCents: result.amountCents,
            status: result.providerStatus,
            raw: result.raw,
          },
        })
        .catch(() => undefined);
    }
  }
  return new NextResponse("OK", { status: 200 });
}
