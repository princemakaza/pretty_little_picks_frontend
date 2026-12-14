"use client";
import { useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";
import { LogoMark } from "@/components/common/Logo";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { clearCart } from "@/store/slices/cartSlice";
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
  return valid ? (
    <>
      Your order <strong>{n}</strong>
    </>
  ) : (
    <>Your order</>
  );
}
