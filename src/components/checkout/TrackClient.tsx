"use client";
import { useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion } from "framer-motion";
import Box from "@mui/material/Box";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import Alert from "@mui/material/Alert";
import Typography from "@mui/material/Typography";
import Stepper from "@mui/material/Stepper";
import Step from "@mui/material/Step";
import StepLabel from "@mui/material/StepLabel";
import SearchRounded from "@mui/icons-material/SearchRounded";
import { trackSchema, type TrackInput } from "@/lib/validation";
import { useTrackOrderMutation } from "@/store/api";
import { ORDER_STATUS_LABEL } from "@/lib/types";
import { formatZAR } from "@/lib/money";

const FLOW = ["PENDING_PAYMENT", "PAID", "PACKING", "SHIPPED", "DELIVERED"] as const;

export function TrackClient() {
  const params = useSearchParams();
  const [track, { data, error, isLoading }] = useTrackOrderMutation();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<TrackInput>({
    resolver: zodResolver(trackSchema),
    defaultValues: { number: params.get("number") ?? "", email: "" },
  });

  const errMsg =
    error && "status" in error
      ? error.status === 404
        ? "We couldn't find an order with that number and email. Please check and try again."
        : error.status === 429
          ? "Too many lookups. Please wait a few minutes."
          : "Something went wrong. Please try again."
      : null;

  const activeStep = data ? FLOW.indexOf(data.status as (typeof FLOW)[number]) : -1;

  return (
    <Box>
      <Box
        component="form"
        noValidate
        onSubmit={handleSubmit((v) => track(v))}
        sx={{
          p: { xs: 2.5, md: 3.5 },
          borderRadius: 6,
          border: 1,
          borderColor: "border",
          bgcolor: "background.paper",
          display: "grid",
          gap: 2,
        }}
      >
        <TextField
          label="Order number"
          placeholder="PLP-AB12CD"
          {...register("number")}
          error={!!errors.number}
          helperText={errors.number?.message}
          slotProps={{ htmlInput: { style: { textTransform: "uppercase" } } }}
        />
        <TextField
          label="Email"
          type="email"
          autoComplete="email"
          {...register("email")}
          error={!!errors.email}
          helperText={errors.email?.message}
        />
        <Button
          type="submit"
          variant="contained"
          size="large"
          startIcon={<SearchRounded />}
          disabled={isLoading}
        >
          {isLoading ? "Looking…" : "Track order"}
        </Button>
        {errMsg && (
          <Alert severity="warning" sx={{ borderRadius: 3 }}>
            {errMsg}
          </Alert>
        )}
      </Box>

      {data && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <Box
            sx={{
              mt: 3,
              p: { xs: 2.5, md: 3.5 },
              borderRadius: 6,
              border: 1,
              borderColor: "border",
              bgcolor: "background.paper",
            }}
          >
            <Typography variant="h4" component="h2">
              Order {data.number}
            </Typography>
            <Typography color="text.secondary" sx={{ mb: 3 }}>
              Placed{" "}
              {new Date(data.createdAt).toLocaleDateString("en-ZA", {
                day: "numeric",
                month: "long",
                year: "numeric",
              })}{" "}
              · {formatZAR(data.totalCents)}
            </Typography>
            {activeStep >= 0 ? (
              <Stepper activeStep={activeStep} orientation="vertical">
                {FLOW.map((s) => (
                  <Step key={s} completed={FLOW.indexOf(s) <= activeStep}>
                    <StepLabel>
                      <Typography sx={{ fontWeight: 700 }}>{ORDER_STATUS_LABEL[s]}</Typography>
                      {s === "SHIPPED" && data.trackingNumber && FLOW.indexOf(s) <= activeStep && (
                        <Typography variant="body2" color="text.secondary">
                          {data.courierName}: tracking number <strong>{data.trackingNumber}</strong>
                        </Typography>
                      )}
                    </StepLabel>
                  </Step>
                ))}
              </Stepper>
            ) : (
              <Alert severity="info" sx={{ borderRadius: 3 }}>
                This order is <strong>{ORDER_STATUS_LABEL[data.status]}</strong>. WhatsApp us if you have
                questions.
              </Alert>
            )}
            <Box component="ul" sx={{ mt: 3, pl: 2.5 }}>
              {data.items.map((i, idx) => (
                <li key={idx}>
                  <Typography variant="body2">
                    {i.quantity} × {i.productName}
                    {i.variantName ? ` (${i.variantName})` : ""}
                  </Typography>
                </li>
              ))}
            </Box>
          </Box>
        </motion.div>
      )}
    </Box>
  );
}
