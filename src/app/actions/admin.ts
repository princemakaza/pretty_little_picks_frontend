"use server";
import { revalidatePath } from "next/cache";
import { AuthError } from "next-auth";
import { signIn, signOut, requireAdmin } from "@/auth";
import { prisma } from "@/lib/prisma";
import {
  productInputSchema,
  orderStatusUpdateSchema,
  type ProductInput,
  type OrderStatusUpdate,
} from "@/lib/validation";
import { saveSettings } from "@/lib/settings";
import { settingsSchema, type SiteSettings } from "@/lib/settings-schema";
import { PRODUCT_STATUSES, type ProductStatus } from "@/lib/types";
import { deductStock, restoreStock } from "@/lib/orders";
import { sendOrderStatusEmail } from "@/lib/email";

type Result<T = undefined> = { ok: true; data?: T } | { ok: false; error: string };

function revalidateShop(slug?: string) {
  revalidatePath("/", "layout");
  revalidatePath("/shop");
  if (slug) revalidatePath(`/shop/${slug}`);
}

// ── Auth ────────────────────────────────────────────────────

export async function loginAction(
  _: unknown,
  formData: FormData,
): Promise<{ error: string; email: string } | undefined> {
  const email = String(formData.get("email") ?? "");
  const next = String(formData.get("next") || "/admin");
  try {
    await signIn("credentials", {
      email: formData.get("email"),
      password: formData.get("password"),
      redirectTo: next.startsWith("/admin") ? next : "/admin",
    });
  } catch (e) {
    if (e instanceof AuthError) {
      const code = (e as AuthError & { code?: string }).code;
      if (code === "rate_limited")
        return { error: "Too many attempts. Please wait 15 minutes and try again.", email };
      return { error: "That email and password don't match. Please try again.", email };
    }
    throw e; // redirect
  }
}

export async function logoutAction() {
  await signOut({ redirectTo: "/admin/login" });
}

// ── Products ────────────────────────────────────────────────

export async function saveProduct(id: string | null, input: ProductInput): Promise<Result<{ id: string }>> {
  await requireAdmin();
  const parsed = productInputSchema.safeParse(input);
  if (!parsed.success)
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Please check the form" };
  const d = parsed.data;

  const clash = await prisma.product.findFirst({ where: { slug: d.slug, NOT: id ? { id } : undefined } });
  if (clash) return { ok: false, error: `The URL slug "${d.slug}" is already used by ${clash.name}` };

  const base = {
    name: d.name,
    slug: d.slug,
    shortDescription: d.shortDescription,
    description: d.description,
    priceCents: Math.round(d.priceRands * 100),
    moq: d.moq,
    inside: d.inside.map((i) => i.value),
    categoryId: d.categoryId || null,
    featured: d.featured,
    status: d.status,
    stock: d.stock,
    seoTitle: d.seoTitle || null,
    seoDescription: d.seoDescription || null,
  };
  const images = d.images.map((img, i) => ({ url: img.url, alt: img.alt, position: i, isCover: i === 0 }));

  const saved = await prisma.$transaction(async (tx) => {
    const product = id
      ? await tx.product.update({ where: { id }, data: base })
      : await tx.product.create({ data: { ...base, position: await tx.product.count() } });

    await tx.productImage.deleteMany({ where: { productId: product.id } });
    if (images.length)
      await tx.productImage.createMany({ data: images.map((i) => ({ ...i, productId: product.id })) });

    // Variants: update existing, create new, delete removed (order history keeps its snapshot)
    const keep = d.variants.filter((v) => v.id).map((v) => v.id!);
    await tx.variant.deleteMany({ where: { productId: product.id, id: { notIn: keep } } });
    for (const [i, v] of d.variants.entries()) {
      const data = {
        name: v.name,
        colorHex: v.colorHex,
        imageUrl: v.imageUrl || null,
        stock: v.stock,
        position: i,
      };
      if (v.id) await tx.variant.updateMany({ where: { id: v.id, productId: product.id }, data });
      else await tx.variant.create({ data: { ...data, productId: product.id } });
    }
    return product;
  });

  revalidateShop(saved.slug);
  revalidatePath("/admin/products");
  return { ok: true, data: { id: saved.id } };
}

export async function setProductStatus(id: string, status: ProductStatus): Promise<Result> {
  await requireAdmin();
  if (!PRODUCT_STATUSES.includes(status)) return { ok: false, error: "Invalid status" };
  const p = await prisma.product.update({ where: { id }, data: { status } });
  revalidateShop(p.slug);
  revalidatePath("/admin/products");
  return { ok: true };
}

export async function setProductStock(id: string, stock: number): Promise<Result> {
  await requireAdmin();
  if (!Number.isInteger(stock) || stock < 0) return { ok: false, error: "Stock must be 0 or more" };
  const p = await prisma.product.update({ where: { id }, data: { stock } });
  revalidateShop(p.slug);
  return { ok: true };
}

export async function setVariantStock(id: string, stock: number): Promise<Result> {
  await requireAdmin();
  if (!Number.isInteger(stock) || stock < 0) return { ok: false, error: "Stock must be 0 or more" };
  const v = await prisma.variant.update({ where: { id }, data: { stock }, include: { product: true } });
  revalidateShop(v.product.slug);
  return { ok: true };
}

export async function duplicateProduct(id: string): Promise<Result<{ id: string }>> {
  await requireAdmin();
  const p = await prisma.product.findUnique({ where: { id }, include: { images: true, variants: true } });
  if (!p) return { ok: false, error: "Product not found" };
  let slug = `${p.slug}-copy`;
  for (let n = 2; await prisma.product.findUnique({ where: { slug } }); n++) slug = `${p.slug}-copy-${n}`;
  const copy = await prisma.product.create({
    data: {
      name: `${p.name} (copy)`,
      slug,
      shortDescription: p.shortDescription,
      description: p.description,
      priceCents: p.priceCents,
      moq: p.moq,
      inside: p.inside,
      categoryId: p.categoryId,
      featured: false,
      status: "HIDDEN",
      stock: p.stock,
      seoTitle: p.seoTitle,
      seoDescription: p.seoDescription,
      position: p.position + 1,
      images: {
        create: p.images.map(({ url, alt, position, isCover }) => ({ url, alt, position, isCover })),
      },
      variants: {
        create: p.variants.map(({ name, colorHex, imageUrl, stock, position }) => ({
          name,
          colorHex,
          imageUrl,
          stock,
          position,
        })),
      },
    },
  });
  revalidatePath("/admin/products");
  return { ok: true, data: { id: copy.id } };
}

export async function deleteProduct(id: string): Promise<Result> {
  await requireAdmin();
  const p = await prisma.product.delete({ where: { id } });
  revalidateShop(p.slug);
  revalidatePath("/admin/products");
  return { ok: true };
}

// ── Orders ──────────────────────────────────────────────────

export async function updateOrderStatus(input: OrderStatusUpdate): Promise<Result> {
  await requireAdmin();
  const parsed = orderStatusUpdateSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid update" };
  const { orderId, status, courierName, trackingNumber, notifyCustomer } = parsed.data;

  const order = await prisma.$transaction(async (tx) => {
    const current = await tx.order.findUniqueOrThrow({ where: { id: orderId } });
    const updated = await tx.order.update({
      where: { id: orderId },
      data: {
        status,
        courierName: courierName || current.courierName,
        trackingNumber: trackingNumber || current.trackingNumber,
        paidAt: status === "PAID" && !current.paidAt ? new Date() : current.paidAt,
      },
      include: { items: true },
    });
    // Manual "paid" (e.g. WhatsApp / EFT orders) deducts stock once; cancel/refund puts it back.
    if (["PAID", "PACKING", "SHIPPED", "DELIVERED"].includes(status)) await deductStock(tx, orderId);
    if (status === "CANCELLED" || status === "REFUNDED") await restoreStock(tx, orderId);
    return updated;
  });

  if (notifyCustomer && status !== "PENDING_PAYMENT") await sendOrderStatusEmail(order, status);
  revalidatePath(`/admin/orders/${orderId}`);
  revalidatePath("/admin/orders");
  revalidateShop();
  return { ok: true };
}

// ── Enquiries ───────────────────────────────────────────────

export async function setEnquiryRead(id: string, read: boolean): Promise<Result> {
  await requireAdmin();
  await prisma.enquiry.update({ where: { id }, data: { read } });
  revalidatePath("/admin/enquiries");
  return { ok: true };
}

export async function deleteEnquiry(id: string): Promise<Result> {
  await requireAdmin();
  await prisma.enquiry.delete({ where: { id } });
  revalidatePath("/admin/enquiries");
  return { ok: true };
}

// ── Settings ────────────────────────────────────────────────

export async function updateSettings(values: SiteSettings): Promise<Result> {
  await requireAdmin();
  const parsed = settingsSchema.safeParse(values);
  if (!parsed.success)
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Please check the settings" };
  await saveSettings(parsed.data);
  revalidatePath("/", "layout");
  return { ok: true };
}
