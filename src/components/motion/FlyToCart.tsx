"use client";
import { createContext, useCallback, useContext, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useAppDispatch } from "@/store/hooks";
import { bumpCart } from "@/store/slices/uiSlice";

type Flight = { id: number; src: string; from: DOMRect; to: DOMRect };

const FlyContext = createContext<(fromEl: Element | null, src: string) => void>(() => {});

export const CART_ICON_ID = "cart-icon-target";

/** Animates a product thumbnail from where it was clicked into the header cart icon. */
export function FlyToCartProvider({ children }: { children: React.ReactNode }) {
  const [flights, setFlights] = useState<Flight[]>([]);
  const dispatch = useAppDispatch();
  const reduce = useReducedMotion();

  const fly = useCallback(
    (fromEl: Element | null, src: string) => {
      const target = document.getElementById(CART_ICON_ID);
      if (!fromEl || !target || reduce) {
        dispatch(bumpCart());
        return;
      }
      const from = fromEl.getBoundingClientRect();
      const to = target.getBoundingClientRect();
      setFlights((f) => [...f, { id: Date.now() + Math.random(), src, from, to }]);
    },
    [dispatch, reduce],
  );

  return (
    <FlyContext.Provider value={fly}>
      {children}
      <div aria-hidden style={{ position: "fixed", inset: 0, pointerEvents: "none", zIndex: 2000 }}>
        <AnimatePresence>
          {flights.map((f) => {
            const size = Math.min(f.from.width, f.from.height, 140);
            const startX = f.from.left + f.from.width / 2 - size / 2;
            const startY = f.from.top + f.from.height / 2 - size / 2;
            const endX = f.to.left + f.to.width / 2 - size / 2;
            const endY = f.to.top + f.to.height / 2 - size / 2;
            return (
              <motion.img
                key={f.id}
                src={f.src}
                alt=""
                initial={{ x: startX, y: startY, scale: 1, opacity: 1, borderRadius: 24 }}
                animate={{
                  x: [startX, (startX + endX) / 2, endX],
                  y: [startY, Math.min(startY, endY) - 80, endY],
                  scale: [1, 0.6, 0.12],
                  opacity: [1, 1, 0.4],
                  borderRadius: [24, 40, 999],
                }}
                transition={{ duration: 0.8, ease: [0.5, 0, 0.3, 1] }}
                onAnimationComplete={() => {
                  setFlights((all) => all.filter((x) => x.id !== f.id));
                  dispatch(bumpCart());
                }}
                style={{
                  position: "absolute",
                  left: 0,
                  top: 0,
                  width: size,
                  height: size,
                  objectFit: "cover",
                  boxShadow: "0 12px 30px -10px rgba(201,58,118,.6)",
                }}
              />
            );
          })}
        </AnimatePresence>
      </div>
    </FlyContext.Provider>
  );
}

export const useFlyToCart = () => useContext(FlyContext);
