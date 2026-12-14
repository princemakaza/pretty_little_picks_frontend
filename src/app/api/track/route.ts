import { NextResponse, type NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { trackSchema } from "@/lib/validation";
import { rateLimit } from "@/lib/ratelimit";

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const rl = await rateLimit(`track:${ip}`, 20, 15 * 60_000);
  if (!rl.ok) return NextResponse.json({ error: "Too many requests" }, { status: 429 });

  const parsed = trackSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid input" }, { status: 400 });

  const order = await prisma.order.findUnique({
    where: { number: parsed.data.number },
    include: { items: { select: { productName: true, variantName: true, quantity: true } } },
  });
  // Same 404 for wrong number or wrong email, so order numbers can't be probed
  if (!order || order.email.toLowerCase() !== parsed.data.email) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  return NextResponse.json({
    number: order.number,
    status: order.status,
    createdAt: order.createdAt.toISOString(),
    paidAt: order.paidAt?.toISOString() ?? null,
    courierName: order.courierName,
    trackingNumber: order.trackingNumber,
    totalCents: order.totalCents,
    items: order.items,
  });
}
