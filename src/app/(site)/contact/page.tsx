import type { Metadata } from "next";
import Box from "@mui/material/Box";
import Container from "@mui/material/Container";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import WhatsApp from "@mui/icons-material/WhatsApp";
import EmailOutlined from "@mui/icons-material/EmailOutlined";
import PlaceOutlined from "@mui/icons-material/PlaceOutlined";
import { PageHeader } from "@/components/common/PageHeader";
import { ContactForm } from "@/components/common/ContactForm";
import { TikTokIcon } from "@/components/common/TikTokIcon";
import { Reveal } from "@/components/motion/Reveal";
import { getSettings } from "@/lib/settings";
import { whatsappLink } from "@/lib/site";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Contact us",
  description: "Get in touch with Pretty Little Picks on WhatsApp, TikTok or via our enquiry form.",
  alternates: { canonical: "/contact" },
};

export default async function ContactPage() {
  const s = await getSettings();
  const cards = [
    {
      icon: <WhatsApp />,
      title: "WhatsApp orders",
      text: s.whatsappNumber,
      href: whatsappLink(s.whatsappNumber, "Hi Pretty Little Picks! ✦"),
      cta: "Chat now",
    },
    s.tiktokUrl && {
      icon: <TikTokIcon />,
      title: "TikTok",
      text: s.tiktokHandle,
      href: s.tiktokUrl,
      cta: "Follow",
    },
    s.contactEmail && {
      icon: <EmailOutlined />,
      title: "Email",
      text: s.contactEmail,
      href: `mailto:${s.contactEmail}`,
      cta: "Email us",
    },
  ].filter(Boolean) as { icon: React.ReactNode; title: string; text: string; href: string; cta: string }[];

  return (
    <>
      <PageHeader
        eyebrow="Contact"
        title="Let's talk pamper packs"
        intro="We usually reply on WhatsApp within a few hours during the day."
      />
      <Container maxWidth="lg">
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", md: "0.8fr 1.2fr" },
            gap: { xs: 4, md: 6 },
          }}
        >
          <Box sx={{ display: "grid", gap: 2, alignContent: "start" }}>
            {cards.map((c, i) => (
              <Reveal key={c.title} delay={i * 0.08}>
                <Box
                  sx={{
                    p: 3,
                    borderRadius: 6,
                    border: 1,
                    borderColor: "border",
                    bgcolor: "background.paper",
                    display: "flex",
                    gap: 2,
                    alignItems: "center",
                  }}
                >
                  <Box
                    sx={{
                      width: 52,
                      height: 52,
                      borderRadius: 4,
                      bgcolor: "primary.light",
                      color: "text.primary",
                      display: "grid",
                      placeItems: "center",
                      flexShrink: 0,
                    }}
                  >
                    {c.icon}
                  </Box>
                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Typography sx={{ fontWeight: 800 }}>{c.title}</Typography>
                    <Typography color="text.secondary" sx={{ overflowWrap: "anywhere" }}>
                      {c.text}
                    </Typography>
                  </Box>
                  <Button href={c.href} target="_blank" rel="noopener" variant="outlined" size="small">
                    {c.cta}
                  </Button>
                </Box>
              </Reveal>
            ))}
            <Reveal delay={0.2}>
              <Box
                sx={{
                  p: 3,
                  borderRadius: 6,
                  bgcolor: "peach.main",
                  color: "peach.contrastText",
                  display: "flex",
                  gap: 2,
                }}
              >
                <PlaceOutlined />
                <Typography sx={{ fontWeight: 700 }}>
                  We&rsquo;re online only, based in South Africa, with courier delivery nationwide.
                </Typography>
              </Box>
            </Reveal>
          </Box>
          <Reveal delay={0.1}>
            <Box
              sx={{
                p: { xs: 3, md: 4 },
                borderRadius: 7,
                border: 1,
                borderColor: "border",
                bgcolor: "background.paper",
              }}
            >
              <Typography variant="h3" component="h2" sx={{ mb: 3 }}>
                Send us a message
              </Typography>
              <ContactForm />
            </Box>
          </Reveal>
        </Box>
      </Container>
    </>
  );
}
