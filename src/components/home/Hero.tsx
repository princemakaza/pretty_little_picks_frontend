"use client";
import Image from "next/image";
import NextLink from "next/link";
import { motion } from "framer-motion";
import Box from "@mui/material/Box";
import Container from "@mui/material/Container";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import Stack from "@mui/material/Stack";
import ArrowForwardRounded from "@mui/icons-material/ArrowForwardRounded";
import { LogoMark } from "@/components/common/Logo";
import { Heart, Sparkle } from "@/components/common/Decor";

const ease = [0.22, 1, 0.36, 1] as const;

function Words({
  text,
  italicFirst = false,
  delay = 0,
}: {
  text: string;
  italicFirst?: boolean;
  delay?: number;
}) {
  return (
    <>
      {text.split(" ").map((w, i) => (
        <motion.span
          key={`${w}-${i}`}
          initial={{ opacity: 0, y: "0.6em", filter: "blur(6px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{ duration: 0.7, ease, delay: delay + i * 0.09 }}
          style={{
            display: "inline-block",
            marginRight: "0.25em",
            fontStyle: italicFirst && i === 0 ? "italic" : undefined,
          }}
        >
          {w}
        </motion.span>
      ))}
    </>
  );
}

export function Hero({ pressBadge }: { pressBadge?: React.ReactNode }) {
  return (
    <Box
      component="section"
      aria-labelledby="hero-title"
      sx={{
        position: "relative",
        overflow: "hidden",
        pt: { xs: 5, md: 9 },
        pb: { xs: 6, md: 10 },
        background:
          "radial-gradient(900px 500px at 85% 10%, color-mix(in srgb, var(--mui-palette-accent-main) 45%, transparent), transparent 60%), radial-gradient(700px 400px at 0% 80%, color-mix(in srgb, var(--mui-palette-primary-light) 60%, transparent), transparent 60%)",
      }}
    >
      <Container
        maxWidth="lg"
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", md: "1.1fr 1fr" },
          gap: { xs: 5, md: 6 },
          alignItems: "center",
        }}
      >
        <Box>
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, mb: 2.5, flexWrap: "wrap" }}>
              <Box
                sx={{
                  px: 1.75,
                  py: 0.6,
                  borderRadius: 999,
                  bgcolor: "peach.main",
                  color: "peach.contrastText",
                  fontWeight: 800,
                  fontSize: 13,
                }}
              >
                Little treats, big smiles
              </Box>
              {pressBadge}
            </Box>
          </motion.div>
          <Typography id="hero-title" variant="h1" component="h1" sx={{ color: "text.primary" }}>
            <Box component="span" sx={{ color: "primary.main" }}>
              <Words text="Small beginnings." italicFirst />
            </Box>
            <br />
            <Box component="span" sx={{ color: "secondary.main" }}>
              <Words text="Big possibilities." delay={0.25} />
            </Box>
          </Typography>
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7, duration: 0.6, ease }}
          >
            <Typography sx={{ mt: 3, fontSize: { xs: 17, md: 19 }, color: "text.secondary", maxWidth: 520 }}>
              Ready-made pamper packs, supplied wholesale to resellers and new entrepreneurs across South
              Africa. Buy at reseller prices, resell, and build an extra income.
            </Typography>
            <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} sx={{ mt: 4 }}>
              <Button
                component={NextLink}
                href="/shop"
                variant="contained"
                size="large"
                endIcon={<ArrowForwardRounded />}
              >
                Shop packs
              </Button>
              <Button
                component={NextLink}
                href="/resellers"
                variant="outlined"
                size="large"
                color="secondary"
              >
                Become a reseller
              </Button>
            </Stack>
            <Stack
              direction="row"
              spacing={3}
              sx={{ mt: 4, color: "text.secondary", flexWrap: "wrap", rowGap: 1 }}
            >
              {["From R30 a pack", "Courier anywhere in SA", "Pay securely with PayFast"].map((t) => (
                <Typography
                  key={t}
                  variant="body2"
                  sx={{ display: "flex", alignItems: "center", gap: 0.75, fontWeight: 700 }}
                >
                  <Sparkle size={11} /> {t}
                </Typography>
              ))}
            </Stack>
          </motion.div>
        </Box>

        <Box sx={{ position: "relative", mx: "auto", width: "100%", maxWidth: 500 }}>
          <motion.div
            initial={{ opacity: 0, scale: 0.92, rotate: -2 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            transition={{ duration: 0.9, ease, delay: 0.2 }}
          >
            <Box
              sx={{
                position: "relative",
                aspectRatio: "1 / 1",
                borderRadius: "48% 52% 44% 56% / 52% 44% 56% 48%",
                overflow: "hidden",
                boxShadow: "0 40px 80px -40px rgba(201,58,118,.65)",
                border: "6px solid var(--mui-palette-background-paper)",
              }}
            >
              <Image
                src="/products/normal-tissue-pink.jpg"
                alt="A Pretty Little Picks pamper pack with lip balm, lip gloss, wipes, tissues, hand lotion and hair ribbons"
                fill
                priority
                sizes="(max-width: 900px) 90vw, 500px"
                style={{ objectFit: "cover" }}
              />
            </Box>
          </motion.div>
          {/* Floating bow + hearts from the logo */}
          <Box sx={{ position: "absolute", top: { xs: -30, md: -44 }, left: { xs: -10, md: -40 } }}>
            <LogoMark size={120} animated />
          </Box>
          <motion.div
            aria-hidden
            animate={{ y: [0, -10, 0] }}
            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            style={{ position: "absolute", right: -6, bottom: 40 }}
          >
            <Heart size={44} color="#D4B3DE" />
          </motion.div>
          <motion.div
            aria-hidden
            animate={{ y: [0, 8, 0], rotate: [0, 20, 0] }}
            transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
            style={{ position: "absolute", left: 10, bottom: -6 }}
          >
            <Sparkle size={30} />
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.1, type: "spring", stiffness: 200, damping: 18 }}
            style={{ position: "absolute", right: 0, top: 24 }}
          >
            <Box
              sx={{
                px: 2,
                py: 1.25,
                borderRadius: 4,
                bgcolor: "background.paper",
                boxShadow: "0 16px 40px -20px rgba(59,35,64,.45)",
                border: 1,
                borderColor: "border",
              }}
            >
              <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 700 }}>
                Packs from
              </Typography>
              <Typography sx={{ fontWeight: 800, fontSize: 24, color: "primary.main", lineHeight: 1 }}>
                R30
              </Typography>
            </Box>
          </motion.div>
        </Box>
      </Container>
    </Box>
  );
}
