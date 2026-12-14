import Box from "@mui/material/Box";
import Container from "@mui/material/Container";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import WhatsApp from "@mui/icons-material/WhatsApp";
import { TikTokIcon } from "@/components/common/TikTokIcon";
import { Reveal } from "@/components/motion/Reveal";
import { Sparkle } from "@/components/common/Decor";
import { whatsappLink } from "@/lib/site";
import type { SiteSettings } from "@/lib/settings-schema";

export function TikTokStrip({ settings }: { settings: SiteSettings }) {
  if (!settings.tiktokUrl) return null;
  return (
    <Container
      maxWidth="lg"
      component="section"
      sx={{ mt: { xs: 10, md: 12 } }}
      aria-label="Follow us on TikTok"
    >
      <Reveal>
        <Box
          sx={{
            borderRadius: 7,
            p: { xs: 3, md: 4 },
            display: "flex",
            flexDirection: { xs: "column", md: "row" },
            alignItems: { xs: "flex-start", md: "center" },
            gap: 3,
            bgcolor: "#1A1220",
            color: "#F6EAF3",
            backgroundImage:
              "radial-gradient(400px 160px at 100% 0%, rgba(236,106,156,.35), transparent), radial-gradient(400px 160px at 0% 100%, rgba(168,102,180,.35), transparent)",
          }}
        >
          <Box
            sx={{
              width: 64,
              height: 64,
              borderRadius: 4,
              bgcolor: "rgba(255,255,255,.1)",
              display: "grid",
              placeItems: "center",
            }}
          >
            <TikTokIcon sx={{ fontSize: 34 }} />
          </Box>
          <Box sx={{ flex: 1 }}>
            <Typography variant="h3" component="h2" sx={{ color: "inherit" }}>
              Follow the packing on TikTok
            </Typography>
            <Typography sx={{ mt: 0.5, opacity: 0.85 }}>
              New colourways, behind-the-scenes and reseller tips at <strong>{settings.tiktokHandle}</strong>
            </Typography>
          </Box>
          <Button
            href={settings.tiktokUrl}
            target="_blank"
            rel="noopener"
            variant="contained"
            size="large"
            sx={{ bgcolor: "#F48AB4", color: "#1A1220", "&:hover": { bgcolor: "#FFC1D6" } }}
          >
            Follow {settings.tiktokHandle}
          </Button>
        </Box>
      </Reveal>
    </Container>
  );
}

export function WhatsAppCta({ settings }: { settings: SiteSettings }) {
  return (
    <Container
      maxWidth="md"
      component="section"
      sx={{ mt: { xs: 10, md: 12 }, textAlign: "center" }}
      aria-labelledby="wa-title"
    >
      <Reveal>
        <Sparkle size={28} />
        <Typography id="wa-title" variant="h2" sx={{ mt: 1 }}>
          Questions? Let&rsquo;s chat.
        </Typography>
        <Typography color="text.secondary" sx={{ mt: 1.5, mb: 3, maxWidth: 520, mx: "auto" }}>
          Not sure which packs to start with? Want a custom mix? Send us a message on WhatsApp and we&rsquo;ll
          help you get started.
        </Typography>
        <Button
          href={whatsappLink(
            settings.whatsappNumber,
            "Hi Pretty Little Picks! ✦ I'd like to become a reseller.",
          )}
          target="_blank"
          rel="noopener"
          variant="contained"
          size="large"
          startIcon={<WhatsApp />}
          sx={{ bgcolor: "#1F8F4E", "&:hover": { bgcolor: "#18773F" }, color: "#fff" }}
        >
          WhatsApp {settings.whatsappNumber}
        </Button>
      </Reveal>
    </Container>
  );
}
