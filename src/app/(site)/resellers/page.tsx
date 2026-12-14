import type { Metadata } from "next";
import { LinkButton } from "@/components/common/Links";
import NextLink from "next/link";
import Box from "@mui/material/Box";
import Container from "@mui/material/Container";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import WhatsApp from "@mui/icons-material/WhatsApp";
import { PageHeader } from "@/components/common/PageHeader";
import { HowItWorks } from "@/components/home/HowItWorks";
import { Faq } from "@/components/common/Faq";
import { Reveal } from "@/components/motion/Reveal";
import { getSettings } from "@/lib/settings";
import { formatZAR } from "@/lib/money";
import { whatsappLink } from "@/lib/site";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Become a reseller",
  description:
    "How reselling Pretty Little Picks pamper packs works: minimum order quantities, delivery, payment methods and returns.",
  alternates: { canonical: "/resellers" },
};

export default async function ResellersPage() {
  const s = await getSettings();
  const faqs = [
    {
      q: "Who can buy from Pretty Little Picks?",
      a: "We supply resellers only: people and small businesses who want to resell our packs, whether you're just starting out or already selling. There's no sign-up needed. Simply order the minimum quantity.",
    },
    {
      q: "What is the minimum order quantity (MOQ)?",
      a: "Each pack has its own minimum, usually 6 packs. You can mix colourways of the same pack to reach the minimum (for example 3 pink and 3 blue Normal Tissue Packs).",
    },
    {
      q: "How much does delivery cost and how long does it take?",
      a: (
        <>
          We courier anywhere in South Africa for a flat {formatZAR(s.deliveryFeeCents)}
          {s.freeDeliveryThresholdCents
            ? `, free on orders over ${formatZAR(s.freeDeliveryThresholdCents)}`
            : ""}
          . Orders are usually delivered {s.deliveryEstimate}. You&rsquo;ll get a tracking number by email
          once your order ships.
        </>
      ),
    },
    {
      q: "How can I pay?",
      a: "We use PayFast, South Africa's trusted payment gateway. You can pay by card, Instant EFT, SnapScan, Zapper, Mobicred and more. You can also place your order on WhatsApp and we'll send you payment details.",
    },
    {
      q: "Can I choose my own selling price?",
      a: `Absolutely, it's your business! As a guide, many resellers buy at ${formatZAR(s.profitBuyCents)} and sell at ${formatZAR(s.profitSellCents)} per pack.`,
    },
    {
      q: "What is your returns policy?",
      a: (
        <>
          If a pack arrives damaged or something is missing, WhatsApp us within 48 hours of delivery with a
          photo and we&rsquo;ll make it right. Because these are personal-care items, we can&rsquo;t accept
          returns of opened packs. See our <NextLink href="/returns">returns policy</NextLink>.
        </>
      ),
    },
    {
      q: "Can I track my order?",
      a: (
        <>
          Yes. Use the <NextLink href="/track">Track my order</NextLink> page with your order number and
          email.
        </>
      ),
    },
  ];

  return (
    <>
      <PageHeader
        eyebrow="Become a reseller"
        title={
          <>
            Start your own <em style={{ color: "var(--mui-palette-primary-main)" }}>little</em> business
          </>
        }
        intro="Pretty Little Picks puts together ready-made pamper packs and supplies them to resellers and new entrepreneurs, so you can build an extra income."
      />
      <HowItWorks buyCents={s.profitBuyCents} sellCents={s.profitSellCents} />

      <Container
        maxWidth="md"
        component="section"
        id="faq"
        sx={{ mt: { xs: 10, md: 14 }, scrollMarginTop: 100 }}
        aria-labelledby="faq-title"
      >
        <Reveal>
          <Typography id="faq-title" variant="h2" sx={{ textAlign: "center", mb: 4 }}>
            Frequently asked questions
          </Typography>
        </Reveal>
        <Faq items={faqs} />
        <Box
          sx={{
            textAlign: "center",
            mt: 6,
            display: "flex",
            gap: 1.5,
            justifyContent: "center",
            flexWrap: "wrap",
          }}
        >
          <LinkButton href="/shop" variant="contained" size="large">
            Shop packs
          </LinkButton>
          <Button
            href={whatsappLink(
              s.whatsappNumber,
              "Hi Pretty Little Picks! ✦ I have a question about reselling.",
            )}
            target="_blank"
            rel="noopener"
            variant="outlined"
            size="large"
            startIcon={<WhatsApp />}
          >
            Ask on WhatsApp
          </Button>
        </Box>
      </Container>
    </>
  );
}
