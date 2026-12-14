import Box from "@mui/material/Box";
import type { SxProps, Theme } from "@mui/material/styles";

/** ✦ sparkle used sparingly as a decorative accent */
export function Sparkle({
  size = 18,
  color = "var(--mui-palette-candy)",
  sx,
}: {
  size?: number;
  color?: string;
  sx?: SxProps<Theme>;
}) {
  return (
    <Box component="span" aria-hidden sx={{ display: "inline-flex", ...sx }}>
      <svg width={size} height={size} viewBox="0 0 24 24">
        <path
          fill={color}
          d="M12 0c.9 6.3 5.7 11.1 12 12-6.3.9-11.1 5.7-12 12-.9-6.3-5.7-11.1-12-12C6.3 11.1 11.1 6.3 12 0z"
        />
      </svg>
    </Box>
  );
}

export function Heart({
  size = 18,
  color = "var(--mui-palette-accent-main)",
  sx,
}: {
  size?: number;
  color?: string;
  sx?: SxProps<Theme>;
}) {
  return (
    <Box component="span" aria-hidden sx={{ display: "inline-flex", ...sx }}>
      <svg width={size} height={size} viewBox="-16 -14 32 32">
        <path fill={color} d="M0 -6C-3-12-14-11-14-2c0 7 9 12 14 17 5-5 14-10 14-17 0-9-11-10-14-4z" />
      </svg>
    </Box>
  );
}

/** Small-caps label above headings */
export function Eyebrow({
  children,
  color = "secondary.main",
}: {
  children: React.ReactNode;
  color?: string;
}) {
  return (
    <Box
      component="span"
      sx={{
        display: "inline-flex",
        alignItems: "center",
        gap: 1,
        fontWeight: 800,
        fontSize: "0.75rem",
        letterSpacing: "0.16em",
        textTransform: "uppercase",
        color,
        mb: 1.5,
      }}
    >
      <Sparkle size={12} />
      {children}
    </Box>
  );
}
