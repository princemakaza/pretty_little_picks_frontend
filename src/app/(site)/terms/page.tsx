import type { Metadata } from "next";
import { LegalPage } from "@/components/common/LegalPage";

export const metadata: Metadata = { title: "Terms of sale", alternates: { canonical: "/terms" } };

export default function TermsPage() {
  return (
    <LegalPage
      title="Terms of sale"
      updated="14 December 2026"
      sections={[
        {
          h: "Who we sell to",
          p: [
            "Pretty Little Picks supplies ready-made pamper packs to resellers only. By placing an order you confirm that you are buying the packs to resell them.",
          ],
        },
        {
          h: "Orders and minimum quantities",
          p: [
            "Each product has a minimum order quantity (MOQ) shown on the product page. Colourways of the same product count together towards the MOQ.",
            "Orders are placed on WhatsApp. An order is confirmed once we have confirmed stock and received payment. We may cancel and refund an order if stock runs out or a pricing error is found.",
          ],
        },
        {
          h: "Prices and payment",
          p: [
            "All prices are in South African Rand (ZAR) and are per pack. Delivery is added to your order total.",
            "We send payment details on WhatsApp after you place your order. Nothing is charged on this website.",
          ],
        },
        {
          h: "Reselling",
          p: [
            "You may set your own selling price. Packs may contain third-party branded items; you may resell the packs but may not use third-party brands or our name in a way that suggests you are them or that they endorse you.",
          ],
        },
        {
          h: "Contact",
          p: ["Questions about these terms? WhatsApp us on 069 576 9233."],
        },
      ]}
    />
  );
}
