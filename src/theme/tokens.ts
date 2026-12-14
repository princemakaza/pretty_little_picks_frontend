// Brand tokens taken from the logo. Some brand shades are deepened (light mode)
// or brightened (dark mode) so that text meets WCAG AA. See tests/unit/contrast.test.ts.

export const brand = {
  candy: "#EC6A9C", // logo "Pretty": decorative fills only
  bow: "#FFC1D6",
  orchid: "#A866B4", // logo "Little Picks": large headings / decoration
  lilac: "#D4B3DE",
  peach: "#FDD9C7",
  lavender: "#E8DDE8",
} as const;

export const light = {
  primary: "#C93A76", // Candy Pink deepened for AA with white text (4.8:1)
  primaryLight: "#FFC1D6",
  primaryContrast: "#FFFFFF",
  secondary: "#8E4C9B", // Orchid deepened for AA body-size text
  secondaryContrast: "#FFFFFF",
  accent: "#D4B3DE",
  peach: "#FDD9C7",
  peachText: "#6B3A24",
  bg: "#FFF8FB",
  paper: "#FFFFFF",
  border: "#E8DDE8",
  text: "#3B2340",
  textMuted: "#6F5675", // slightly deeper than #7A6180 so it passes on peach/pink tints too
  success: "#2E7D62", // deepened #4CAF8E for text
  warning: "#9A5512", // deepened #F2A65A for text
  error: "#C22F43", // deepened #E0475B for text
  successFill: "#4CAF8E",
  warningFill: "#F2A65A",
  errorFill: "#E0475B",
} as const;

export const dark = {
  primary: "#F48AB4",
  primaryLight: "#5A2A40",
  primaryContrast: "#1A1220",
  secondary: "#C99AD3",
  secondaryContrast: "#1A1220",
  accent: "#7E5A8A",
  peach: "#6B4436",
  peachText: "#FCE6DA",
  bg: "#1A1220",
  paper: "#251A2C",
  border: "#3A2C42",
  text: "#F6EAF3",
  textMuted: "#BFA9C6",
  success: "#7FD4B5",
  warning: "#F7C08A",
  error: "#F28B98",
  successFill: "#7FD4B5",
  warningFill: "#F7C08A",
  errorFill: "#F28B98",
} as const;
