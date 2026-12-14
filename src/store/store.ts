import { combineReducers, configureStore, type Middleware } from "@reduxjs/toolkit";
import cart from "./slices/cartSlice";
import ui from "./slices/uiSlice";
import checkout from "./slices/checkoutSlice";
import { api } from "./api";

const rootReducer = combineReducers({ cart, ui, checkout, [api.reducerPath]: api.reducer });
export type RootState = ReturnType<typeof rootReducer>;

export const PERSIST_KEY = "plp:v1";

/** Small persistence middleware: saves the cart + theme to localStorage after changes. */
const persistMiddleware: Middleware<object, RootState> = (store) => (next) => (action) => {
  const before = store.getState();
  const result = next(action);
  const after = store.getState();
  if (
    typeof window !== "undefined" &&
    after.cart.hydrated &&
    (before.cart !== after.cart || before.ui.theme !== after.ui.theme)
  ) {
    try {
      window.localStorage.setItem(
        PERSIST_KEY,
        JSON.stringify({ cart: after.cart.lines, theme: after.ui.theme }),
      );
    } catch {
      /* storage full or blocked: cart still works in memory */
    }
  }
  return result;
};

export function readPersisted(): { cart?: RootState["cart"]["lines"]; theme?: RootState["ui"]["theme"] } {
  try {
    const raw = window.localStorage.getItem(PERSIST_KEY);
    if (!raw) return {};
    const data = JSON.parse(raw);
    return { cart: Array.isArray(data.cart) ? data.cart : undefined, theme: data.theme };
  } catch {
    return {};
  }
}

/** A new store per request on the server / per mount in the browser (SSR-safe). */
export const makeStore = () =>
  configureStore({
    reducer: rootReducer,
    middleware: (gDM) => gDM().concat(api.middleware, persistMiddleware),
  });

export type AppStore = ReturnType<typeof makeStore>;
export type AppDispatch = AppStore["dispatch"];
