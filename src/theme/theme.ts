"use client";
import { createTheme, alpha } from "@mui/material/styles";
import { light, dark, brand } from "./tokens";

declare module "@mui/material/styles" {
  interface Palette {
    peach: Palette["primary"];
    accent: Palette["primary"];
    border: string;
    candy: string;
  }
  interface PaletteOptions {
    peach?: PaletteOptions["primary"];
    accent?: PaletteOptions["primary"];
    border?: string;
    candy?: string;
  }
  interface TypographyVariants {
    eyebrow: React.CSSProperties;
  }
  interface TypographyVariantsOptions {
    eyebrow?: React.CSSProperties;
  }
}
declare module "@mui/material/Typography" {
  interface TypographyPropsVariantOverrides {
    eyebrow: true;
  }
}

const display = "var(--font-display), 'Playfair Display', Georgia, serif";
const body = "var(--font-body), Nunito, system-ui, sans-serif";

export const theme = createTheme({
  cssVariables: { colorSchemeSelector: "class" },
  colorSchemes: {
    light: {
      palette: {
        primary: { main: light.primary, light: light.primaryLight, contrastText: light.primaryContrast },
        secondary: { main: light.secondary, contrastText: light.secondaryContrast },
        peach: { main: light.peach, contrastText: light.peachText },
        accent: { main: light.accent, contrastText: light.text },
        success: { main: light.success },
        warning: { main: light.warning },
        error: { main: light.error },
        background: { default: light.bg, paper: light.paper },
        text: { primary: light.text, secondary: light.textMuted },
        divider: light.border,
        border: light.border,
        candy: brand.candy,
      },
    },
    dark: {
      palette: {
        primary: { main: dark.primary, light: dark.primaryLight, contrastText: dark.primaryContrast },
        secondary: { main: dark.secondary, contrastText: dark.secondaryContrast },
        peach: { main: dark.peach, contrastText: dark.peachText },
        accent: { main: dark.accent, contrastText: dark.text },
        success: { main: dark.success },
        warning: { main: dark.warning },
        error: { main: dark.error },
        background: { default: dark.bg, paper: dark.paper },
        text: { primary: dark.text, secondary: dark.textMuted },
        divider: dark.border,
        border: dark.border,
        candy: dark.primary,
      },
    },
  },
  // sx borderRadius numbers are multiplied by this: borderRadius: 6 → 24px
  shape: { borderRadius: 4 },
  typography: {
    fontFamily: body,
    fontSize: 15,
    h1: {
      fontFamily: display,
      fontWeight: 600,
      fontSize: "clamp(2.75rem, 6vw + 1rem, 5rem)",
      lineHeight: 1.05,
      letterSpacing: "-0.02em",
    },
    h2: {
      fontFamily: display,
      fontWeight: 600,
      fontSize: "clamp(2rem, 2.5vw + 1.2rem, 2.75rem)",
      lineHeight: 1.15,
      letterSpacing: "-0.01em",
    },
    h3: {
      fontFamily: display,
      fontWeight: 600,
      fontSize: "clamp(1.5rem, 1.2vw + 1.1rem, 2rem)",
      lineHeight: 1.2,
    },
    h4: { fontFamily: display, fontWeight: 600, fontSize: "1.5rem", lineHeight: 1.25 },
    h5: { fontFamily: display, fontWeight: 600, fontSize: "1.25rem" },
    h6: { fontFamily: body, fontWeight: 800, fontSize: "1.05rem" },
    body1: { fontSize: "clamp(1rem, 0.2vw + 0.95rem, 1.0625rem)", lineHeight: 1.6 },
    body2: { fontSize: "0.9375rem", lineHeight: 1.6 },
    button: { fontFamily: body, fontWeight: 800, textTransform: "none", letterSpacing: "0.01em" },
    eyebrow: {
      fontFamily: body,
      fontWeight: 800,
      fontSize: "0.75rem",
      letterSpacing: "0.16em",
      textTransform: "uppercase",
      fontVariant: "small-caps",
      display: "inline-block",
    },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        html: { scrollBehavior: "smooth" },
        body: { WebkitFontSmoothing: "antialiased" },
        "::selection": { background: brand.bow, color: light.text },
        ":focus-visible": { outline: `3px solid ${brand.candy}`, outlineOffset: 2 },
      },
    },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: ({ theme }) => ({
          borderRadius: 999,
          paddingInline: 22,
          minHeight: 44,
          transition: "transform .2s ease, box-shadow .2s ease, background-color .2s ease",
          "&:hover": { transform: "translateY(-1px)" },
          "&:active": { transform: "translateY(0) scale(.98)" },
          "&.Mui-focusVisible": { outline: `3px solid ${brand.candy}`, outlineOffset: 2 },
          variants: [
            {
              props: { variant: "contained", color: "primary" },
              style: {
                boxShadow: `0 8px 20px -8px ${alpha(light.primary, 0.6)}`,
                "&:hover": { boxShadow: `0 12px 24px -8px ${alpha(light.primary, 0.7)}` },
                ...theme.applyStyles("dark", { boxShadow: `0 8px 24px -10px ${alpha(dark.primary, 0.5)}` }),
              },
            },
            { props: { size: "large" }, style: { minHeight: 52, paddingInline: 28, fontSize: "1rem" } },
            { props: { variant: "outlined" }, style: { borderWidth: 2, "&:hover": { borderWidth: 2 } } },
          ],
        }),
      },
    },
    MuiIconButton: {
      styleOverrides: { root: { "&.Mui-focusVisible": { outline: `3px solid ${brand.candy}` } } },
    },
    MuiPaper: { styleOverrides: { root: { backgroundImage: "none" } } },
    MuiCard: {
      defaultProps: { elevation: 0 },
      styleOverrides: {
        root: ({ theme }) => ({
          borderRadius: 24,
          border: `1px solid ${theme.vars.palette.border}`,
          boxShadow: `0 10px 30px -18px ${alpha(light.primary, 0.35)}`,
          ...theme.applyStyles("dark", { boxShadow: "0 10px 30px -18px rgba(0,0,0,.6)" }),
        }),
      },
    },
    MuiChip: {
      styleOverrides: {
        root: ({ theme }) => ({ fontWeight: 700, borderRadius: 999, color: theme.vars.palette.text.primary }),
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: ({ theme }) => ({
          borderRadius: 14,
          backgroundColor: theme.vars.palette.background.paper,
          "& .MuiOutlinedInput-notchedOutline": { borderColor: theme.vars.palette.border },
        }),
      },
    },
    MuiTextField: { defaultProps: { fullWidth: true } },
    MuiMenu: { styleOverrides: { paper: { borderRadius: 14 } } },
    MuiPopover: { styleOverrides: { paper: { borderRadius: 14 } } },
    MuiAlert: { styleOverrides: { root: { borderRadius: 14 } } },
    MuiDialog: { styleOverrides: { paper: { borderRadius: 24 } } },
    MuiTooltip: { styleOverrides: { tooltip: { borderRadius: 10, fontSize: 13 } } },
    MuiTableCell: {
      styleOverrides: { root: ({ theme }) => ({ borderColor: theme.vars.palette.border }) },
    },
    MuiLink: { defaultProps: { underline: "hover" } },
  },
});
