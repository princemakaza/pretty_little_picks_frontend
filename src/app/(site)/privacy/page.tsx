import type { Metadata } from "next";
import { LegalPage } from "@/components/common/LegalPage";
import { API_URL } from "@/lib/site";

export const metadata: Metadata = { title: "Privacy policy (POPIA)", alternates: { canonical: "/privacy" } };

export default function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy policy"
      updated="14 December 2026"
      sections={[
        {
          h: "Our commitment",
          p: [
            "We respect your privacy and process personal information in line with the Protection of Personal Information Act, 2013 (POPIA).",
          ],
        },
        {
          h: "What we collect",
          p: [
            "When you order: your name, business name (optional), phone number, email address and delivery address.",
            ...(API_URL
              ? [
                  "If you create an account: your name, email address and a securely stored password, or your name, email address and photo from Google if you sign in with Google. You need an account to fill a cart, and we save that cart with it. Accounts run on Google Firebase.",
                ]
              : []),
            "When you contact us: your name, optional phone number and your message.",
            API_URL
              ? "Orders and messages are sent to us on WhatsApp. When you place an order, we also save your details and the order in our database, which is hosted by Google Firebase. This website never handles card details."
              : "Orders and messages are sent to us on WhatsApp. This website does not store your details on a server and never handles card details.",
            API_URL
              ? "Your checkout details are also remembered in your own browser, so you don't have to type them again, until you sign out."
              : "Your cart and checkout details are saved only in your own browser, so you don't have to type them again.",
          ],
        },
        {
          h: "Why we use it",
          p: [
            "To process and deliver your order, send order updates, respond to your enquiries and keep records required by law. We do not sell your information or send marketing without your consent.",
          ],
        },
        {
          h: "Who we share it with",
          p: [
            `Only with service providers who help us run the shop: WhatsApp (messages), ${API_URL ? "Google Firebase (accounts and order records), " : ""}our bank (payments) and our courier (delivery). Each is required to protect your information.`,
          ],
        },
        {
          h: "Your rights",
          p: [
            "You may ask to see, correct or delete the personal information we hold about you, or object to its processing. WhatsApp us on 069 576 9233 to make a request. You may also lodge a complaint with the Information Regulator (South Africa).",
          ],
        },
        {
          h: "Cookies and storage",
          p: [
            API_URL
              ? "We use your browser's storage to remember your light/dark preference, your checkout details and your login."
              : "We use your browser's storage to remember your cart, your checkout details and your light/dark preference.",
          ],
        },
      ]}
    />
  );
}
