import { z } from "zod";
import { ORDER_STATUSES, PRODUCT_STATUSES, SA_PROVINCES } from "./types";

const saPhone = z
  .string()
  .trim()
  .regex(/^(\+?27|0)\s?\d{2}\s?\d{3}\s?\d{4}$/, "Enter a valid SA number, e.g. 069 576 9233");

export const checkoutDetailsSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name").max(80),
  businessName: z.string().trim().max(80).optional().or(z.literal("")),
  phone: saPhone,
  email: z.email("Please enter a valid email").trim().toLowerCase(),
  addressLine1: z.string().trim().min(3, "Street address is required").max(120),
  addressLine2: z.string().trim().max(120).optional().or(z.literal("")),
  suburb: z.string().trim().max(80).optional().or(z.literal("")),
  city: z.string().trim().min(2, "City / town is required").max(80),
  province: z.enum(SA_PROVINCES, { message: "Choose a province" }),
  postalCode: z
    .string()
    .trim()
    .regex(/^\d{4}$/, "4-digit postal code"),
  notes: z.string().trim().max(500).optional().or(z.literal("")),
  acceptTerms: z.literal(true, { message: "Please accept the terms to continue" }),
});
export type CheckoutDetails = z.infer<typeof checkoutDetailsSchema>;

export const cartLineInputSchema = z.object({
  productId: z.string().min(1),
  variantId: z.string().min(1).nullable(),
  quantity: z.number().int().min(1).max(10000),
});

export const placeOrderSchema = z.object({
  details: checkoutDetailsSchema,
  lines: z.array(cartLineInputSchema).min(1, "Your cart is empty").max(50),
});
export type PlaceOrderInput = z.infer<typeof placeOrderSchema>;

export const enquirySchema = z.object({
  name: z.string().trim().min(2, "Please enter your name").max(80),
  email: z.email("Please enter a valid email").trim(),
  phone: z.string().trim().max(20).optional().or(z.literal("")),
  subject: z.string().trim().max(120).optional().or(z.literal("")),
  message: z.string().trim().min(10, "Tell us a little more (10+ characters)").max(2000),
  // honeypot: real people leave this empty
  website: z.string().max(0).optional().or(z.literal("")),
});
export type EnquiryInput = z.infer<typeof enquirySchema>;

export const trackSchema = z.object({
  number: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^PLP-[A-Z0-9]{6}$/, "Order numbers look like PLP-AB12CD"),
  email: z.email("Enter the email you ordered with").trim().toLowerCase(),
});
export type TrackInput = z.infer<typeof trackSchema>;

export const loginSchema = z.object({
  email: z.email().trim().toLowerCase(),
  password: z.string().min(1).max(200),
});

// ── Admin ──────────────────────────────────────────────────

export const variantInputSchema = z.object({
  id: z.string().optional(),
  name: z.string().trim().min(1, "Name the colourway").max(40),
  colorHex: z.string().regex(/^#[0-9a-fA-F]{6}$/, "Use a hex colour like #EC6A9C"),
  imageUrl: z.string().max(500).optional().or(z.literal("")),
  stock: z.number().int().min(0).max(100000),
});

export const productImageInputSchema = z.object({
  url: z.string().min(1).max(500),
  alt: z.string().max(160),
});

export const productInputSchema = z.object({
  name: z.string().trim().min(2).max(80),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Lowercase letters, numbers and dashes only"),
  shortDescription: z.string().trim().min(5).max(200),
  description: z.string().trim().min(10).max(4000),
  priceRands: z.number().min(0.01, "Price must be more than R0").max(100000),
  moq: z.number().int().min(1).max(1000),
  inside: z.array(z.object({ value: z.string().trim().min(1).max(60) })).max(20),
  categoryId: z.string().optional().or(z.literal("")),
  featured: z.boolean(),
  status: z.enum(PRODUCT_STATUSES),
  stock: z.number().int().min(0).max(100000),
  seoTitle: z.string().trim().max(70).optional().or(z.literal("")),
  seoDescription: z.string().trim().max(170).optional().or(z.literal("")),
  images: z.array(productImageInputSchema).max(12),
  variants: z.array(variantInputSchema).max(20),
});
export type ProductInput = z.infer<typeof productInputSchema>;

export const orderStatusUpdateSchema = z
  .object({
    orderId: z.string().min(1),
    status: z.enum(ORDER_STATUSES),
    courierName: z.string().trim().max(60).optional().or(z.literal("")),
    trackingNumber: z.string().trim().max(80).optional().or(z.literal("")),
    notifyCustomer: z.boolean(),
  })
  .refine((v) => v.status !== "SHIPPED" || (v.courierName && v.trackingNumber), {
    message: "Add the courier name and tracking number when marking as shipped",
    path: ["trackingNumber"],
  });
export type OrderStatusUpdate = z.infer<typeof orderStatusUpdateSchema>;
