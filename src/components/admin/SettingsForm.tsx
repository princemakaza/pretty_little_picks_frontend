"use client";
import { useTransition } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { useForm, useWatch, Controller, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import Switch from "@mui/material/Switch";
import FormControlLabel from "@mui/material/FormControlLabel";
import InputAdornment from "@mui/material/InputAdornment";
import MenuItem from "@mui/material/MenuItem";
import Alert from "@mui/material/Alert";
import SaveRounded from "@mui/icons-material/SaveRounded";
import { z } from "zod";
import { settingsSchema, pressLabel, type SiteSettings } from "@/lib/settings-schema";
import { updateSettings } from "@/app/actions/admin";
import { useAppDispatch } from "@/store/hooks";
import { showToast } from "@/store/slices/uiSlice";
import { uploadFile } from "./ImageUploader";

// The form edits money in rands; it's converted to cents on save.
const formSchema = settingsSchema
  .omit({
    deliveryFeeCents: true,
    freeDeliveryThresholdCents: true,
    profitBuyCents: true,
    profitSellCents: true,
  })
  .extend({
    deliveryFee: z.number().min(0),
    freeDeliveryThreshold: z.number().min(0).nullable(),
    profitBuy: z.number().min(0),
    profitSell: z.number().min(0),
  });
type FormValues = z.infer<typeof formSchema>;

function Section({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  return (
    <Box
      sx={{
        p: { xs: 2, md: 3 },
        borderRadius: 5,
        border: 1,
        borderColor: "border",
        bgcolor: "background.paper",
      }}
    >
      <Typography variant="h5" component="h2">
        {title}
      </Typography>
      {hint && (
        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
          {hint}
        </Typography>
      )}
      <Box sx={{ mt: 2, display: "grid", gap: 2, gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" } }}>
        {children}
      </Box>
    </Box>
  );
}

export function SettingsForm({
  initial,
  envSandbox,
  payfastConfigured,
}: {
  initial: SiteSettings;
  envSandbox: boolean;
  payfastConfigured: boolean;
}) {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const [saving, start] = useTransition();
  const { deliveryFeeCents, freeDeliveryThresholdCents, profitBuyCents, profitSellCents, ...rest } = initial;
  const {
    control,
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema) as Resolver<FormValues>,
    defaultValues: {
      ...rest,
      deliveryFee: deliveryFeeCents / 100,
      freeDeliveryThreshold: freeDeliveryThresholdCents == null ? null : freeDeliveryThresholdCents / 100,
      profitBuy: profitBuyCents / 100,
      profitSell: profitSellCents / 100,
    },
  });
  const [founderPhoto, pressDate, pressShow, payfastMode] = useWatch({
    control,
    name: ["founderPhoto", "pressDate", "pressShow", "payfastMode"],
  });

  const onSubmit = (v: FormValues) =>
    start(async () => {
      const { deliveryFee, freeDeliveryThreshold, profitBuy, profitSell, ...others } = v;
      const r = await updateSettings({
        ...others,
        deliveryFeeCents: Math.round(deliveryFee * 100),
        freeDeliveryThresholdCents: freeDeliveryThreshold ? Math.round(freeDeliveryThreshold * 100) : null,
        profitBuyCents: Math.round(profitBuy * 100),
        profitSellCents: Math.round(profitSell * 100),
      });
      dispatch(showToast(r.ok ? "Settings saved ✦" : r.error, r.ok ? "success" : "error"));
      if (r.ok) router.refresh();
    });

  const sw = (name: "announcementEnabled" | "pressEnabled", label: string) => (
    <Controller
      name={name}
      control={control}
      render={({ field }) => (
        <FormControlLabel
          control={<Switch checked={field.value} onChange={(e) => field.onChange(e.target.checked)} />}
          label={label}
        />
      )}
    />
  );
  const rands = {
    input: { startAdornment: <InputAdornment position="start">R</InputAdornment> },
    htmlInput: { step: "0.01", min: 0 },
  };
  const e = (k: keyof FormValues) => ({
    error: !!errors[k],
    helperText: errors[k]?.message as string | undefined,
  });

  return (
    <Box
      component="form"
      noValidate
      onSubmit={handleSubmit(onSubmit, () =>
        dispatch(showToast("Please fix the highlighted fields", "error")),
      )}
      sx={{ display: "grid", gap: 2.5 }}
    >
      <Section title="Announcement bar">
        {sw("announcementEnabled", "Show announcement bar")}
        <TextField
          label="Text"
          sx={{ gridColumn: "1 / -1" }}
          {...register("announcement")}
          {...e("announcement")}
        />
      </Section>

      <Section
        title="TV feature (Our Space, SABC 2)"
        hint={`Currently shows: “${pressLabel(pressDate || initial.pressDate).label} ${pressShow}”. It switches to “As seen on” automatically on the air date.`}
      >
        {sw("pressEnabled", "Show TV feature")}
        <TextField
          label="Air date"
          type="date"
          slotProps={{ inputLabel: { shrink: true } }}
          {...register("pressDate")}
          {...e("pressDate")}
        />
        <TextField label="Show name" {...register("pressShow")} />
        <TextField label="Channel" {...register("pressChannel")} />
        <TextField
          label="Short blurb"
          multiline
          minRows={2}
          sx={{ gridColumn: "1 / -1" }}
          {...register("pressBlurb")}
        />
      </Section>

      <Section
        title="Founder (privacy)"
        hint="Our founder is a minor: use a first name only (or leave blank to show “our young founder”). Never add a surname, school, suburb or personal contact details."
      >
        <TextField
          label="First name (optional)"
          {...register("founderName")}
          helperText="Only the first word is shown"
        />
        <Box sx={{ display: "flex", gap: 2, alignItems: "center" }}>
          {founderPhoto ? (
            <Box
              sx={{
                position: "relative",
                width: 72,
                height: 90,
                borderRadius: 3,
                overflow: "hidden",
                flexShrink: 0,
              }}
            >
              <Image
                src={founderPhoto}
                alt="Founder photo preview"
                fill
                sizes="72px"
                style={{ objectFit: "cover" }}
              />
            </Box>
          ) : (
            <Typography variant="body2" color="text.secondary">
              Photo hidden
            </Typography>
          )}
          <Button component="label" variant="outlined" size="small">
            Upload photo
            <input
              hidden
              type="file"
              accept="image/*"
              onChange={async (ev) => {
                const f = ev.target.files?.[0];
                if (f) setValue("founderPhoto", await uploadFile(f), { shouldDirty: true });
              }}
            />
          </Button>
          {founderPhoto && (
            <Button
              size="small"
              color="error"
              onClick={() => setValue("founderPhoto", "", { shouldDirty: true })}
            >
              Remove
            </Button>
          )}
        </Box>
        <TextField
          label="Our story text"
          multiline
          minRows={6}
          sx={{ gridColumn: "1 / -1" }}
          {...register("founderStory")}
          helperText="Leave a blank line between paragraphs"
        />
      </Section>

      <Section
        title="Contact and socials"
        hint="All contact routes go to the business, never to the founder."
      >
        <TextField
          label="Business WhatsApp number"
          {...register("whatsappNumber")}
          {...e("whatsappNumber")}
        />
        <TextField label="Business email (optional)" {...register("contactEmail")} {...e("contactEmail")} />
        <TextField label="TikTok handle" {...register("tiktokHandle")} />
        <TextField label="TikTok URL" {...register("tiktokUrl")} {...e("tiktokUrl")} />
        <TextField label="Instagram URL (optional)" {...register("instagramUrl")} {...e("instagramUrl")} />
        <TextField label="Facebook URL (optional)" {...register("facebookUrl")} {...e("facebookUrl")} />
      </Section>

      <Section title="Delivery and stock">
        <TextField
          label="Flat delivery fee"
          type="number"
          slotProps={rands}
          {...register("deliveryFee", { valueAsNumber: true })}
          {...e("deliveryFee")}
        />
        <Controller
          name="freeDeliveryThreshold"
          control={control}
          render={({ field }) => (
            <TextField
              label="Free delivery over (blank = never)"
              type="number"
              slotProps={rands}
              value={field.value ?? ""}
              onChange={(ev) => field.onChange(ev.target.value === "" ? null : Number(ev.target.value))}
            />
          )}
        />
        <TextField label="Delivery estimate" {...register("deliveryEstimate")} />
        <TextField
          label="Low-stock threshold (packs)"
          type="number"
          {...register("lowStockThreshold", { valueAsNumber: true })}
          helperText="In-stock items at or below this show “Low stock”"
        />
      </Section>

      <Section title="Profit example (home page)">
        <TextField
          label="Buy at"
          type="number"
          slotProps={rands}
          {...register("profitBuy", { valueAsNumber: true })}
        />
        <TextField
          label="Sell at"
          type="number"
          slotProps={rands}
          {...register("profitSell", { valueAsNumber: true })}
        />
      </Section>

      <Section title="Payments (PayFast)" hint="Merchant keys live in environment variables, never here.">
        <Controller
          name="payfastMode"
          control={control}
          render={({ field }) => (
            <TextField select label="Mode" {...field}>
              <MenuItem value="sandbox">Sandbox (test payments)</MenuItem>
              <MenuItem value="live">Live (real payments)</MenuItem>
            </TextField>
          )}
        />
        <Box>
          {!payfastConfigured && <Alert severity="error">PAYFAST_MERCHANT_ID is not set.</Alert>}
          {payfastMode === "live" && envSandbox && (
            <Alert severity="warning">
              The server has PAYFAST_SANDBOX=true, so payments still go to the sandbox. Set it to false with
              live keys to take real payments.
            </Alert>
          )}
          {payfastMode === "sandbox" && <Alert severity="info">Test mode: no real money moves.</Alert>}
        </Box>
      </Section>

      <Box sx={{ position: "sticky", bottom: 16, display: "flex", justifyContent: "flex-end" }}>
        <Button
          type="submit"
          variant="contained"
          size="large"
          startIcon={<SaveRounded />}
          disabled={saving}
          sx={{ boxShadow: 6 }}
        >
          {saving ? "Saving…" : "Save settings"}
        </Button>
      </Box>
    </Box>
  );
}
