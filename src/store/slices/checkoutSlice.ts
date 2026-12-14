import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

export type CheckoutStep = "details" | "review" | "redirecting";

export type CheckoutState = {
  step: CheckoutStep;
  submitting: boolean;
  error: string | null;
  orderNumber: string | null;
};

const initialState: CheckoutState = { step: "details", submitting: false, error: null, orderNumber: null };

const checkoutSlice = createSlice({
  name: "checkout",
  initialState,
  reducers: {
    setStep(state, action: PayloadAction<CheckoutStep>) {
      state.step = action.payload;
    },
    submitStarted(state) {
      state.submitting = true;
      state.error = null;
    },
    submitFailed(state, action: PayloadAction<string>) {
      state.submitting = false;
      state.error = action.payload;
    },
    submitSucceeded(state, action: PayloadAction<string>) {
      state.submitting = false;
      state.orderNumber = action.payload;
      state.step = "redirecting";
    },
    resetCheckout() {
      return initialState;
    },
  },
});

export const { setStep, submitStarted, submitFailed, submitSucceeded, resetCheckout } = checkoutSlice.actions;
export default checkoutSlice.reducer;
