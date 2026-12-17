"use client";
import { useState } from "react";
import Button, { type ButtonProps } from "@mui/material/Button";
import FormHelperText from "@mui/material/FormHelperText";
import LockRounded from "@mui/icons-material/LockRounded";
import { errorText } from "@/lib/backend";
import { goToPayfast } from "@/lib/payfast";

/** Pays for an order on PayFast: card, Instant EFT and the other ways PayFast offers */
export function PayButton({
  orderNumber,
  children,
  ...props
}: { orderNumber: string } & Omit<ButtonProps, "onClick">) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const pay = async () => {
    setBusy(true);
    setError("");
    try {
      await goToPayfast(orderNumber); // the page moves on to PayFast
    } catch (e) {
      setError(errorText(e));
      setBusy(false);
    }
  };
  return (
    <>
      <Button variant="contained" startIcon={<LockRounded />} {...props} disabled={busy} onClick={pay}>
        {busy ? "Opening PayFast…" : children}
      </Button>
      {error && (
        <FormHelperText error role="alert" sx={{ textAlign: "center" }}>
          {error}
        </FormHelperText>
      )}
    </>
  );
}
