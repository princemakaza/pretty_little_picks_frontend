import Image from "next/image";
import { LinkButton } from "@/components/common/Links";
import Box from "@mui/material/Box";
import Container from "@mui/material/Container";
import Typography from "@mui/material/Typography";
import { Eyebrow, Heart } from "@/components/common/Decor";
import { Reveal } from "@/components/motion/Reveal";
import type { SiteSettings } from "@/lib/settings-schema";

export function founderLabel(s: SiteSettings) {
  return s.founderName.trim() ? s.founderName.trim().split(/\s+/)[0] : "our young founder";
}

export function FounderTeaser({ settings }: { settings: SiteSettings }) {
  const name = founderLabel(settings);
  const hasPhoto = !!settings.founderPhoto;
  return (
    <Container
      component="section"
      maxWidth="lg"
      sx={{ mt: { xs: 10, md: 14 } }}
      aria-labelledby="founder-title"
    >
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", md: hasPhoto ? "0.9fr 1.1fr" : "1fr" },
          gap: { xs: 4, md: 8 },
          alignItems: "center",
        }}
      >
        {hasPhoto && (
          <Reveal>
            <Box sx={{ position: "relative", maxWidth: 440, mx: "auto" }}>
              <Box
                sx={{
                  position: "relative",
                  aspectRatio: "4 / 5",
                  borderRadius: 8,
                  overflow: "hidden",
                  transform: "rotate(-2deg)",
                  boxShadow: "0 40px 70px -40px rgba(142,76,155,.7)",
                  border: "6px solid var(--mui-palette-background-paper)",
                }}
              >
                <Image
                  src={settings.founderPhoto}
                  alt={`${name === "our young founder" ? "Our young founder" : name} packing pamper packs`}
                  fill
                  sizes="(max-width: 900px) 90vw, 440px"
                  style={{ objectFit: "cover" }}
                />
              </Box>
              <Box sx={{ position: "absolute", right: -14, top: -14 }}>
                <Heart size={48} color="#EC6A9C" />
              </Box>
            </Box>
          </Reveal>
        )}
        <Reveal delay={0.1}>
          <Eyebrow>Our story</Eyebrow>
          <Typography id="founder-title" variant="h2">
            Entrepreneurship has{" "}
            <Box component="em" sx={{ color: "primary.main" }}>
              no age limit
            </Box>
          </Typography>
          <Typography color="text.secondary" sx={{ mt: 2, fontSize: 18 }}>
            Pretty Little Picks is run by{" "}
            {name === "our young founder"
              ? "our young founder, who is just 13"
              : `${name}, our 13-year-old founder`}
            . It started on a blanket on the lawn and now supplies resellers across the country.
          </Typography>
          <Box component="ul" sx={{ mt: 3, p: 0, listStyle: "none", display: "grid", gap: 1.25 }}>
            {["Spot opportunities", "Build relationships", "Create value", "Inspire others"].map((t) => (
              <Box
                component="li"
                key={t}
                sx={{ display: "flex", gap: 1.25, alignItems: "center", fontWeight: 700 }}
              >
                <Heart size={16} color="#EC6A9C" /> {t}
              </Box>
            ))}
          </Box>
          <LinkButton href="/our-story" variant="outlined" color="secondary" sx={{ mt: 4 }}>
            Read our story
          </LinkButton>
        </Reveal>
      </Box>
    </Container>
  );
}
