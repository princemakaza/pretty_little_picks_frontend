"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import NextLink from "next/link";
import { useForm, useWatch, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion } from "framer-motion";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import TextField from "@mui/material/TextField";
import MenuItem from "@mui/material/MenuItem";
import Button from "@mui/material/Button";
import Checkbox from "@mui/material/Checkbox";
import FormControlLabel from "@mui/material/FormControlLabel";
import FormHelperText from "@mui/material/FormHelperText";
import ArrowBackRounded from "@mui/icons-material/ArrowBackRounded";
import WhatsApp from "@mui/icons-material/WhatsApp";
import { checkoutDetailsSchema, type CheckoutDetails } from "@/lib/validation";
import { SA_PROVINCES } from "@/lib/types";
import { useAppDispatch, useAppSelector, useCartReady } from "@/store/hooks";
import { selectCartLines, selectMoqIssues, selectStockIssues } from "@/store/slices/cartSlice";
import { backToDetails, orderPrepared, resetCheckout } from "@/store/slices/checkoutSlice";
import { CartLines, useCartRefresh } from "./CartLines";
import { OrderSummary, useTotals } from "./OrderSummary";
import { EmptyCart } from "./EmptyCart";
import { useSiteSettings } from "@/components/common/SiteSettingsContext";
import { API_URL, CHECKOUT_DETAILS_KEY, whatsappLink } from "@/lib/site";
import { formatZAR } from "@/lib/money";
import { newOrderNumber, orderToWhatsAppMessage } from "@/lib/whatsapp-order";
import { OrderRejectedError, recordOrder } from "@/lib/record-order";
import { LogoMark } from "@/components/common/Logo";
import { PayButton } from "@/components/payment/PayButton";

export function CheckoutClient() {
  const dispatch = useAppDispatch();
  const lines = useAppSelector(selectCartLines);
  const hydrated = useCartReady();
  const moqIssues = useAppSelector(selectMoqIssues);
  const stockIssues = useAppSelector(selectStockIssues);
  const checkout = useAppSelector((s) => s.checkout);
  const totals = useTotals();
  const settings = useSiteSettings();
  const router = useRouter();
  useCartRefresh(true);
  const [orderError, setOrderError] = useState("");

  const {
    control,
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CheckoutDetails>({
    resolver: zodResolver(checkoutDetailsSchema),
    defaultValues: {
      name: "",
      businessName: "",
      phone: "",
      email: "",
      addressLine1: "",
      addressLine2: "",
      suburb: "",
      city: "",
      province: "Gauteng",
      postalCode: "",
      notes: "",
      acceptTerms: false as unknown as true,
    },
  });

  // Remember details on this device (handy for repeat resellers)
  useEffect(() => {
    dispatch(resetCheckout());
    try {
      const saved = localStorage.getItem(CHECKOUT_DETAILS_KEY);
      if (saved) reset({ ...JSON.parse(saved), acceptTerms: false });
    } catch {
      /* ignore */
    }
  }, [dispatch, reset]);
  const watched = useWatch({ control });
  useEffect(() => {
    try {
      const { acceptTerms: _a, notes: _n, ...rest } = watched;
      localStorage.setItem(CHECKOUT_DETAILS_KEY, JSON.stringify(rest));
    } catch {
      /* ignore */
    }
  }, [watched]);

  const onSubmit = async (details: CheckoutDetails) => {
    setOrderError("");
    let recorded;
    try {
      recorded = await recordOrder(lines, details);
    } catch (error) {
      if (!(error instanceof OrderRejectedError)) throw error;
      setOrderError(error.message);
      return;
    }
    const orderNumber = recorded?.orderNumber ?? checkout.orderNumber ?? newOrderNumber();
    const money = recorded
      ? { subtotal: recorded.subtotalCents, delivery: recorded.deliveryCents }
      : { subtotal: totals.subtotal, delivery: totals.delivery };
    const message = orderToWhatsAppMessage(orderNumber, lines, money, details);
    dispatch(
      orderPrepared({
        orderNumber,
        whatsappUrl: whatsappLink(settings.whatsappNumber, message),
        recorded: !!recorded,
        totalCents: money.subtotal + money.delivery,
      }),
    );
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  /** WhatsApp opens in a new tab; this tab moves on to the thank-you page */
  const onSent = () => {
    const n = checkout.orderNumber;
    setTimeout(() => router.push(`/checkout/success${n ? `?order=${n}` : ""}`), 400);
  };

  if (!hydrated) {
    return (
      <Box sx={{ display: "grid", gap: 2 }}>
        <div className="plp-shimmer" style={{ height: 320 }} />
      </Box>
    );
  }
  if (lines.length === 0) return <EmptyCart />;

  if (checkout.step === "ready" && checkout.whatsappUrl) {
    const total = formatZAR(checkout.totalCents ?? totals.total);
    const whatsappButton = (contained: boolean) => (
      <Button
        href={checkout.whatsappUrl!}
        target="_blank"
        rel="noopener"
        onClick={onSent}
        variant={contained ? "contained" : "outlined"}
        size="large"
        fullWidth
        startIcon={<WhatsApp />}
        sx={{ mt: contained ? 3 : 1.5 }}
      >
        {contained ? "Send order on WhatsApp" : "Or send it on WhatsApp and pay by EFT"}
      </Button>
    );
    return (
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
        <Box
          sx={{
            maxWidth: 560,
            mx: "auto",
            textAlign: "center",
            p: { xs: 3, md: 5 },
            borderRadius: 6,
            border: 1,
            borderColor: "border",
            bgcolor: "background.paper",
          }}
        >
          <LogoMark size={88} animated />
          <Typography variant="h3" component="h2" sx={{ mt: 2 }}>
            Almost done!
          </Typography>
          {checkout.recorded && checkout.orderNumber ? (
            <>
              <Typography sx={{ mt: 1.5 }}>
                Your order <strong>{checkout.orderNumber}</strong> ({total}) is saved. Pay now on PayFast with
                your card, Instant EFT or another way PayFast offers.
              </Typography>
              <Typography color="text.secondary" sx={{ mt: 1 }}>
                Your packs ship once payment is received. You can also pay later from your account.
              </Typography>
              <PayButton orderNumber={checkout.orderNumber} size="large" fullWidth sx={{ mt: 3 }}>
                {`Pay ${total} now`}
              </PayButton>
              {whatsappButton(false)}
            </>
          ) : (
            <>
              <Typography sx={{ mt: 1.5 }}>
                Your order <strong>{checkout.orderNumber}</strong> ({total}) is ready. Tap the button to send
                it to us on WhatsApp.
              </Typography>
              <Typography color="text.secondary" sx={{ mt: 1 }}>
                We&rsquo;ll confirm stock and reply with payment details. Your packs ship once payment is
                received.
              </Typography>
              {whatsappButton(true)}
            </>
          )}
          <Button
            onClick={() => dispatch(backToDetails())}
            variant="text"
            color="secondary"
            startIcon={<ArrowBackRounded />}
            sx={{ mt: 1 }}
          >
            Edit my details
          </Button>
        </Box>
      </motion.div>
    );
  }

  const blocked = moqIssues.length > 0 || stockIssues.length > 0;
  const err = (k: keyof CheckoutDetails) => ({
    error: !!errors[k],
    helperText: errors[k]?.message as string | undefined,
  });

  return (
    <Box
      component="form"
      noValidate
      onSubmit={handleSubmit(onSubmit)}
      sx={{
        display: "grid",
        gridTemplateColumns: { xs: "1fr", md: "1.25fr 1fr" },
        gap: { xs: 4, md: 5 },
        alignItems: "start",
      }}
    >
      <Box sx={{ display: "grid", gap: 3 }}>
        <Section title="1. Your details">
          <Box sx={{ display: "grid", gap: 2, gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" } }}>
            <TextField
              label="Full name"
              autoComplete="name"
              required
              {...register("name")}
              {...err("name")}
            />
            <TextField
              label="Business name (optional)"
              autoComplete="organization"
              {...register("businessName")}
            />
            <TextField
              label="Cellphone"
              type="tel"
              autoComplete="tel"
              required
              placeholder="069 576 9233"
              {...register("phone")}
              {...err("phone")}
            />
            <TextField
              label="Email"
              type="email"
              autoComplete="email"
              required
              {...register("email")}
              {...err("email")}
            />
          </Box>
        </Section>
        <Section title="2. Delivery address">
          <Box sx={{ display: "grid", gap: 2, gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" } }}>
            <TextField
              label="Street address"
              autoComplete="address-line1"
              required
              sx={{ gridColumn: "1 / -1" }}
              {...register("addressLine1")}
              {...err("addressLine1")}
            />
            <TextField
              label="Complex / unit (optional)"
              autoComplete="address-line2"
              sx={{ gridColumn: "1 / -1" }}
              {...register("addressLine2")}
            />
            <TextField label="Suburb" autoComplete="address-level3" {...register("suburb")} />
            <TextField
              label="City / town"
              autoComplete="address-level2"
              required
              {...register("city")}
              {...err("city")}
            />
            <Controller
              name="province"
              control={control}
              render={({ field }) => (
                <TextField select label="Province" required {...field} {...err("province")}>
                  {SA_PROVINCES.map((p) => (
                    <MenuItem key={p} value={p}>
                      {p}
                    </MenuItem>
                  ))}
                </TextField>
              )}
            />
            <TextField
              label="Postal code"
              autoComplete="postal-code"
              required
              slotProps={{ htmlInput: { inputMode: "numeric", maxLength: 4 } }}
              {...register("postalCode")}
              {...err("postalCode")}
            />
            <TextField
              label="Delivery notes (optional)"
              multiline
              minRows={2}
              sx={{ gridColumn: "1 / -1" }}
              {...register("notes")}
            />
          </Box>
        </Section>
      </Box>

      <Box sx={{ position: { md: "sticky" }, top: { md: 100 } }}>
        <Section title="3. Your order">
          <CartLines compact />
          <OrderSummary />
          <Controller
            name="acceptTerms"
            control={control}
            render={({ field }) => (
              <Box sx={{ mt: 2 }}>
                <FormControlLabel
                  control={
                    <Checkbox checked={!!field.value} onChange={(e) => field.onChange(e.target.checked)} />
                  }
                  label={
                    <Typography variant="body2">
                      I&rsquo;m buying to resell and accept the{" "}
                      <NextLink href="/terms" target="_blank">
                        terms
                      </NextLink>{" "}
                      and{" "}
                      <NextLink href="/returns" target="_blank">
                        returns policy
                      </NextLink>
                      .
                    </Typography>
                  }
                />
                {errors.acceptTerms && <FormHelperText error>{errors.acceptTerms.message}</FormHelperText>}
              </Box>
            )}
          />
          <Button
            type="submit"
            variant="contained"
            size="large"
            fullWidth
            startIcon={API_URL ? undefined : <WhatsApp />}
            disabled={blocked || isSubmitting}
            sx={{ mt: 2 }}
          >
            {API_URL
              ? `Place order: ${formatZAR(totals.total)}`
              : `Order ${formatZAR(totals.total)} on WhatsApp`}
          </Button>
          {orderError && (
            <FormHelperText error role="alert" sx={{ textAlign: "center" }}>
              {orderError}
            </FormHelperText>
          )}
          <Typography variant="body2" color="text.secondary" sx={{ mt: 1, textAlign: "center" }}>
            {API_URL
              ? "Next, pay securely on PayFast, or send your order on WhatsApp and pay by EFT."
              : "We\u2019ll reply on WhatsApp with payment details. Nothing is charged on this website."}
          </Typography>
        </Section>
      </Box>
    </Box>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <Box
      sx={{
        p: { xs: 2.5, md: 3.5 },
        borderRadius: 6,
        border: 1,
        borderColor: "border",
        bgcolor: "background.paper",
      }}
    >
      <Typography variant="h4" component="h2" sx={{ mb: 2.5 }}>
        {title}
      </Typography>
      {children}
    </Box>
  );
}
