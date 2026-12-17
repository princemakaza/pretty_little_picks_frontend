import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

/** details → the form; ready → order prepared, waiting for the shopper to send it on WhatsApp */
export type CheckoutStep = "details" | "ready";

export type CheckoutState = {
  step: CheckoutStep;
  orderNumber: string | null;
  /** Pre-filled WhatsApp link for the prepared order */
  whatsappUrl: string | null;
  /** Saved on the backend, so it can be paid online */
  recorded: boolean;
  /** In cents, as the backend priced it when recorded */
  totalCents: number | null;
};

const initialState: CheckoutState = {
  step: "details",
  orderNumber: null,
  whatsappUrl: null,
  recorded: false,
  totalCents: null,
};

const checkoutSlice = createSlice({
  name: "checkout",
  initialState,
  reducers: {
    orderPrepared(
      state,
      action: PayloadAction<{
        orderNumber: string;
        whatsappUrl: string;
        recorded: boolean;
        totalCents: number;
      }>,
    ) {
      state.step = "ready";
      state.orderNumber = action.payload.orderNumber;
      state.whatsappUrl = action.payload.whatsappUrl;
      state.recorded = action.payload.recorded;
      state.totalCents = action.payload.totalCents;
    },
    backToDetails(state) {
      state.step = "details";
    },
    resetCheckout() {
      return initialState;
    },
  },
});

export const { orderPrepared, backToDetails, resetCheckout } = checkoutSlice.actions;
export default checkoutSlice.reducer;
