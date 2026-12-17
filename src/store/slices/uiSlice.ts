import { createSlice, nanoid, type PayloadAction } from "@reduxjs/toolkit";

export type ThemeMode = "light" | "dark" | "system";
export type Toast = { id: string; message: string; severity: "success" | "info" | "warning" | "error" };

export type UiState = {
  /** True once the saved theme has been read from the browser */
  hydrated: boolean;
  theme: ThemeMode;
  cartOpen: boolean;
  toasts: Toast[];
  /** Increments every time something is added, so the cart badge can bounce */
  cartBump: number;
};

const initialState: UiState = { hydrated: false, theme: "system", cartOpen: false, toasts: [], cartBump: 0 };

const uiSlice = createSlice({
  name: "ui",
  initialState,
  reducers: {
    hydrateUi(state, action: PayloadAction<Partial<Pick<UiState, "theme">> | undefined>) {
      if (action.payload?.theme) state.theme = action.payload.theme;
      state.hydrated = true;
    },
    setTheme(state, action: PayloadAction<ThemeMode>) {
      state.theme = action.payload;
    },
    openCart(state) {
      state.cartOpen = true;
    },
    closeCart(state) {
      state.cartOpen = false;
    },
    bumpCart(state) {
      state.cartBump += 1;
    },
    showToast: {
      reducer(state, action: PayloadAction<Toast>) {
        state.toasts.push(action.payload);
        if (state.toasts.length > 3) state.toasts.shift();
      },
      prepare(message: string, severity: Toast["severity"] = "success") {
        return { payload: { id: nanoid(), message, severity } };
      },
    },
    dismissToast(state, action: PayloadAction<string>) {
      state.toasts = state.toasts.filter((t) => t.id !== action.payload);
    },
  },
});

export const { hydrateUi, setTheme, openCart, closeCart, bumpCart, showToast, dismissToast } =
  uiSlice.actions;
export default uiSlice.reducer;
