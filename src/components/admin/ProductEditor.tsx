"use client";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { useForm, useFieldArray, Controller, useWatch, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import TextField from "@mui/material/TextField";
import MenuItem from "@mui/material/MenuItem";
import Button from "@mui/material/Button";
import IconButton from "@mui/material/IconButton";
import Switch from "@mui/material/Switch";
import FormControlLabel from "@mui/material/FormControlLabel";
import InputAdornment from "@mui/material/InputAdornment";
import Alert from "@mui/material/Alert";
import AddRounded from "@mui/icons-material/AddRounded";
import DeleteOutlineRounded from "@mui/icons-material/DeleteOutlineRounded";
import SaveRounded from "@mui/icons-material/SaveRounded";
import { productInputSchema, type ProductInput } from "@/lib/validation";
import { PRODUCT_STATUS_LABEL, PRODUCT_STATUSES, type PublicProduct } from "@/lib/types";
import { saveProduct } from "@/app/actions/admin";
import { useAppDispatch } from "@/store/hooks";
import { showToast } from "@/store/slices/uiSlice";
import { ImageUploader, uploadFile } from "./ImageUploader";
import { ProductCard } from "@/components/shop/ProductCard";
import { effectiveStatus } from "@/lib/pricing";

const slugify = (s: string) =>
  s
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

function Section({ title, children, hint }: { title: string; hint?: string; children: React.ReactNode }) {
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
      <Box sx={{ mt: 2 }}>{children}</Box>
    </Box>
  );
}

export function ProductEditor({
  id,
  initial,
  categories,
  lowStockThreshold,
}: {
  id: string | null;
  initial: ProductInput;
  categories: { id: string; name: string }[];
  lowStockThreshold: number;
}) {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const [saving, start] = useTransition();
  const {
    control,
    register,
    handleSubmit,
    setValue,
    getValues,
    formState: { errors, isDirty },
  } = useForm<ProductInput>({
    resolver: zodResolver(productInputSchema) as Resolver<ProductInput>,
    defaultValues: initial,
  });
  const inside = useFieldArray({ control, name: "inside" });
  const variants = useFieldArray({ control, name: "variants", keyName: "_key" });
  const w = useWatch({ control });

  const onSubmit = (values: ProductInput) =>
    start(async () => {
      const r = await saveProduct(id, values);
      if (!r.ok) return void dispatch(showToast(r.error, "error"));
      dispatch(showToast("Saved ✦"));
      if (!id && r.data) router.replace(`/admin/products/${r.data.id}`);
      else router.refresh();
    });

  // Live preview built from the form state
  const vs = (w.variants ?? []).map((v, i) => ({
    id: v?.id ?? `new-${i}`,
    name: v?.name ?? "",
    colorHex: /^#[0-9a-f]{6}$/i.test(v?.colorHex ?? "") ? v!.colorHex! : "#EC6A9C",
    imageUrl: v?.imageUrl || null,
    stock: Number(v?.stock) || 0,
  }));
  const stock = vs.length ? vs.reduce((s, v) => s + v.stock, 0) : Number(w.stock) || 0;
  const preview: PublicProduct = {
    id: "preview",
    slug: w.slug || "preview",
    name: w.name || "Product name",
    shortDescription: w.shortDescription || "Short description shows here.",
    description: "",
    priceCents: Math.round((Number(w.priceRands) || 0) * 100),
    moq: Number(w.moq) || 1,
    inside: [],
    featured: !!w.featured,
    category: null,
    status: effectiveStatus(w.status ?? "IN_STOCK", stock, lowStockThreshold),
    stock,
    images: (w.images ?? [])
      .filter((i) => i?.url)
      .map((i, n) => ({ id: String(n), url: i!.url!, alt: i!.alt ?? "" })),
    variants: vs,
  };

  const imageOptions = (w.images ?? []).map((i) => i?.url).filter(Boolean) as string[];

  return (
    <Box
      component="form"
      noValidate
      onSubmit={handleSubmit(onSubmit, () =>
        dispatch(showToast("Please fix the highlighted fields", "error")),
      )}
      sx={{
        display: "grid",
        gridTemplateColumns: { xs: "1fr", lg: "1fr 340px" },
        gap: 3,
        alignItems: "start",
        "& > *": { minWidth: 0 },
      }}
    >
      <Box sx={{ display: "grid", gap: 2.5 }}>
        <Section title="Basics">
          <Box sx={{ display: "grid", gap: 2, gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" } }}>
            <TextField
              label="Name"
              required
              {...register("name", {
                onChange: (e) => {
                  if (!id && !getValues("slug")) setValue("slug", slugify(e.target.value));
                },
              })}
              error={!!errors.name}
              helperText={errors.name?.message}
            />
            <TextField
              label="URL slug"
              required
              {...register("slug")}
              error={!!errors.slug}
              helperText={errors.slug?.message ?? `/shop/${w.slug || "…"}`}
            />
            <TextField
              label="Short description"
              required
              sx={{ gridColumn: "1 / -1" }}
              {...register("shortDescription")}
              error={!!errors.shortDescription}
              helperText={errors.shortDescription?.message ?? "Shown on product cards"}
            />
            <TextField
              label="Full description"
              required
              multiline
              minRows={4}
              sx={{ gridColumn: "1 / -1" }}
              {...register("description")}
              error={!!errors.description}
              helperText={errors.description?.message ?? "Leave a blank line between paragraphs"}
            />
            <Controller
              name="categoryId"
              control={control}
              render={({ field }) => (
                <TextField select label="Category" {...field} value={field.value ?? ""}>
                  <MenuItem value="">None</MenuItem>
                  {categories.map((c) => (
                    <MenuItem key={c.id} value={c.id}>
                      {c.name}
                    </MenuItem>
                  ))}
                </TextField>
              )}
            />
            <Controller
              name="featured"
              control={control}
              render={({ field }) => (
                <FormControlLabel
                  control={
                    <Switch checked={field.value} onChange={(e) => field.onChange(e.target.checked)} />
                  }
                  label="Featured on home page"
                />
              )}
            />
          </Box>
        </Section>

        <Section title="Price, minimum order and stock">
          <Box sx={{ display: "grid", gap: 2, gridTemplateColumns: { xs: "1fr 1fr", sm: "repeat(4, 1fr)" } }}>
            <TextField
              label="Price per pack"
              type="number"
              required
              slotProps={{
                input: { startAdornment: <InputAdornment position="start">R</InputAdornment> },
                htmlInput: { step: "0.01", min: 0 },
              }}
              {...register("priceRands", { valueAsNumber: true })}
              error={!!errors.priceRands}
              helperText={errors.priceRands?.message}
            />
            <TextField
              label="Minimum order (MOQ)"
              type="number"
              required
              slotProps={{ htmlInput: { min: 1 } }}
              {...register("moq", { valueAsNumber: true })}
              error={!!errors.moq}
              helperText={errors.moq?.message}
            />
            <Controller
              name="status"
              control={control}
              render={({ field }) => (
                <TextField
                  select
                  label="Status"
                  {...field}
                  helperText="In stock switches to Low stock automatically"
                >
                  {PRODUCT_STATUSES.map((s) => (
                    <MenuItem key={s} value={s}>
                      {PRODUCT_STATUS_LABEL[s]}
                    </MenuItem>
                  ))}
                </TextField>
              )}
            />
            <TextField
              label="Stock (no colourways)"
              type="number"
              disabled={variants.fields.length > 0}
              helperText={variants.fields.length ? "Set per colourway below" : undefined}
              slotProps={{ htmlInput: { min: 0 } }}
              {...register("stock", { valueAsNumber: true })}
            />
          </Box>
        </Section>

        <Section
          title="What's inside"
          hint="One item per line, e.g. “Hand lotion”. Icons are matched automatically."
        >
          <Box sx={{ display: "grid", gap: 1 }}>
            {inside.fields.map((f, i) => (
              <Box key={f.id} sx={{ display: "flex", gap: 1 }}>
                <TextField
                  size="small"
                  label={`Item ${i + 1}`}
                  {...register(`inside.${i}.value`)}
                  error={!!errors.inside?.[i]?.value}
                />
                <IconButton aria-label={`Remove item ${i + 1}`} onClick={() => inside.remove(i)}>
                  <DeleteOutlineRounded />
                </IconButton>
              </Box>
            ))}
            <Button
              startIcon={<AddRounded />}
              onClick={() => inside.append({ value: "" })}
              sx={{ justifySelf: "start" }}
            >
              Add item
            </Button>
          </Box>
        </Section>

        <Section title="Photos">
          <Controller
            name="images"
            control={control}
            render={({ field }) => (
              <ImageUploader value={field.value} onChange={field.onChange} defaultAlt={w.name ?? ""} />
            )}
          />
        </Section>

        <Section title="Colourways" hint="Optional. Each colourway has its own photo and stock count.">
          <Box sx={{ display: "grid", gap: 1.5 }}>
            {variants.fields.map((f, i) => (
              <Box
                key={f._key}
                sx={{
                  display: "grid",
                  gap: 1.5,
                  gridTemplateColumns: { xs: "1fr 1fr", sm: "1.2fr 110px 90px 1.4fr auto" },
                  alignItems: "center",
                  p: 1.5,
                  borderRadius: 4,
                  border: 1,
                  borderColor: "border",
                }}
              >
                <TextField
                  size="small"
                  label="Name"
                  {...register(`variants.${i}.name`)}
                  error={!!errors.variants?.[i]?.name}
                />
                <Controller
                  name={`variants.${i}.colorHex`}
                  control={control}
                  render={({ field }) => (
                    <Box sx={{ display: "flex", gap: 1, alignItems: "center" }}>
                      <input
                        type="color"
                        aria-label="Colour"
                        value={field.value}
                        onChange={(e) => field.onChange(e.target.value)}
                        style={{ width: 40, height: 40, border: "none", background: "none", padding: 0 }}
                      />
                      <Typography variant="body2">{field.value}</Typography>
                    </Box>
                  )}
                />
                <TextField
                  size="small"
                  type="number"
                  label="Stock"
                  slotProps={{ htmlInput: { min: 0 } }}
                  {...register(`variants.${i}.stock`, { valueAsNumber: true })}
                />
                <Controller
                  name={`variants.${i}.imageUrl`}
                  control={control}
                  render={({ field }) => (
                    <Box sx={{ display: "flex", gap: 1 }}>
                      <TextField select size="small" label="Photo" {...field} value={field.value ?? ""}>
                        <MenuItem value="">None</MenuItem>
                        {[...new Set([...imageOptions, ...(field.value ? [field.value] : [])])].map((u) => (
                          <MenuItem key={u} value={u}>
                            {u.split("/").pop()?.slice(0, 28)}
                          </MenuItem>
                        ))}
                      </TextField>
                      <Button component="label" size="small" variant="outlined" sx={{ flexShrink: 0 }}>
                        Upload
                        <input
                          hidden
                          type="file"
                          accept="image/*"
                          onChange={async (e) => {
                            const file = e.target.files?.[0];
                            if (!file) return;
                            try {
                              field.onChange(await uploadFile(file));
                            } catch (err) {
                              dispatch(showToast((err as Error).message, "error"));
                            }
                          }}
                        />
                      </Button>
                    </Box>
                  )}
                />
                <IconButton aria-label={`Remove colourway ${i + 1}`} onClick={() => variants.remove(i)}>
                  <DeleteOutlineRounded />
                </IconButton>
              </Box>
            ))}
            <Button
              startIcon={<AddRounded />}
              onClick={() => variants.append({ name: "", colorHex: "#EC6A9C", imageUrl: "", stock: 0 })}
              sx={{ justifySelf: "start" }}
            >
              Add colourway
            </Button>
          </Box>
        </Section>

        <Section title="SEO" hint="Optional. Used by Google and when sharing links.">
          <Box sx={{ display: "grid", gap: 2 }}>
            <TextField
              label="SEO title"
              {...register("seoTitle")}
              helperText={`${(w.seoTitle ?? "").length}/70`}
            />
            <TextField
              label="SEO description"
              multiline
              minRows={2}
              {...register("seoDescription")}
              helperText={`${(w.seoDescription ?? "").length}/170`}
            />
          </Box>
        </Section>
      </Box>

      <Box sx={{ position: { lg: "sticky" }, top: { lg: 88 }, display: "grid", gap: 2 }}>
        <Typography variant="h5" component="h2">
          Live preview
        </Typography>
        <Box sx={{ pointerEvents: "none" }} aria-hidden>
          <ProductCard product={preview} />
        </Box>
        {Object.keys(errors).length > 0 && <Alert severity="error">Some fields need attention.</Alert>}
        <Button type="submit" variant="contained" size="large" startIcon={<SaveRounded />} disabled={saving}>
          {saving ? "Saving…" : id ? (isDirty ? "Save changes" : "Saved") : "Create product"}
        </Button>
        {id && (
          <Button href={`/shop/${w.slug}`} target="_blank" variant="outlined">
            View in shop
          </Button>
        )}
      </Box>
    </Box>
  );
}
