"use client";
import { motion } from "framer-motion";
import Box from "@mui/material/Box";

const heartPath = "M0 -6C-3-12-14-11-14-2c0 7 9 12 14 17 5-5 14-10 14-17 0-9-11-10-14-4z";

/** The bow + hearts mark from the logo. `animated` makes the bow and hearts float. */
export function LogoMark({ size = 40, animated = false }: { size?: number; animated?: boolean }) {
  const float = (delay: number, dist = 4) =>
    animated
      ? {
          animate: { y: [0, -dist, 0], rotate: [0, delay % 2 ? 4 : -4, 0] },
          transition: { duration: 3.2 + delay, repeat: Infinity, ease: "easeInOut" as const, delay },
        }
      : {};
  return (
    <svg width={size} height={size} viewBox="0 0 200 200" aria-hidden focusable="false">
      <motion.g {...float(0.3, 5)}>
        <g transform="translate(100 128)">
          <path
            d="M-70 -28 L-8 -4 L-8 4 L-62 34 Z"
            fill="#FFC1D6"
            stroke="#EC6A9C"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <path
            d="M70 -28 L8 -4 L8 4 L62 34 Z"
            fill="#FFC1D6"
            stroke="#EC6A9C"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <circle r="22" fill="#EC6A9C" />
        </g>
      </motion.g>
      <motion.g {...float(0, 7)}>
        <path transform="translate(100 62) scale(1.5)" fill="#EC6A9C" d={heartPath} />
      </motion.g>
      <motion.g {...float(0.8, 6)}>
        <path transform="translate(40 64) scale(1.15)" fill="#FFC1D6" d={heartPath} />
      </motion.g>
      <motion.g {...float(1.4, 6)}>
        <path transform="translate(160 64) scale(1.15)" fill="#D4B3DE" d={heartPath} />
      </motion.g>
    </svg>
  );
}

/** Horizontal wordmark for the header */
export function Wordmark() {
  return (
    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
      <LogoMark size={40} />
      <Box sx={{ lineHeight: 1, display: "flex", flexDirection: "column" }}>
        <Box
          component="span"
          sx={{
            fontFamily: "var(--font-display)",
            fontStyle: "italic",
            fontSize: 22,
            color: "primary.main",
            fontWeight: 600,
          }}
        >
          Pretty
        </Box>
        <Box
          component="span"
          sx={{
            fontFamily: "var(--font-display)",
            fontStyle: "italic",
            fontWeight: 700,
            fontSize: 15,
            color: "secondary.main",
            mt: "-2px",
          }}
        >
          Little Picks
        </Box>
      </Box>
    </Box>
  );
}
