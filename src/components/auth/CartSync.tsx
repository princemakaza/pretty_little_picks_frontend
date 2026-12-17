"use client";
import { useEffect } from "react";
import { backend } from "@/lib/backend";
import { findCartLine, takeRememberedItem, toCartItems, type CartItem } from "@/lib/cart-line";
import { API_URL } from "@/lib/site";
import { api } from "@/store/api";
import { useAppStore } from "@/store/hooks";
import { addItem, hydrateCart, lineKey, unloadCart } from "@/store/slices/cartSlice";
import { openCart, showToast } from "@/store/slices/uiSlice";
import type { AppStore } from "@/store/store";
import { useAuth } from "./AuthProvider";

const SAVE_DELAY = 300;
const RETRY_DELAY = 5000;

let saveNow: () => Promise<void> = async () => {};
/** Call before signing out, while the last change can still be saved */
export const saveCartNow = () => saveNow();

/** Loads the signed-in customer's cart from the backend and saves every change. Guests have no cart. */
export function CartSync() {
  const { ready, user } = useAuth();
  const store = useAppStore();
  const uid = user?.uid;

  useEffect(() => {
    if (!API_URL || !ready) return;
    if (!uid) {
      store.dispatch(hydrateCart([]));
      return;
    }
    const sync = syncCart(store);
    saveNow = sync.save;
    return () => {
      saveNow = async () => {};
      sync.stop();
    };
  }, [ready, uid, store]);

  return null;
}

function syncCart(store: AppStore) {
  let active = true;
  let loaded = false;
  let saved = "[]"; // what the backend has
  let timer: ReturnType<typeof setTimeout> | undefined;
  let saving: Promise<void> | null = null;
  let warned = false;
  const current = () => JSON.stringify(toCartItems(store.getState().cart.lines));
  const warn = (message: string) => {
    if (!warned) store.dispatch(showToast(message, "warning"));
    warned = true;
  };

  async function load() {
    const { items } = await backend<{ items: CartItem[] }>("/cart");
    const { data: products = [] } = await store.dispatch(
      api.endpoints.getProducts.initiate(undefined, { subscribe: false }),
    );
    // Something changed here meanwhile: that is newer, and about to be saved
    if (!active || (loaded && current() !== saved)) return;
    const lines = items.flatMap((item) => {
      const line = findCartLine(item, products);
      return line ? { ...line, key: lineKey(line.productId, line.variantId) } : [];
    });
    saved = JSON.stringify(toCartItems(lines));
    if (!loaded || current() !== saved) store.dispatch(hydrateCart(lines));
    if (loaded) return;
    loaded = true;
    warned = false;
    const pending = takeRememberedItem();
    const line = pending && findCartLine(pending, products);
    if (line && line.maxStock > 0) {
      store.dispatch(addItem(line));
      store.dispatch(showToast(`Added ${line.name} to your cart ✦`));
      store.dispatch(openCart());
    }
  }

  function firstLoad() {
    load().catch(() => {
      if (!active) return;
      // Never start from an empty cart here: saving it would wipe the real one
      warn("We can't load your cart right now. Still trying…");
      timer = setTimeout(firstLoad, RETRY_DELAY);
    });
  }

  /** One save at a time, so an older cart can never land after a newer one */
  function save(): Promise<void> {
    clearTimeout(timer);
    saving ??= (async () => {
      while (loaded && current() !== saved) {
        const next = current();
        await backend("/cart", { method: "PUT", body: { items: JSON.parse(next) }, keepalive: true });
        saved = next;
        warned = false;
      }
    })()
      .catch(() => {
        if (!active) return;
        warn("We couldn't save your cart. Still trying…");
        timer = setTimeout(save, RETRY_DELAY);
      })
      .finally(() => {
        saving = null;
      });
    return saving;
  }

  store.dispatch(unloadCart());
  firstLoad();

  const unsubscribe = store.subscribe(() => {
    if (!loaded || saving || current() === saved) return;
    clearTimeout(timer);
    timer = setTimeout(save, SAVE_DELAY);
  });
  const onVisibility = () => {
    if (!loaded) return;
    if (document.visibilityState === "hidden") void save();
    else void load().catch(() => undefined); // pick up changes made on another device
  };
  document.addEventListener("visibilitychange", onVisibility);

  return {
    save,
    stop() {
      active = false;
      clearTimeout(timer);
      unsubscribe();
      document.removeEventListener("visibilitychange", onVisibility);
    },
  };
}
