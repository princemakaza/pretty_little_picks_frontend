import type { Metadata } from "next";
import { LinkButton } from "@/components/common/Links";
import Image from "next/image";
import Box from "@mui/material/Box";
import Container from "@mui/material/Container";
import Typography from "@mui/material/Typography";
import { PageHeader } from "@/components/common/PageHeader";
import { PressBanner } from "@/components/common/PressBanner";
import { Heart, Sparkle } from "@/components/common/Decor";
import { Reveal, Stagger, StaggerItem } from "@/components/motion/Reveal";
import { founderLabel } from "@/components/home/FounderTeaser";
import { getSettings } from "@/lib/settings";
import { founderFirstName } from "@/lib/seo";

const founder = founderFirstName(getSettings());

export const metadata: Metadata = {
  title: founder ? `Our story: meet ${founder}, our 13-year-old founder` : "Our story",
  description: founder
    ? `Pretty Little Picks was started by ${founder}, a 13-year-old South African entrepreneur proving that entrepreneurship has no age limit.`
    : "Pretty Little Picks is run by a 13-year-old entrepreneur proving that entrepreneurship has no age limit.",
  alternates: { canonical: "/our-story" },
  openGraph: {
    type: "profile",
    title: founder ? `Meet ${founder}, founder of Pretty Little Picks` : "Our story · Pretty Little Picks",
  },
};

export default function OurStoryPage() {
  const s = getSettings();
  const name = founderLabel(s);
  const displayName = name === "our young founder" ? "Our young founder" : name;

  return (
    <>
      <PageHeader
        eyebrow="Our story"
        title={
          <>
            Small beginnings. <em style={{ color: "var(--mui-palette-primary-main)" }}>Big possibilities.</em>
          </>
        }
        intro="Entrepreneurship has no age limit."
      />
      <Container maxWidth="lg">
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", md: s.founderPhoto ? "0.85fr 1.15fr" : "1fr" },
            gap: { xs: 4, md: 8 },
            alignItems: "start",
          }}
        >
          {s.founderPhoto && (
            <Reveal>
              <Box sx={{ position: "relative", maxWidth: 460, mx: "auto" }}>
                <Box
                  sx={{
                    position: "relative",
                    aspectRatio: "3 / 4",
                    borderRadius: 8,
                    overflow: "hidden",
                    boxShadow: "0 40px 70px -40px rgba(142,76,155,.7)",
                    border: "6px solid var(--mui-palette-background-paper)",
                  }}
                >
                  <Image
                    src={s.founderPhoto}
                    alt={`${displayName} surrounded by lip balms, glosses, wipes and hair ties, packing pamper packs`}
                    fill
                    priority
                    sizes="(max-width: 900px) 90vw, 460px"
                    style={{ objectFit: "cover" }}
                  />
                </Box>
                <Typography
                  variant="body2"
                  color="text.secondary"
                  sx={{ mt: 1.5, textAlign: "center", fontStyle: "italic" }}
                >
                  {displayName}, hard at work packing orders
                </Typography>
              </Box>
            </Reveal>
          )}
          <Reveal delay={0.1}>
            {s.founderStory.split(/\n\n+/).map((para, i) => (
              <Typography key={i} sx={{ fontSize: { xs: 17, md: 19 }, mb: 2.5, lineHeight: 1.75 }}>
                {para}
              </Typography>
            ))}
            <Box
              sx={{
                mt: 4,
                p: 3,
                borderRadius: 6,
                bgcolor: "peach.main",
                color: "peach.contrastText",
                fontFamily: "var(--font-display)",
                fontStyle: "italic",
                fontSize: { xs: 22, md: 26 },
                lineHeight: 1.4,
              }}
            >
              &ldquo;Spot the opportunity, take the first step, and believe in yourself.&rdquo;
            </Box>
          </Reveal>
        </Box>

        <Stagger
          style={{
            display: "grid",
            gap: 24,
            marginTop: 96,
            gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 300px), 1fr))",
          }}
        >
          <StaggerItem style={{ height: "100%" }}>
            <Box
              sx={{
                p: 4,
                borderRadius: 7,
                bgcolor: "background.paper",
                border: 1,
                borderColor: "border",
                height: "100%",
              }}
            >
              <Sparkle size={26} />
              <Typography variant="h3" component="h2" sx={{ mt: 1.5 }}>
                Our vision
              </Typography>
              <Typography color="text.secondary" sx={{ mt: 1.5, fontSize: 18 }}>
                To encourage people to spot opportunities, take the first step and believe in themselves.
              </Typography>
            </Box>
          </StaggerItem>
          <StaggerItem style={{ height: "100%" }}>
            <Box
              sx={{
                p: 4,
                borderRadius: 7,
                bgcolor: "background.paper",
                border: 1,
                borderColor: "border",
                height: "100%",
              }}
            >
              <Heart size={26} color="#EC6A9C" />
              <Typography variant="h3" component="h2" sx={{ mt: 1.5 }}>
                Our mission
              </Typography>
              <Typography color="text.secondary" sx={{ mt: 1.5, fontSize: 18 }}>
                To empower people, support small resellers and build a community of people who are building
                something of their own.
              </Typography>
            </Box>
          </StaggerItem>
        </Stagger>
      </Container>

      <PressBanner settings={s} />

      <Container maxWidth="sm" sx={{ textAlign: "center", mt: 10 }}>
        <Typography variant="h3" component="h2">
          Ready to start your own little business?
        </Typography>
        <Box sx={{ display: "flex", gap: 1.5, justifyContent: "center", mt: 3, flexWrap: "wrap" }}>
          <LinkButton href="/resellers" variant="contained" size="large">
            Become a reseller
          </LinkButton>
          <LinkButton href="/shop" variant="outlined" size="large">
            Shop packs
          </LinkButton>
        </Box>
      </Container>
    </>
  );
}
