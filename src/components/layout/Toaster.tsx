"use client";
import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Alert from "@mui/material/Alert";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { dismissToast, type Toast } from "@/store/slices/uiSlice";

function ToastItem({ t }: { t: Toast }) {
  const dispatch = useAppDispatch();
  useEffect(() => {
    const id = setTimeout(() => dispatch(dismissToast(t.id)), 3800);
    return () => clearTimeout(id);
  }, [t.id, dispatch]);
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 30, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 10, scale: 0.95 }}
      transition={{ type: "spring", stiffness: 400, damping: 30 }}
    >
      <Alert
        severity={t.severity}
        variant="filled"
        onClose={() => dispatch(dismissToast(t.id))}
        sx={{ borderRadius: 4, fontWeight: 700, boxShadow: "0 16px 40px -20px rgba(59,35,64,.6)" }}
      >
        {t.message}
      </Alert>
    </motion.div>
  );
}

export function Toaster() {
  const toasts = useAppSelector((s) => s.ui.toasts);
  return (
    <div
      aria-live="polite"
      style={{
        position: "fixed",
        left: "50%",
        bottom: 24,
        transform: "translateX(-50%)",
        zIndex: 2100,
        display: "grid",
        gap: 8,
        width: "min(92vw, 420px)",
      }}
    >
      <AnimatePresence>
        {toasts.map((t) => (
          <ToastItem key={t.id} t={t} />
        ))}
      </AnimatePresence>
    </div>
  );
}
