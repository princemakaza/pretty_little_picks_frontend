import Box from "@mui/material/Box";
import Container from "@mui/material/Container";
import Typography from "@mui/material/Typography";
import LiveTvRounded from "@mui/icons-material/LiveTvRounded";
import { pressLabel, type SiteSettings } from "@/lib/settings-schema";
import { Sparkle } from "./Decor";
import { PressSwitch } from "./PressSwitch";
import { Reveal } from "@/components/motion/Reveal";

/** "Watch on 17 Dec" before the air date; "As seen on" after. Text/date in src/data/settings.ts. */
export function PressBadge({ settings, size = "md" }: { settings: SiteSettings; size?: "sm" | "md" }) {
  const p = pressLabel(settings.pressDate);
  return (
    <Box
      sx={{
        display: "inline-flex",
        alignItems: "center",
        gap: 1,
        px: size === "sm" ? 1.5 : 2,
        py: size === "sm" ? 0.5 : 0.9,
        borderRadius: 999,
        bgcolor: "background.paper",
        border: 1,
        borderColor: "border",
        boxShadow: "0 8px 24px -16px rgba(201,58,118,.6)",
        fontWeight: 800,
        fontSize: size === "sm" ? 12.5 : 14,
      }}
    >
      <LiveTvRounded sx={{ fontSize: size === "sm" ? 16 : 20, color: "primary.main" }} aria-hidden />
      <span>
        <PressSwitch
          dateIso={settings.pressDate}
          builtBefore={p.before}
          before={`Watch on ${p.dateText}`}
          after="As seen on"
        />{" "}
        <Box component="span" sx={{ color: "secondary.main" }}>
          {settings.pressShow}, {settings.pressChannel}
        </Box>
      </span>
    </Box>
  );
}

export function PressBanner({ settings }: { settings: SiteSettings }) {
  if (!settings.pressEnabled) return null;
  const p = pressLabel(settings.pressDate);
  return (
    <Container maxWidth="lg" sx={{ mt: { xs: 6, md: 8 } }}>
      <Reveal>
        <Box
          sx={{
            position: "relative",
            overflow: "hidden",
            borderRadius: 7,
            p: { xs: 3, md: 5 },
            display: "grid",
            gridTemplateColumns: { xs: "1fr", md: "auto 1fr" },
            gap: { xs: 2, md: 4 },
            alignItems: "center",
            color: "#fff",
            background: "linear-gradient(120deg, #8E4C9B 0%, #B03A86 55%, #B8336B 100%)",
          }}
        >
          <Box
            aria-hidden
            sx={{
              position: "absolute",
              right: -40,
              top: -40,
              width: 220,
              height: 220,
              borderRadius: "50%",
              background: "radial-gradient(circle, rgba(255,255,255,.25), transparent 70%)",
            }}
          />
          <Box
            sx={{
              width: { xs: 84, md: 112 },
              height: { xs: 84, md: 112 },
              borderRadius: 5,
              bgcolor: "rgba(255,255,255,.16)",
              border: "1px solid rgba(255,255,255,.35)",
              display: "grid",
              placeItems: "center",
              textAlign: "center",
            }}
          >
            <Box>
              <Typography
                sx={{ fontSize: 12, fontWeight: 800, letterSpacing: ".14em", textTransform: "uppercase" }}
              >
                <PressSwitch
                  dateIso={settings.pressDate}
                  builtBefore={p.before}
                  before="Airs"
                  after="Aired"
                />
              </Typography>
              <Typography
                sx={{
                  fontFamily: "var(--font-display)",
                  fontSize: { xs: 26, md: 32 },
                  fontWeight: 700,
                  lineHeight: 1,
                }}
              >
                {p.dateText}
              </Typography>
            </Box>
          </Box>
          <Box>
            <Typography
              sx={{
                fontWeight: 800,
                letterSpacing: ".14em",
                textTransform: "uppercase",
                fontSize: 13,
                display: "flex",
                gap: 1,
                alignItems: "center",
              }}
            >
              <Sparkle size={12} color="#fff" />{" "}
              <PressSwitch
                dateIso={settings.pressDate}
                builtBefore={p.before}
                before="Watch on"
                after="As featured on"
              />{" "}
              {settings.pressShow}, {settings.pressChannel}
            </Typography>
            <Typography variant="h3" component="h2" sx={{ color: "#fff", mt: 1, fontStyle: "italic" }}>
              <PressSwitch
                dateIso={settings.pressDate}
                builtBefore={p.before}
                before={`Catch us on TV on ${p.dateText}!`}
                after={`As seen on ${settings.pressShow}`}
              />
            </Typography>
            <Typography sx={{ mt: 1, opacity: 0.95, maxWidth: 640 }}>{settings.pressBlurb}</Typography>
          </Box>
        </Box>
      </Reveal>
    </Container>
  );
}
