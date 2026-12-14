import Box from "@mui/material/Box";
import { NavLink } from "@/components/common/Links";
import Container from "@mui/material/Container";
import Grid from "@mui/material/Grid";
import Typography from "@mui/material/Typography";
import IconButton from "@mui/material/IconButton";
import WhatsApp from "@mui/icons-material/WhatsApp";
import Instagram from "@mui/icons-material/Instagram";
import Facebook from "@mui/icons-material/Facebook";
import EmailOutlined from "@mui/icons-material/EmailOutlined";
import { Wordmark } from "@/components/common/Logo";
import { Sparkle } from "@/components/common/Decor";
import { TikTokIcon } from "@/components/common/TikTokIcon";
import type { SiteSettings } from "@/lib/settings-schema";
import { SITE_BRAND_LINE } from "@/lib/site";
import { whatsappLink } from "@/lib/site";

const cols = [
  {
    title: "Shop",
    links: [
      { href: "/shop", label: "All packs" },
      { href: "/cart", label: "Cart" },
      { href: "/track", label: "Track my order" },
    ],
  },
  {
    title: "Resellers",
    links: [
      { href: "/resellers", label: "How it works" },
      { href: "/resellers#faq", label: "FAQ" },
      { href: "/our-story", label: "Our story" },
      { href: "/contact", label: "Contact" },
    ],
  },
  {
    title: "Policies",
    links: [
      { href: "/terms", label: "Terms" },
      { href: "/privacy", label: "Privacy (POPIA)" },
      { href: "/returns", label: "Returns" },
      { href: "/delivery", label: "Delivery" },
    ],
  },
];

export function Footer({ settings }: { settings: SiteSettings }) {
  const socials = [
    { href: whatsappLink(settings.whatsappNumber), label: "WhatsApp", icon: <WhatsApp /> },
    settings.tiktokUrl && { href: settings.tiktokUrl, label: "TikTok", icon: <TikTokIcon /> },
    settings.instagramUrl && { href: settings.instagramUrl, label: "Instagram", icon: <Instagram /> },
    settings.facebookUrl && { href: settings.facebookUrl, label: "Facebook", icon: <Facebook /> },
    settings.contactEmail && {
      href: `mailto:${settings.contactEmail}`,
      label: "Email",
      icon: <EmailOutlined />,
    },
  ].filter(Boolean) as { href: string; label: string; icon: React.ReactNode }[];

  return (
    <Box
      component="footer"
      sx={{
        mt: 10,
        pt: 8,
        pb: 12,
        borderTop: 1,
        borderColor: "border",
        background:
          "radial-gradient(1200px 300px at 10% 0%, color-mix(in srgb, var(--mui-palette-primary-light) 45%, transparent), transparent), var(--mui-palette-background-default)",
      }}
    >
      <Container maxWidth="lg">
        <Grid container spacing={5}>
          <Grid size={{ xs: 12, md: 4 }}>
            <Wordmark />
            <Typography sx={{ mt: 2, fontFamily: "var(--font-display)", fontStyle: "italic", fontSize: 20 }}>
              {SITE_BRAND_LINE}
            </Typography>
            <Typography color="text.secondary" sx={{ mt: 1, maxWidth: 320 }}>
              Ready-made pamper packs for resellers across South Africa. Online only, with courier delivery
              nationwide.
            </Typography>
            <Box sx={{ display: "flex", gap: 1, mt: 2 }}>
              {socials.map((s) => (
                <IconButton
                  key={s.label}
                  component="a"
                  href={s.href}
                  target="_blank"
                  rel="noopener"
                  aria-label={s.label}
                  sx={{
                    border: 1,
                    borderColor: "border",
                    color: "text.primary",
                    "&:hover": { color: "primary.main", borderColor: "primary.main" },
                  }}
                >
                  {s.icon}
                </IconButton>
              ))}
            </Box>
          </Grid>
          {cols.map((c) => (
            <Grid key={c.title} size={{ xs: 6, sm: 4, md: 2.66 }}>
              <Typography
                component="h2"
                sx={{
                  fontWeight: 800,
                  mb: 1.5,
                  fontSize: 14,
                  letterSpacing: ".12em",
                  textTransform: "uppercase",
                  color: "secondary.main",
                }}
              >
                {c.title}
              </Typography>
              <Box component="ul" sx={{ listStyle: "none", p: 0, m: 0, display: "grid", gap: 1 }}>
                {c.links.map((l) => (
                  <li key={l.href}>
                    <NavLink href={l.href} color="text.primary" sx={{ fontWeight: 600 }}>
                      {l.label}
                    </NavLink>
                  </li>
                ))}
              </Box>
            </Grid>
          ))}
        </Grid>
        <Box
          sx={{
            mt: 6,
            pt: 3,
            borderTop: 1,
            borderColor: "border",
            display: "flex",
            flexWrap: "wrap",
            gap: 1,
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <Typography variant="body2" color="text.secondary">
            © {new Date().getFullYear()} Pretty Little Picks · South Africa · Prices in ZAR
          </Typography>
          <Typography
            variant="body2"
            color="text.secondary"
            sx={{ display: "flex", alignItems: "center", gap: 0.75 }}
          >
            <Sparkle size={12} /> Little treats, big smiles
          </Typography>
        </Box>
      </Container>
    </Box>
  );
}
