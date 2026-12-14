import "server-only";
import { randomInt } from "node:crypto";
import { prisma } from "./prisma";
import { getSettings } from "./settings";
import { deliveryFeeCents, findMoqIssues, isPurchasable, subtotalCents, effectiveStatus } from "./pricing";
import { totalStock } from "./products";
import { sendOrderPaidEmails } from "./email";
import type { CheckoutDetails } from "./validation";

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // no 0/O/1/I confusion

export function newOrderNumber(): string {
  let s = "";
  for (let i = 0; i < 6; i++) s += ALPHABET[randomInt(ALPHABET.length)];
  return `PLP-${s}`;
}

export class CheckoutError extends Error {}

type LineInput = { productId: string; variantId: string | null; quantity: number };

/**
 * Re-price the cart from the database. Never trusts client prices.
 * Throws CheckoutError with a friendly message on any problem.
 */
export async function priceCart(lines: LineInput[]) {
  const settings = await getSettings();
  const ids = [...new Set(lines.map((l) => l.productId))];
  const products = await prisma.product.findMany({
    where: { id: { in: ids } },
    include: { variants: true, images: { orderBy: [{ isCover: "desc" }, { position: "asc" }], take: 1 } },
  });

  const priced = lines.map((l) => {
    const p = products.find((x) => x.id === l.productId);
    if (!p)
      throw new CheckoutError("One of the packs in your cart is no longer available. Please remove it.");
    const status = effectiveStatus(p.status, totalStock(p), settings.lowStockThreshold);
    if (!isPurchasable(status))
      throw new CheckoutError(
        `Sorry, ${p.name} is currently ${status === "COMING_SOON" ? "coming soon" : "out of stock"}.`,
      );

    let variantName: string | null = null;
    let available = p.stock;
    let imageUrl = p.images[0]?.url ?? null;
    if (p.variants.length) {
      const v = p.variants.find((x) => x.id === l.variantId);
      if (!v) throw new CheckoutError(`Please choose a colourway for ${p.name}.`);
      variantName = v.name;
      available = v.stock;
      imageUrl = v.imageUrl ?? imageUrl;
    } else if (l.variantId) {
      throw new CheckoutError(`${p.name} doesn't come in colourways. Please re-add it to your cart.`);
    }
    if (l.quantity > available)
      throw new CheckoutError(
        `Only ${available} × ${p.name}${variantName ? ` (${variantName})` : ""} left in stock. Please lower the quantity.`,
      );

    return {
      productId: p.id,
      variantId: p.variants.length ? l.variantId : null,
      productName: p.name,
      variantName,
      imageUrl,
      moq: p.moq,
      quantity: l.quantity,
      unitPriceCents: p.priceCents,
      lineTotalCents: p.priceCents * l.quantity,
    };
  });

  const issues = findMoqIssues(priced.map((p) => ({ ...p, name: p.productName })));
  if (issues.length) {
    const i = issues[0];
    throw new CheckoutError(`${i.name} has a minimum order of ${i.moq} packs (you have ${i.quantity}).`);
  }

  const subtotal = subtotalCents(priced);
  const delivery = deliveryFeeCents(subtotal, {
    flatRateCents: settings.deliveryFeeCents,
    freeThresholdCents: settings.freeDeliveryThresholdCents,
  });
  return {
    items: priced,
    subtotalCents: subtotal,
    deliveryCents: delivery,
    totalCents: subtotal + delivery,
    settings,
  };
}

export async function createPendingOrder(details: CheckoutDetails, lines: LineInput[]) {
  const priced = await priceCart(lines);
  const customer = await prisma.customer.upsert({
    where: { email: details.email },
    update: { name: details.name, phone: details.phone, businessName: details.businessName || null },
    create: {
      email: details.email,
      name: details.name,
      phone: details.phone,
      businessName: details.businessName || null,
    },
  });

  for (let attempt = 0; attempt < 5; attempt++) {
    try {
      return await prisma.order.create({
        data: {
          number: newOrderNumber(),
          customerId: customer.id,
          name: details.name,
          businessName: details.businessName || null,
          email: details.email,
          phone: details.phone,
          addressLine1: details.addressLine1,
          addressLine2: details.addressLine2 || null,
          suburb: details.suburb || null,
          city: details.city,
          province: details.province,
          postalCode: details.postalCode,
          notes: details.notes || null,
          subtotalCents: priced.subtotalCents,
          deliveryCents: priced.deliveryCents,
          totalCents: priced.totalCents,
          paymentMethod: "payfast",
          items: {
            create: priced.items.map(({ moq: _moq, ...i }) => i),
          },
        },
        include: { items: true },
      });
    } catch (e) {
      // retry on order-number collision
      if ((e as { code?: string }).code !== "P2002") throw e;
    }
  }
  throw new Error("Could not allocate an order number");
}

/**
 * Mark an order paid exactly once (idempotent): only flips PENDING_PAYMENT → PAID,
 * records the payment and deducts stock in one transaction.
 * Returns true if this call did the work.
 */
export async function markOrderPaid(
  orderNumber: string,
  payment: { provider: string; reference: string | null; amountCents: number; status: string; raw: object },
): Promise<boolean> {
  const done = await prisma.$transaction(async (tx) => {
    const order = await tx.order.findUnique({ where: { number: orderNumber }, include: { items: true } });
    if (!order) return false;

    if (payment.reference) {
      const dup = await tx.payment.findUnique({ where: { reference: payment.reference } });
      if (dup) return false;
    }
    await tx.payment.create({
      data: {
        orderId: order.id,
        provider: payment.provider,
        reference: payment.reference,
        amountCents: payment.amountCents,
        status: payment.status,
        raw: payment.raw,
      },
    });

    const flipped = await tx.order.updateMany({
      where: { id: order.id, status: "PENDING_PAYMENT" },
      data: { status: "PAID", paidAt: new Date() },
    });
    if (flipped.count === 0) return false;

    await deductStock(tx, order.id);
    return true;
  });

  if (done) {
    const order = await prisma.order.findUnique({ where: { number: orderNumber }, include: { items: true } });
    if (order) await sendOrderPaidEmails(order);
  }
  return done;
}

type Tx = Parameters<Parameters<typeof prisma.$transaction>[0]>[0];

/** Deduct stock for an order once (guarded by order.stockDeducted). */
export async function deductStock(tx: Tx, orderId: string) {
  const guard = await tx.order.updateMany({
    where: { id: orderId, stockDeducted: false },
    data: { stockDeducted: true },
  });
  if (guard.count === 0) return;
  const items = await tx.orderItem.findMany({ where: { orderId } });
  for (const i of items) {
    if (i.variantId) {
      await tx.variant.updateMany({ where: { id: i.variantId }, data: { stock: { decrement: i.quantity } } });
      await tx.variant.updateMany({ where: { id: i.variantId, stock: { lt: 0 } }, data: { stock: 0 } });
    } else if (i.productId) {
      await tx.product.updateMany({ where: { id: i.productId }, data: { stock: { decrement: i.quantity } } });
      await tx.product.updateMany({ where: { id: i.productId, stock: { lt: 0 } }, data: { stock: 0 } });
    }
  }
}

/** Put stock back (cancel / refund after payment) */
export async function restoreStock(tx: Tx, orderId: string) {
  const guard = await tx.order.updateMany({
    where: { id: orderId, stockDeducted: true },
    data: { stockDeducted: false },
  });
  if (guard.count === 0) return;
  const items = await tx.orderItem.findMany({ where: { orderId } });
  for (const i of items) {
    if (i.variantId)
      await tx.variant.updateMany({ where: { id: i.variantId }, data: { stock: { increment: i.quantity } } });
    else if (i.productId)
      await tx.product.updateMany({ where: { id: i.productId }, data: { stock: { increment: i.quantity } } });
  }
}
