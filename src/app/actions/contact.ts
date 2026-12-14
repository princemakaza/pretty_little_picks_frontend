"use server";
import { headers } from "next/headers";
import { prisma } from "@/lib/prisma";
import { enquirySchema, type EnquiryInput } from "@/lib/validation";
import { rateLimit } from "@/lib/ratelimit";
import { sendEnquiryNotification } from "@/lib/email";

export type ActionResult =
  { ok: true } | { ok: false; error: string; fieldErrors?: Record<string, string[]> };

export async function submitEnquiry(input: EnquiryInput): Promise<ActionResult> {
  const parsed = enquirySchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: "Please check the form.",
      fieldErrors: parsed.error.flatten().fieldErrors as Record<string, string[]>,
    };
  }
  // Honeypot filled → silently accept
  if (parsed.data.website) return { ok: true };

  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const rl = await rateLimit(`enquiry:${ip}`, 5, 60 * 60_000);
  if (!rl.ok)
    return { ok: false, error: "You've sent a few messages already. Please try again later or WhatsApp us." };

  const { name, email, phone, subject, message } = parsed.data;
  await prisma.enquiry.create({
    data: { name, email, phone: phone || null, subject: subject || null, message },
  });
  await sendEnquiryNotification({
    name,
    email,
    phone: phone || undefined,
    subject: subject || undefined,
    message,
  });
  return { ok: true };
}
