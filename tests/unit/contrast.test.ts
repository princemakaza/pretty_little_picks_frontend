import { describe, expect, it } from "vitest";
import { contrastRatio } from "@/lib/contrast";
import { light, dark } from "@/theme/tokens";

// Every text/background pair the UI actually uses must meet WCAG AA (4.5:1 for body text).
for (const [name, t] of [
  ["light", light],
  ["dark", dark],
] as const) {
  describe(`${name} theme contrast`, () => {
    const pairs: [string, string, string][] = [
      ["body text on page", t.text, t.bg],
      ["body text on cards", t.text, t.paper],
      ["muted text on page", t.textMuted, t.bg],
      ["muted text on cards", t.textMuted, t.paper],
      ["primary (links/prices) on page", t.primary, t.bg],
      ["primary on cards", t.primary, t.paper],
      ["button text on primary", t.primaryContrast, t.primary],
      ["secondary on page", t.secondary, t.bg],
      ["button text on secondary", t.secondaryContrast, t.secondary],
      ["peach pill text", t.peachText, t.peach],
      ["text on bow-pink chips", t.text, t.primaryLight],
      ["success text", t.success, t.paper],
      ["warning text", t.warning, t.paper],
      ["error text", t.error, t.paper],
    ];
    for (const [label, fg, bg] of pairs) {
      it(`${label} ≥ 4.5:1`, () => expect(contrastRatio(fg, bg)).toBeGreaterThanOrEqual(4.5));
    }
  });
}
