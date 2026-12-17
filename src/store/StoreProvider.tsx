"use client";
import { useEffect, useState } from "react";
import { Provider } from "react-redux";
import { setupListeners } from "@reduxjs/toolkit/query";
import { useColorScheme } from "@mui/material/styles";
import { makeStore, readPersisted, type AppStore } from "./store";
import { hydrateCart } from "./slices/cartSlice";
import { hydrateUi } from "./slices/uiSlice";
import { useAppSelector } from "./hooks";
import { API_URL } from "@/lib/site";

/** Keeps MUI's colour scheme and the Redux `ui.theme` in sync */
function ThemeSync() {
  const theme = useAppSelector((s) => s.ui.theme);
  const hydrated = useAppSelector((s) => s.ui.hydrated);
  const { setMode } = useColorScheme();
  useEffect(() => {
    if (hydrated) setMode(theme);
  }, [theme, hydrated, setMode]);
  return null;
}

export default function StoreProvider({ children }: { children: React.ReactNode }) {
  // useState initialiser runs once per mount, so each request/tab gets its own store
  const [store] = useState<AppStore>(() => makeStore());

  useEffect(() => {
    const persisted = readPersisted();
    store.dispatch(hydrateUi({ theme: persisted.theme }));
    // With a backend the cart belongs to the account: see CartSync
    if (!API_URL) store.dispatch(hydrateCart(persisted.cart));
    return setupListeners(store.dispatch);
  }, [store]);

  return (
    <Provider store={store}>
      <ThemeSync />
      {children}
    </Provider>
  );
}
