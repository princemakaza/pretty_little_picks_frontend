import type { Metadata } from "next";
import { LegalPage } from "@/components/common/LegalPage";

export const metadata: Metadata = { title: "Returns policy", alternates: { canonical: "/returns" } };

export default function ReturnsPage() {
  return (
    <LegalPage
      title="Returns policy"
      updated="14 December 2026"
      sections={[
        {
          h: "Damaged or missing items",
          p: [
            "If a pack arrives damaged, or an item is missing, please WhatsApp us within 48 hours of delivery with your order number and a photo. We'll replace the item or refund you for it.",
          ],
        },
        {
          h: "Change of mind",
          p: [
            "Because our packs contain personal-care products, we can't accept returns of opened packs. Unopened packs in their original sealed bag may be returned within 7 days of delivery; the reseller pays the return courier cost.",
          ],
        },
        {
          h: "Refunds",
          p: [
            "Approved refunds are paid back to the original payment method via PayFast, usually within 7 working days.",
          ],
        },
      ]}
    />
  );
}
