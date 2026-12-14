"use client";
import { AnimatePresence, motion } from "framer-motion";
import Box from "@mui/material/Box";
import IconButton from "@mui/material/IconButton";
import RemoveRounded from "@mui/icons-material/RemoveRounded";
import AddRounded from "@mui/icons-material/AddRounded";
import { useState } from "react";

/** Quantity stepper with an animated number. Never goes below `min`. */
export function QtyStepper({
  value,
  min,
  max,
  onChange,
  label = "Quantity",
  size = "medium",
}: {
  value: number;
  min: number;
  max: number;
  onChange: (n: number) => void;
  label?: string;
  size?: "small" | "medium";
}) {
  // Track direction so the number slides up when increasing and down when decreasing
  const [prev, setPrev] = useState(value);
  const [dir, setDir] = useState(1);
  if (value !== prev) {
    setDir(value > prev ? 1 : -1);
    setPrev(value);
  }
  const h = size === "small" ? 36 : 48;
  return (
    <Box
      role="group"
      aria-label={label}
      sx={{
        display: "inline-flex",
        alignItems: "center",
        border: 2,
        borderColor: "border",
        borderRadius: 999,
        height: h,
        bgcolor: "background.paper",
      }}
    >
      <IconButton
        aria-label="Decrease quantity"
        size="small"
        onClick={() => onChange(Math.max(min, value - 1))}
        disabled={value <= min}
        sx={{ mx: 0.5 }}
      >
        <RemoveRounded fontSize="small" />
      </IconButton>
      <Box
        sx={{
          position: "relative",
          width: size === "small" ? 32 : 44,
          height: h,
          overflow: "hidden",
          textAlign: "center",
        }}
        aria-live="polite"
      >
        <AnimatePresence initial={false} custom={dir} mode="popLayout">
          <motion.span
            key={value}
            custom={dir}
            initial={{ y: dir * 18, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -dir * 18, opacity: 0 }}
            transition={{ type: "spring", stiffness: 500, damping: 32 }}
            style={{
              position: "absolute",
              inset: 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontWeight: 800,
              fontSize: size === "small" ? 15 : 17,
            }}
          >
            {value}
          </motion.span>
        </AnimatePresence>
      </Box>
      <IconButton
        aria-label="Increase quantity"
        size="small"
        onClick={() => onChange(Math.min(max, value + 1))}
        disabled={value >= max}
        sx={{ mx: 0.5 }}
      >
        <AddRounded fontSize="small" />
      </IconButton>
    </Box>
  );
}
