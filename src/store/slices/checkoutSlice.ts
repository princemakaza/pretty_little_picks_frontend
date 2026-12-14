import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

/** details → the form; ready → order prepared, waiting for the shopper to send it on WhatsApp */
export type CheckoutStep = "details" | "ready";

export type CheckoutState = {
  step: CheckoutStep;
  orderNumber: string | null;
  /** Pre-filled WhatsApp link for the prepared order */
  whatsappUrl: string | null;
};

const initialState: CheckoutState = { step: "details", orderNumber: null, whatsappUrl: null };

const checkoutSlice = createSlice({
  name: "checkout",
  initialState,
  reducers: {
    orderPrepared(state, action: PayloadAction<{ orderNumber: string; whatsappUrl: string }>) {
      state.step = "ready";
      state.orderNumber = action.payload.orderNumber;
      state.whatsappUrl = action.payload.whatsappUrl;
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
