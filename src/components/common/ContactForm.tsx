"use client";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AnimatePresence, motion } from "framer-motion";
import Box from "@mui/material/Box";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import Alert from "@mui/material/Alert";
import Typography from "@mui/material/Typography";
import SendRounded from "@mui/icons-material/SendRounded";
import { enquirySchema, type EnquiryInput } from "@/lib/validation";
import { submitEnquiry } from "@/app/actions/contact";
import { LogoMark } from "./Logo";

export function ContactForm() {
  const [done, setDone] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<EnquiryInput>({
    resolver: zodResolver(enquirySchema),
    defaultValues: { name: "", email: "", phone: "", subject: "", message: "", website: "" },
  });

  const onSubmit = async (values: EnquiryInput) => {
    setServerError(null);
    const res = await submitEnquiry(values);
    if (res.ok) return setDone(true);
    setServerError(res.error);
    for (const [k, v] of Object.entries(res.fieldErrors ?? {}))
      setError(k as keyof EnquiryInput, { message: v[0] });
  };

  return (
    <AnimatePresence mode="wait">
      {done ? (
        <motion.div key="done" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}>
          <Box sx={{ textAlign: "center", py: 6 }}>
            <LogoMark size={96} animated />
            <Typography variant="h4" component="p" sx={{ mt: 2 }}>
              Thank you! ✦
            </Typography>
            <Typography color="text.secondary" sx={{ mt: 1 }}>
              We&rsquo;ve received your message and will get back to you soon.
            </Typography>
          </Box>
        </motion.div>
      ) : (
        <motion.form key="form" onSubmit={handleSubmit(onSubmit)} noValidate exit={{ opacity: 0 }}>
          <Box sx={{ display: "grid", gap: 2, gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" } }}>
            <TextField
              label="Your name"
              autoComplete="name"
              {...register("name")}
              error={!!errors.name}
              helperText={errors.name?.message}
              required
            />
            <TextField
              label="Email"
              type="email"
              autoComplete="email"
              {...register("email")}
              error={!!errors.email}
              helperText={errors.email?.message}
              required
            />
            <TextField label="Phone (optional)" type="tel" autoComplete="tel" {...register("phone")} />
            <TextField label="Subject (optional)" {...register("subject")} />
            <TextField
              label="Message"
              multiline
              minRows={5}
              {...register("message")}
              error={!!errors.message}
              helperText={errors.message?.message}
              required
              sx={{ gridColumn: "1 / -1" }}
            />
            {/* Honeypot: hidden from people, bots fill it in */}
            <input
              type="text"
              tabIndex={-1}
              autoComplete="off"
              aria-hidden
              style={{ position: "absolute", left: -9999 }}
              {...register("website")}
            />
          </Box>
          {serverError && (
            <Alert severity="error" sx={{ mt: 2, borderRadius: 3 }}>
              {serverError}
            </Alert>
          )}
          <Button
            type="submit"
            variant="contained"
            size="large"
            endIcon={<SendRounded />}
            disabled={isSubmitting}
            sx={{ mt: 3 }}
          >
            {isSubmitting ? "Sending…" : "Send message"}
          </Button>
        </motion.form>
      )}
    </AnimatePresence>
  );
}
