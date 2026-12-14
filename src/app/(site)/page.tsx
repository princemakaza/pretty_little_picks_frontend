import Box from "@mui/material/Box";
import { LinkButton } from "@/components/common/Links";
import Container from "@mui/material/Container";
import Typography from "@mui/material/Typography";
import { Hero } from "@/components/home/Hero";
import { HowItWorks } from "@/components/home/HowItWorks";
import { FounderTeaser } from "@/components/home/FounderTeaser";
import { TikTokStrip, WhatsAppCta } from "@/components/home/SocialStrips";
import { PressBadge, PressBanner } from "@/components/common/PressBanner";
import { ProductCard } from "@/components/shop/ProductCard";
import { Eyebrow } from "@/components/common/Decor";
import { Reveal, Stagger, StaggerItem } from "@/components/motion/Reveal";
import { getSettings } from "@/lib/settings";
import { getPublicProducts } from "@/lib/products";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [settings, products] = await Promise.all([getSettings(), getPublicProducts()]);
  const featured = (
    products.filter((p) => p.featured).length ? products.filter((p) => p.featured) : products
  ).slice(0, 3);
  const typicalMoq = products[0]?.moq ?? 6;

  return (
    <>
      <Hero pressBadge={settings.pressEnabled ? <PressBadge settings={settings} size="sm" /> : undefined} />
      <PressBanner settings={settings} />

      <Container
        component="section"
        maxWidth="lg"
        sx={{ mt: { xs: 10, md: 14 } }}
        aria-labelledby="featured-title"
      >
        <Reveal>
          <Box
            sx={{
              display: "flex",
              alignItems: "flex-end",
              justifyContent: "space-between",
              gap: 2,
              mb: 4,
              flexWrap: "wrap",
            }}
          >
            <Box>
              <Eyebrow>Bestsellers</Eyebrow>
              <Typography id="featured-title" variant="h2">
                Featured packs
              </Typography>
              <Typography color="text.secondary" sx={{ mt: 1, maxWidth: 520 }}>
                Packed in clear resealable bags, ready for you to resell. Prices are per pack.
              </Typography>
            </Box>
            <LinkButton href="/shop" variant="outlined">
              View all packs
            </LinkButton>
          </Box>
        </Reveal>
        <Stagger
          style={{
            display: "grid",
            gap: 24,
            gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 290px), 1fr))",
          }}
        >
          {featured.map((p) => (
            <StaggerItem key={p.id}>
              <ProductCard product={p} />
            </StaggerItem>
          ))}
        </Stagger>
      </Container>

      <HowItWorks buyCents={settings.profitBuyCents} sellCents={settings.profitSellCents} moq={typicalMoq} />
      <FounderTeaser settings={settings} />
      <TikTokStrip settings={settings} />
      <WhatsAppCta settings={settings} />
    </>
  );
}
