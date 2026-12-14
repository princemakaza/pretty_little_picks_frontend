import type { Metadata } from "next";
import { LegalPage } from "@/components/common/LegalPage";
import { getSettings } from "@/lib/settings";
import { formatZAR } from "@/lib/money";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Delivery information", alternates: { canonical: "/delivery" } };

export default async function DeliveryPage() {
  const s = await getSettings();
  return (
    <LegalPage
      title="Delivery information"
      updated="14 December 2026"
      sections={[
        {
          h: "Where we deliver",
          p: ["We're online only and courier to any address in South Africa."],
        },
        {
          h: "Cost",
          p: [
            `Delivery is a flat ${formatZAR(s.deliveryFeeCents)} per order${
              s.freeDeliveryThresholdCents
                ? `, and free for orders over ${formatZAR(s.freeDeliveryThresholdCents)}`
                : ""
            }.`,
          ],
        },
        {
          h: "How long it takes",
          p: [
            `Orders are packed after payment is received and are usually delivered ${s.deliveryEstimate}. Remote areas may take a little longer.`,
            "You'll receive an email with the courier name and tracking number when your order ships, and you can check progress any time on the Track my order page.",
          ],
        },
      ]}
    />
  );
}
