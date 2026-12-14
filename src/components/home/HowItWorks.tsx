import Box from "@mui/material/Box";
import Container from "@mui/material/Container";
import Typography from "@mui/material/Typography";
import Inventory2Outlined from "@mui/icons-material/Inventory2Outlined";
import ShoppingBasketOutlined from "@mui/icons-material/ShoppingBasketOutlined";
import LocalShippingOutlined from "@mui/icons-material/LocalShippingOutlined";
import SavingsOutlined from "@mui/icons-material/SavingsOutlined";
import { Eyebrow } from "@/components/common/Decor";
import { Reveal, Stagger, StaggerItem } from "@/components/motion/Reveal";
import { formatZAR } from "@/lib/money";

const steps = [
  {
    icon: <ShoppingBasketOutlined />,
    title: "Choose your packs",
    text: "Pick from our ready-made pamper packs and colourways.",
  },
  {
    icon: <Inventory2Outlined />,
    title: "Order the minimum",
    text: "Each pack has a minimum order (usually 6). Mix colourways freely.",
  },
  {
    icon: <LocalShippingOutlined />,
    title: "We courier to you",
    text: "Send your order on WhatsApp, pay, and we courier anywhere in South Africa.",
  },
  {
    icon: <SavingsOutlined />,
    title: "Resell and earn",
    text: "Sell at school, at work, online or at markets, and keep the profit.",
  },
];

export function HowItWorks({
  buyCents,
  sellCents,
  moq = 6,
}: {
  buyCents: number;
  sellCents: number;
  moq?: number;
}) {
  const profitEach = sellCents - buyCents;
  return (
    <Container component="section" maxWidth="lg" sx={{ mt: { xs: 10, md: 14 } }} aria-labelledby="how-title">
      <Reveal>
        <Box sx={{ textAlign: "center", maxWidth: 640, mx: "auto", mb: 6 }}>
          <Eyebrow>For resellers</Eyebrow>
          <Typography id="how-title" variant="h2">
            How it works
          </Typography>
          <Typography color="text.secondary" sx={{ mt: 1.5 }}>
            We do the sourcing and packing. You do the selling. Four easy steps to your own little business.
          </Typography>
        </Box>
      </Reveal>
      <Stagger
        style={{
          display: "grid",
          gap: 20,
          gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 230px), 1fr))",
        }}
      >
        {steps.map((s, i) => (
          <StaggerItem key={s.title}>
            <Box
              sx={{
                height: "100%",
                p: 3,
                borderRadius: 6,
                bgcolor: "background.paper",
                border: 1,
                borderColor: "border",
                position: "relative",
              }}
            >
              <Typography
                aria-hidden
                sx={{
                  position: "absolute",
                  right: 18,
                  top: 8,
                  fontFamily: "var(--font-display)",
                  fontStyle: "italic",
                  fontSize: 56,
                  color: "accent.main",
                  lineHeight: 1,
                  opacity: 0.7,
                }}
              >
                {i + 1}
              </Typography>
              <Box
                sx={{
                  width: 52,
                  height: 52,
                  borderRadius: 4,
                  display: "grid",
                  placeItems: "center",
                  bgcolor: "primary.light",
                  color: "text.primary",
                  mb: 2,
                }}
              >
                {s.icon}
              </Box>
              <Typography variant="h5" component="h3">
                <span
                  className="sr-only"
                  style={{
                    position: "absolute",
                    width: 1,
                    height: 1,
                    overflow: "hidden",
                    clip: "rect(0 0 0 0)",
                  }}
                >
                  Step {i + 1}:{" "}
                </span>
                {s.title}
              </Typography>
              <Typography color="text.secondary" sx={{ mt: 1 }}>
                {s.text}
              </Typography>
            </Box>
          </StaggerItem>
        ))}
      </Stagger>

      {profitEach > 0 && (
        <Reveal delay={0.1}>
          <Box
            sx={{
              mt: 4,
              p: { xs: 3, md: 4 },
              borderRadius: 6,
              bgcolor: "peach.main",
              color: "peach.contrastText",
              display: "grid",
              gridTemplateColumns: { xs: "1fr", md: "1.3fr 1fr 1fr 1fr" },
              gap: 3,
              alignItems: "center",
            }}
          >
            <Box>
              <Typography
                sx={{ fontWeight: 800, letterSpacing: ".14em", textTransform: "uppercase", fontSize: 12 }}
              >
                Profit example
              </Typography>
              <Typography variant="h4" component="p" sx={{ mt: 0.5, color: "inherit" }}>
                Buy at {formatZAR(buyCents).replace(".00", "")}, sell at{" "}
                {formatZAR(sellCents).replace(".00", "")}
              </Typography>
            </Box>
            {[
              { k: "Profit per pack", v: formatZAR(profitEach) },
              { k: `Profit on ${moq} packs`, v: formatZAR(profitEach * moq) },
              { k: "Profit on 30 packs", v: formatZAR(profitEach * 30) },
            ].map((x) => (
              <Box key={x.k}>
                <Typography variant="body2" sx={{ fontWeight: 700, opacity: 0.9 }}>
                  {x.k}
                </Typography>
                <Typography sx={{ fontWeight: 800, fontSize: 28 }}>{x.v}</Typography>
              </Box>
            ))}
          </Box>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 1.5, textAlign: "center" }}>
            Example only. You choose your own selling price.
          </Typography>
        </Reveal>
      )}
    </Container>
  );
}
