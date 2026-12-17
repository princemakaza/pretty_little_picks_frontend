"use client";
import { useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";
import Typography from "@mui/material/Typography";
import { LogoMark } from "@/components/common/Logo";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { clearCart } from "@/store/slices/cartSlice";
import { saveCartNow } from "@/components/auth/CartSync";
import { resetCheckout } from "@/store/slices/checkoutSlice";

/** Clears the cart and fires a short confetti + heart burst */
export function SuccessCelebration() {
  const dispatch = useAppDispatch();
  const hydrated = useAppSelector((s) => s.cart.hydrated);
  const reduce = useReducedMotion();

  useEffect(() => {
    if (!hydrated) return;
    dispatch(clearCart());
    dispatch(resetCheckout());
    void saveCartNow(); // straight away, so a quick refresh can't bring the old cart back
  }, [hydrated, dispatch]);

  useEffect(() => {
    if (reduce) return;
    let cancelled = false;
    import("canvas-confetti").then(({ default: confetti }) => {
      if (cancelled) return;
      const colors = ["#EC6A9C", "#FFC1D6", "#A866B4", "#D4B3DE", "#FDD9C7"];
      const heart = confetti.shapeFromPath({
        path: "M0 -6C-3-12-14-11-14-2c0 7 9 12 14 17 5-5 14-10 14-17 0-9-11-10-14-4z",
      });
      confetti({ particleCount: 90, spread: 80, origin: { y: 0.35 }, colors, scalar: 1 });
      setTimeout(
        () =>
          confetti({
            particleCount: 40,
            spread: 120,
            origin: { y: 0.3 },
            colors,
            shapes: [heart],
            scalar: 1.6,
          }),
        250,
      );
    });
    return () => {
      cancelled = true;
    };
  }, [reduce]);

  return (
    <motion.div
      initial={{ scale: 0.4, opacity: 0, rotate: -10 }}
      animate={{ scale: 1, opacity: 1, rotate: 0 }}
      transition={{ type: "spring", stiffness: 220, damping: 14 }}
      style={{ display: "inline-block" }}
    >
      <LogoMark size={120} animated />
    </motion.div>
  );
}

/** "Your order PLP-XXXXXX" from the ?order= query string */
export function SentOrderNumber() {
  const n = useSearchParams().get("order");
  const valid = n && /^PLP-[A-Z0-9]{6}$/.test(n);
  const paid = useSearchParams().get("paid") === "1";
  const label = paid ? "your order" : "Your order";
  return valid ? (
    <>
      {label} <strong>{n}</strong>
    </>
  ) : (
    <>{label}</>
  );
}

/** Thanks for a PayFast payment (?paid=1), or for an order sent on WhatsApp */
export function SuccessMessage() {
  const paid = useSearchParams().get("paid") === "1";
  return paid ? (
    <>
      <Typography sx={{ mt: 2, fontSize: 18 }}>
        Thank you for your payment for <SentOrderNumber />.
      </Typography>
      <Typography color="text.secondary" sx={{ mt: 1 }}>
        PayFast is confirming it with us. You&rsquo;ll get an email once it&rsquo;s through, and you can
        follow your order in your account. Then we&rsquo;ll pack your order and courier it to you.
      </Typography>
    </>
  ) : (
    <>
      <Typography sx={{ mt: 2, fontSize: 18 }}>
        <SentOrderNumber /> is on its way to us on WhatsApp.
      </Typography>
      <Typography color="text.secondary" sx={{ mt: 1 }}>
        Make sure you tapped <strong>Send</strong> in WhatsApp. We&rsquo;ll confirm stock and reply with
        payment details, then courier your packs once payment is received.
      </Typography>
    </>
  );
}
