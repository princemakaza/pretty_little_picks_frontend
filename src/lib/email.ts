import "server-only";
import { Resend } from "resend";
import { formatZAR } from "./money";
import { siteUrl } from "./site";
import { ORDER_STATUS_LABEL, type OrderStatus } from "./types";

type Mail = { to: string; subject: string; html: string; replyTo?: string };

async function send(mail: Mail) {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM ?? "Pretty Little Picks <onboarding@resend.dev>";
  if (!key) {
    console.info(
      `\n[email:dev] To: ${mail.to}\nSubject: ${mail.subject}\n(set RESEND_API_KEY to send real email)\n`,
    );
    return;
  }
  try {
    const resend = new Resend(key);
    const { error } = await resend.emails.send({ from, ...mail });
    if (error) console.error("[email] send failed", error);
  } catch (e) {
    console.error("[email] send threw", e);
  }
}

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

function layout(title: string, body: string) {
  return `<!doctype html><html><body style="margin:0;background:#FFF8FB;font-family:Nunito,Arial,sans-serif;color:#3B2340">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:32px 16px">
  <table role="presentation" width="560" cellpadding="0" cellspacing="0" style="max-width:560px;background:#fff;border-radius:20px;border:1px solid #E8DDE8">
  <tr><td style="padding:28px 28px 8px;text-align:center">
    <div style="font-family:Georgia,serif;font-style:italic;font-size:30px;color:#C93A76">Pretty</div>
    <div style="font-family:Georgia,serif;font-style:italic;font-weight:bold;font-size:22px;color:#8E4C9B">Little Picks</div>
  </td></tr>
  <tr><td style="padding:8px 28px 28px"><h1 style="font-family:Georgia,serif;font-size:22px;color:#3B2340">${esc(title)}</h1>${body}</td></tr>
  <tr><td style="padding:16px 28px;background:#FDD9C7;border-radius:0 0 20px 20px;font-size:13px;text-align:center">Small beginnings. Big possibilities. ✦</td></tr>
  </table></td></tr></table></body></html>`;
}

type OrderForMail = {
  number: string;
  name: string;
  email: string;
  phone: string;
  businessName: string | null;
  subtotalCents: number;
  deliveryCents: number;
  totalCents: number;
  addressLine1: string;
  addressLine2: string | null;
  suburb: string | null;
  city: string;
  province: string;
  postalCode: string;
  courierName?: string | null;
  trackingNumber?: string | null;
  items: { productName: string; variantName: string | null; quantity: number; lineTotalCents: number }[];
};

function itemsTable(o: OrderForMail) {
  const rows = o.items
    .map(
      (i) =>
        `<tr><td style="padding:6px 0">${esc(i.productName)}${i.variantName ? ` (${esc(i.variantName)})` : ""} × ${i.quantity}</td><td align="right">${formatZAR(i.lineTotalCents)}</td></tr>`,
    )
    .join("");
  return `<table width="100%" style="font-size:14px;border-collapse:collapse">${rows}
  <tr><td style="padding-top:10px;border-top:1px solid #E8DDE8">Subtotal</td><td align="right" style="padding-top:10px;border-top:1px solid #E8DDE8">${formatZAR(o.subtotalCents)}</td></tr>
  <tr><td>Delivery</td><td align="right">${o.deliveryCents ? formatZAR(o.deliveryCents) : "Free"}</td></tr>
  <tr><td><strong>Total</strong></td><td align="right"><strong>${formatZAR(o.totalCents)}</strong></td></tr></table>`;
}

export async function sendOrderPaidEmails(o: OrderForMail) {
  const track = siteUrl(`/track?number=${encodeURIComponent(o.number)}`);
  await send({
    to: o.email,
    subject: `Thank you! Order ${o.number} is confirmed ✦`,
    html: layout(
      `Thank you, ${o.name.split(" ")[0]}!`,
      `<p>We've received your payment for order <strong>${o.number}</strong>. We're packing your pamper packs with love and will let you know when they're on their way.</p>
      ${itemsTable(o)}
      <p style="margin-top:20px"><a href="${track}" style="background:#C93A76;color:#fff;padding:12px 20px;border-radius:999px;text-decoration:none">Track my order</a></p>`,
    ),
  });
  const owner = process.env.OWNER_EMAIL;
  if (owner) {
    await send({
      to: owner,
      replyTo: o.email,
      subject: `New paid order ${o.number}: ${formatZAR(o.totalCents)}`,
      html: layout(
        `New order ${o.number}`,
        `<p><strong>${esc(o.name)}</strong>${o.businessName ? ` (${esc(o.businessName)})` : ""}<br/>${esc(o.phone)} · ${esc(o.email)}</p>
        <p>${esc(o.addressLine1)}${o.addressLine2 ? `, ${esc(o.addressLine2)}` : ""}<br/>${o.suburb ? `${esc(o.suburb)}, ` : ""}${esc(o.city)}, ${esc(o.province)}, ${esc(o.postalCode)}</p>
        ${itemsTable(o)}
        <p><a href="${siteUrl("/admin/orders")}">Open the admin</a></p>`,
      ),
    });
  }
}

export async function sendOrderStatusEmail(o: OrderForMail, status: OrderStatus) {
  const extra =
    status === "SHIPPED" && o.trackingNumber
      ? `<p>Courier: <strong>${esc(o.courierName ?? "")}</strong><br/>Tracking number: <strong>${esc(o.trackingNumber)}</strong></p>`
      : "";
  const messages: Partial<Record<OrderStatus, string>> = {
    PAID: "Your payment has been received.",
    PACKING: "We're busy packing your pamper packs ✦",
    SHIPPED: "Your order is on its way!",
    DELIVERED: "Your order has been delivered. Happy reselling!",
    CANCELLED: "Your order has been cancelled. If this is unexpected, please WhatsApp us.",
    REFUNDED: "Your order has been refunded.",
  };
  await send({
    to: o.email,
    subject: `Order ${o.number}: ${ORDER_STATUS_LABEL[status]}`,
    html: layout(
      ORDER_STATUS_LABEL[status],
      `<p>${messages[status] ?? "Your order has been updated."}</p>${extra}
      <p><a href="${siteUrl(`/track?number=${encodeURIComponent(o.number)}`)}" style="color:#C93A76">Track order ${o.number}</a></p>`,
    ),
  });
}

export async function sendEnquiryNotification(e: {
  name: string;
  email: string;
  phone?: string;
  subject?: string;
  message: string;
}) {
  const owner = process.env.OWNER_EMAIL;
  if (!owner) return;
  await send({
    to: owner,
    replyTo: e.email,
    subject: `New enquiry from ${e.name}${e.subject ? `: ${e.subject}` : ""}`,
    html: layout(
      "New website enquiry",
      `<p><strong>${esc(e.name)}</strong> · ${esc(e.email)}${e.phone ? ` · ${esc(e.phone)}` : ""}</p><p style="white-space:pre-wrap">${esc(e.message)}</p>`,
    ),
  });
}
