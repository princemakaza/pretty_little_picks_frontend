import { useSyncExternalStore } from "react";
import { useDispatch, useSelector, useStore } from "react-redux";
import type { AppDispatch, AppStore, RootState } from "./store";

export const useAppDispatch = useDispatch.withTypes<AppDispatch>();
export const useAppSelector = useSelector.withTypes<RootState>();
export const useAppStore = useStore.withTypes<AppStore>();

const noopSubscribe = () => () => {};

/**
 * True once this component has hydrated AND the cart has been loaded from
 * the account (or localStorage without a backend). Pages are pre-rendered with an empty cart, so anything that
 * shows cart contents must wait for this to avoid hydration mismatches.
 */
export function useCartReady(): boolean {
  // false during hydration (server snapshot), true afterwards
  const mounted = useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );
  const hydrated = useAppSelector((s) => s.cart.hydrated);
  return mounted && hydrated;
}
