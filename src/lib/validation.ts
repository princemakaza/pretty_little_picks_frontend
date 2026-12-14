import { z } from "zod";
import { SA_PROVINCES } from "./types";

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

export const enquirySchema = z.object({
  name: z.string().trim().min(2, "Please enter your name").max(80),
  phone: z.string().trim().max(20).optional().or(z.literal("")),
  subject: z.string().trim().max(120).optional().or(z.literal("")),
  message: z.string().trim().min(10, "Tell us a little more (10+ characters)").max(2000),
});
export type EnquiryInput = z.infer<typeof enquirySchema>;
