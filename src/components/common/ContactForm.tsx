"use client";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AnimatePresence, motion } from "framer-motion";
import Box from "@mui/material/Box";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";
import WhatsApp from "@mui/icons-material/WhatsApp";
import { enquirySchema, type EnquiryInput } from "@/lib/validation";
import { useSiteSettings } from "./SiteSettingsContext";
import { whatsappLink } from "@/lib/site";
import { LogoMark } from "./Logo";

function toMessage(v: EnquiryInput): string {
  return [
    `Hi Pretty Little Picks! ✦ My name is ${v.name}.`,
    ...(v.subject ? [`*${v.subject}*`] : []),
    "",
    v.message,
    ...(v.phone ? ["", `My number: ${v.phone}`] : []),
  ].join("\n");
}

/** Contact form that opens WhatsApp with the message filled in (no server needed). */
export function ContactForm() {
  const { whatsappNumber } = useSiteSettings();
  const [sentUrl, setSentUrl] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<EnquiryInput>({
    resolver: zodResolver(enquirySchema),
    defaultValues: { name: "", phone: "", subject: "", message: "" },
  });

  const onSubmit = (values: EnquiryInput) => {
    const url = whatsappLink(whatsappNumber, toMessage(values));
    setSentUrl(url);
    // New tab where allowed; otherwise open WhatsApp in this tab
    if (!window.open(url, "_blank", "noopener")) window.location.assign(url);
  };

  return (
    <AnimatePresence mode="wait">
      {sentUrl ? (
        <motion.div key="done" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}>
          <Box sx={{ textAlign: "center", py: 6 }}>
            <LogoMark size={96} animated />
            <Typography variant="h4" component="p" sx={{ mt: 2 }}>
              Nearly there! ✦
            </Typography>
            <Typography color="text.secondary" sx={{ mt: 1 }}>
              WhatsApp has opened with your message. Tap <strong>Send</strong> and we&rsquo;ll get back to you
              soon.
            </Typography>
            <Button
              href={sentUrl}
              target="_blank"
              rel="noopener"
              variant="outlined"
              startIcon={<WhatsApp />}
              sx={{ mt: 3 }}
            >
              WhatsApp didn&rsquo;t open? Tap here
            </Button>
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
            <TextField label="Phone (optional)" type="tel" autoComplete="tel" {...register("phone")} />
            <TextField label="Subject (optional)" sx={{ gridColumn: "1 / -1" }} {...register("subject")} />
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
          </Box>
          <Button type="submit" variant="contained" size="large" startIcon={<WhatsApp />} sx={{ mt: 3 }}>
            Send on WhatsApp
          </Button>
        </motion.form>
      )}
    </AnimatePresence>
  );
}
