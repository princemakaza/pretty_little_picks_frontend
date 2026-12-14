"use client";
import { motion } from "framer-motion";
import Fab from "@mui/material/Fab";
import Tooltip from "@mui/material/Tooltip";
import WhatsApp from "@mui/icons-material/WhatsApp";
import { whatsappLink } from "@/lib/site";
import { useSiteSettings } from "@/components/common/SiteSettingsContext";

export function WhatsAppFab() {
  const { whatsappNumber } = useSiteSettings();
  return (
    <motion.div
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ delay: 1, type: "spring", stiffness: 260, damping: 18 }}
      style={{ position: "fixed", right: 18, bottom: 18, zIndex: 1050 }}
    >
      <Tooltip title="Chat with us on WhatsApp" placement="left">
        <Fab
          component="a"
          href={whatsappLink(
            whatsappNumber,
            "Hi Pretty Little Picks! ✦ I'm interested in your reseller packs.",
          )}
          target="_blank"
          rel="noopener"
          aria-label="Chat with us on WhatsApp"
          sx={{
            bgcolor: "#1F8F4E",
            color: "#fff",
            "&:hover": { bgcolor: "#18773F" },
            boxShadow: "0 12px 28px -10px rgba(31,143,78,.7)",
            "&::before": {
              content: '""',
              position: "absolute",
              inset: -4,
              borderRadius: "50%",
              border: "2px solid #1F8F4E",
              opacity: 0.5,
              animation: "plp-ping 2.6s ease-out infinite",
            },
            "@keyframes plp-ping": {
              "0%": { transform: "scale(.9)", opacity: 0.6 },
              "80%,100%": { transform: "scale(1.35)", opacity: 0 },
            },
            "@media (prefers-reduced-motion: reduce)": { "&::before": { animation: "none" } },
          }}
        >
          <WhatsApp />
        </Fab>
      </Tooltip>
    </motion.div>
  );
}
