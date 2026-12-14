"use client";
import IconButton from "@mui/material/IconButton";
import Tooltip from "@mui/material/Tooltip";
import { motion } from "framer-motion";
import { useColorScheme } from "@mui/material/styles";
import { useAppDispatch } from "@/store/hooks";
import { setTheme } from "@/store/slices/uiSlice";

/** Sun ↔ moon morph. Follows the system by default; a click saves an explicit choice. */
export function ThemeToggle() {
  const { mode, systemMode } = useColorScheme();
  const dispatch = useAppDispatch();
  const resolved = mode === "system" ? systemMode : mode;
  const isDark = resolved === "dark";

  return (
    <Tooltip title={isDark ? "Switch to light mode" : "Switch to dark mode"}>
      <IconButton
        aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
        onClick={() => dispatch(setTheme(isDark ? "light" : "dark"))}
        sx={{ color: "text.primary" }}
      >
        <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden>
          <mask id="moon-mask">
            <rect x="0" y="0" width="24" height="24" fill="white" />
            <motion.circle
              r="9"
              fill="black"
              initial={false}
              animate={isDark ? { cx: 17, cy: 7 } : { cx: 30, cy: -6 }}
              transition={{ type: "spring", stiffness: 260, damping: 22 }}
            />
          </mask>
          <motion.circle
            cx="12"
            cy="12"
            fill="currentColor"
            mask="url(#moon-mask)"
            initial={false}
            animate={{ r: isDark ? 9 : 5 }}
            transition={{ type: "spring", stiffness: 260, damping: 22 }}
          />
          <motion.g
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            initial={false}
            animate={{ opacity: isDark ? 0 : 1, rotate: isDark ? -45 : 0, scale: isDark ? 0.5 : 1 }}
            style={{ originX: "12px", originY: "12px" }}
            transition={{ duration: 0.35 }}
          >
            <line x1="12" y1="1.5" x2="12" y2="3.5" />
            <line x1="12" y1="20.5" x2="12" y2="22.5" />
            <line x1="1.5" y1="12" x2="3.5" y2="12" />
            <line x1="20.5" y1="12" x2="22.5" y2="12" />
            <line x1="4.6" y1="4.6" x2="6" y2="6" />
            <line x1="18" y1="18" x2="19.4" y2="19.4" />
            <line x1="4.6" y1="19.4" x2="6" y2="18" />
            <line x1="18" y1="6" x2="19.4" y2="4.6" />
          </motion.g>
        </svg>
      </IconButton>
    </Tooltip>
  );
}
