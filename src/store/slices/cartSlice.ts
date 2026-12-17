import { createSlice, createSelector, type PayloadAction } from "@reduxjs/toolkit";
import type { CartLine } from "@/lib/types";
import { findMoqIssues, minLineQuantity, subtotalCents } from "@/lib/pricing";

export type CartState = { lines: CartLine[]; hydrated: boolean };

const initialState: CartState = { lines: [], hydrated: false };

export const lineKey = (productId: string, variantId: string | null) => `${productId}:${variantId ?? "_"}`;

const clamp = (n: number, min: number, max: number) => Math.min(Math.max(n, min), max);

const cartSlice = createSlice({
  name: "cart",
  initialState,
  reducers: {
    hydrateCart(state, action: PayloadAction<CartLine[] | undefined>) {
      if (action.payload) state.lines = action.payload;
      state.hydrated = true;
    },
    /** Back to "loading", e.g. while another account's cart is fetched */
    unloadCart() {
      return initialState;
    },
    /** Add packs. New lines start at the product's MOQ (less any packs of other colourways). */
    addItem(state, action: PayloadAction<Omit<CartLine, "key">>) {
      const p = action.payload;
      const key = lineKey(p.productId, p.variantId);
      const existing = state.lines.find((l) => l.key === key);
      if (existing) {
        existing.quantity = clamp(existing.quantity + p.quantity, 1, Math.max(1, p.maxStock));
        existing.unitPriceCents = p.unitPriceCents;
        existing.maxStock = p.maxStock;
        existing.moq = p.moq;
      } else {
        state.lines.push({ ...p, key, quantity: clamp(p.quantity, 1, Math.max(1, p.maxStock)) });
      }
    },
    /** Set a line's quantity; won't go below what keeps the product at its MOQ */
    setQuantity(state, action: PayloadAction<{ key: string; quantity: number }>) {
      const line = state.lines.find((l) => l.key === action.payload.key);
      if (!line) return;
      const min = minLineQuantity(state.lines, line.key, line.moq);
      line.quantity = clamp(Math.round(action.payload.quantity), min, Math.max(min, line.maxStock));
    },
    removeItem(state, action: PayloadAction<string>) {
      state.lines = state.lines.filter((l) => l.key !== action.payload);
    },
    clearCart(state) {
      state.lines = [];
    },
    /** Apply fresh server prices / stock to lines already in the cart */
    refreshLines(
      state,
      action: PayloadAction<
        { key: string; unitPriceCents: number; maxStock: number; moq: number; available: boolean }[]
      >,
    ) {
      for (const u of action.payload) {
        const line = state.lines.find((l) => l.key === u.key);
        if (!line) continue;
        line.unitPriceCents = u.unitPriceCents;
        line.maxStock = u.available ? u.maxStock : 0;
        line.moq = u.moq;
      }
    },
  },
});

export const { hydrateCart, unloadCart, addItem, setQuantity, removeItem, clearCart, refreshLines } =
  cartSlice.actions;
export default cartSlice.reducer;

// ── Selectors ────────────────────────────────────────────
type WithCart = { cart: CartState };
export const selectCartLines = (s: WithCart) => s.cart.lines;
export const selectCartCount = createSelector(selectCartLines, (lines) =>
  lines.reduce((n, l) => n + l.quantity, 0),
);
export const selectSubtotal = createSelector(selectCartLines, (lines) => subtotalCents(lines));
export const selectMoqIssues = createSelector(selectCartLines, (lines) => findMoqIssues(lines));
export const selectStockIssues = createSelector(selectCartLines, (lines) =>
  lines.filter((l) => l.quantity > l.maxStock),
);
