"use client";
import { useState } from "react";
import Alert from "@mui/material/Alert";
import Autocomplete from "@mui/material/Autocomplete";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import FormControlLabel from "@mui/material/FormControlLabel";
import IconButton from "@mui/material/IconButton";
import MenuItem from "@mui/material/MenuItem";
import Switch from "@mui/material/Switch";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import DeleteOutlineRounded from "@mui/icons-material/DeleteOutlineRounded";
import { slugify, type AdminProduct, type AdminStatus } from "@/lib/admin-types";
import { backend, errorText } from "@/lib/backend";
import { centsToDecimalString, randsToCents } from "@/lib/money";
import { useAppDispatch } from "@/store/hooks";
import { showToast } from "@/store/slices/uiSlice";
import { ProductPhotos } from "./ProductPhotos";

const STATUSES: Record<AdminStatus, string> = {
  IN_STOCK: "For sale",
  COMING_SOON: "Coming soon",
  OUT_OF_STOCK: "Out of stock",
  HIDDEN: "Hidden from the shop",
};

type Colour = { key: string; id: string | null; name: string; colorHex: string; stock: string };

function toForm(p: AdminProduct | null) {
  return {
    name: p?.name ?? "",
    shortDescription: p?.shortDescription ?? "",
    description: p?.description ?? "",
    price: p ? centsToDecimalString(p.priceCents) : "",
    moq: String(p?.moq ?? 6),
    inside: p?.inside.join("\n") ?? "",
    category: p?.category.name ?? "",
    featured: p?.featured ?? false,
    status: p?.status ?? ("IN_STOCK" as AdminStatus),
    stock: String(p?.stock ?? 0),
    colours: (p?.variants ?? []).map((v): Colour => ({
      key: v.id,
      id: v.id,
      name: v.name,
      colorHex: v.colorHex,
      stock: String(v.stock),
    })),
  };
}
type Form = ReturnType<typeof toForm>;

const wholeNumber = (text: string, min: number) => /^\d+$/.test(text.trim()) && Number(text) >= min;

/** What the backend expects, or a message saying what to fix */
function toPayload(form: Form):
  | { error: string }
  | {
      payload: Omit<AdminProduct, "slug" | "images" | "variants"> & {
        variants: { id: string; name: string; colorHex: string; stock: number }[];
      };
    } {
  const name = form.name.trim();
  const category = form.category.trim();
  const price = form.price.trim().replace(/^R\s*/i, "").replace(",", ".");
  if (!slugify(name)) return { error: "Give the product a name." };
  if (!/^\d+(\.\d{1,2})?$/.test(price) || Number(price) <= 0) return { error: "Enter a price, e.g. 30.00" };
  if (!wholeNumber(form.moq, 1)) return { error: "The minimum order must be 1 or more." };
  if (!slugify(category)) return { error: "Choose or type a category." };
  if (!form.colours.length && !wholeNumber(form.stock, 0)) return { error: "Stock must be a whole number." };
  const ids = new Set<string>();
  const variants = [];
  for (const c of form.colours) {
    const id = c.id ?? slugify(c.name);
    if (!id) return { error: "Give every colour a name." };
    if (ids.has(id)) return { error: `The colour "${c.name}" is there twice.` };
    if (!wholeNumber(c.stock, 0)) return { error: `Stock for "${c.name}" must be a whole number.` };
    ids.add(id);
    variants.push({ id, name: c.name.trim() || id, colorHex: c.colorHex, stock: Number(c.stock) });
  }
  return {
    payload: {
      name,
      shortDescription: form.shortDescription.trim(),
      description: form.description.trim(),
      priceCents: randsToCents(Number(price)),
      moq: Number(form.moq),
      inside: form.inside
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean),
      category: { name: category, slug: slugify(category) },
      featured: form.featured,
      status: form.status,
      stock: form.colours.length ? 0 : Number(form.stock),
      variants,
    },
  };
}

export function ProductDialog({
  initial,
  categories,
  onChanged,
  onClose,
}: {
  initial: AdminProduct | null;
  categories: string[];
  onChanged: () => void;
  onClose: () => void;
}) {
  const dispatch = useAppDispatch();
  const [product, setProduct] = useState(initial);
  const [form, setForm] = useState<Form>(() => toForm(initial));
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const set = <K extends keyof Form>(key: K, value: Form[K]) => setForm((f) => ({ ...f, [key]: value }));
  const setColour = (key: string, change: Partial<Colour>) =>
    set(
      "colours",
      form.colours.map((c) => (c.key === key ? { ...c, ...change } : c)),
    );
  const text = (key: "name" | "shortDescription" | "description" | "price" | "moq" | "inside" | "stock") => ({
    value: form[key],
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => set(key, e.target.value),
  });

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    const result = toPayload(form);
    if ("error" in result) {
      setError(result.error);
      return;
    }
    setBusy(true);
    setError(null);
    try {
      if (product) {
        // Send only what changed, so packs sold while this was open aren't put back into stock
        const before = toPayload(toForm(product));
        const old: Record<string, unknown> = "payload" in before ? before.payload : {};
        const changes = Object.fromEntries(
          Object.entries(result.payload).filter(([k, v]) => JSON.stringify(v) !== JSON.stringify(old[k])),
        );
        if (Object.keys(changes).length) {
          await backend(`/admin/products/${product.slug}`, { method: "PATCH", body: changes });
          onChanged();
        }
        dispatch(showToast(`${result.payload.name} saved`));
        onClose();
      } else {
        const created = await backend<AdminProduct>("/admin/products", {
          method: "POST",
          body: { slug: slugify(form.name), ...result.payload },
        });
        onChanged();
        setProduct(created);
        setForm(toForm(created));
        dispatch(showToast(`${created.name} added. Now add its photos.`));
      }
    } catch (err) {
      setError(errorText(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open onClose={busy ? undefined : onClose} fullWidth maxWidth="sm" scroll="body">
      <Box component="form" noValidate onSubmit={save}>
        <DialogTitle>{product ? `Edit ${product.name}` : "Add product"}</DialogTitle>
        <DialogContent sx={{ display: "grid", gap: 2.5 }}>
          {product ? (
            <ProductPhotos
              product={product}
              onChange={(next) => {
                setProduct((p) => p && { ...p, images: next.images, variants: mergePhotos(p, next) });
                onChanged();
              }}
            />
          ) : (
            <Alert severity="info">Fill in the details first. You can add photos right after saving.</Alert>
          )}
          <TextField label="Name" required {...text("name")} />
          <TextField
            label="Short description"
            helperText="Shown in the shop list"
            multiline
            {...text("shortDescription")}
            slotProps={{ htmlInput: { maxLength: 300 } }}
          />
          <TextField
            label="Full description"
            multiline
            minRows={3}
            {...text("description")}
            slotProps={{ htmlInput: { maxLength: 5000 } }}
          />
          <TextField
            label="What's inside"
            helperText="One item per line"
            multiline
            minRows={3}
            {...text("inside")}
          />
          <Box sx={{ display: "grid", gap: 2, gridTemplateColumns: "1fr 1fr" }}>
            <TextField
              label="Price per pack (R)"
              required
              {...text("price")}
              slotProps={{ htmlInput: { inputMode: "decimal" } }}
            />
            <TextField
              label="Minimum order"
              required
              {...text("moq")}
              slotProps={{ htmlInput: { inputMode: "numeric" } }}
            />
          </Box>
          <Autocomplete
            freeSolo
            options={categories}
            inputValue={form.category}
            onInputChange={(_, value) => set("category", value)}
            renderInput={(params) => (
              <TextField {...params} label="Category" required helperText="Choose one, or type a new one" />
            )}
          />
          <TextField
            select
            label="Status"
            value={form.status}
            onChange={(e) => set("status", e.target.value as AdminStatus)}
          >
            {Object.entries(STATUSES).map(([value, label]) => (
              <MenuItem key={value} value={value}>
                {label}
              </MenuItem>
            ))}
          </TextField>
          <FormControlLabel
            control={<Switch checked={form.featured} onChange={(e) => set("featured", e.target.checked)} />}
            label="Feature on the home page"
          />

          <Box component="fieldset" sx={{ border: 0, p: 0, m: 0, display: "grid", gap: 1.5 }}>
            <Typography component="legend" sx={{ fontWeight: 800, mb: 1 }}>
              {form.colours.length ? "Colours and stock" : "Stock"}
            </Typography>
            {!form.colours.length && (
              <TextField
                label="Packs in stock"
                {...text("stock")}
                slotProps={{ htmlInput: { inputMode: "numeric" } }}
              />
            )}
            {form.colours.map((c, i) => (
              <Box key={c.key} sx={{ display: "flex", gap: 1, alignItems: "center" }}>
                <Box
                  component="input"
                  type="color"
                  value={c.colorHex}
                  aria-label={`Shade of colour ${i + 1}`}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    setColour(c.key, { colorHex: e.target.value })
                  }
                  sx={{
                    width: 44,
                    height: 44,
                    flexShrink: 0,
                    p: 0.25,
                    border: 1,
                    borderColor: "border",
                    borderRadius: 2,
                    bgcolor: "transparent",
                  }}
                />
                <TextField
                  label={`Colour ${i + 1}`}
                  value={c.name}
                  onChange={(e) => setColour(c.key, { name: e.target.value })}
                  sx={{ flex: 1 }}
                />
                <TextField
                  label="Stock"
                  value={c.stock}
                  onChange={(e) => setColour(c.key, { stock: e.target.value })}
                  slotProps={{ htmlInput: { inputMode: "numeric" } }}
                  sx={{ width: 90 }}
                />
                <IconButton
                  aria-label={`Remove colour ${c.name || i + 1}`}
                  onClick={() =>
                    set(
                      "colours",
                      form.colours.filter((x) => x.key !== c.key),
                    )
                  }
                >
                  <DeleteOutlineRounded />
                </IconButton>
              </Box>
            ))}
            <Button
              variant="outlined"
              size="small"
              sx={{ justifySelf: "start" }}
              onClick={() =>
                set("colours", [
                  ...form.colours,
                  { key: crypto.randomUUID(), id: null, name: "", colorHex: "#EC6A9C", stock: "0" },
                ])
              }
            >
              Add a colour
            </Button>
          </Box>
          {error && <Alert severity="error">{error}</Alert>}
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose} disabled={busy} color="secondary">
            {product && !initial ? "Done" : "Cancel"}
          </Button>
          <Button type="submit" variant="contained" disabled={busy}>
            {product ? "Save changes" : "Save and add photos"}
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  );
}

/** Takes only the new photos, so "what changed" is still measured from when the form was opened */
function mergePhotos(current: AdminProduct, next: AdminProduct): AdminProduct["variants"] {
  return current.variants.map((v) => ({
    ...v,
    imageUrl: next.variants.find((n) => n.id === v.id)?.imageUrl ?? v.imageUrl,
  }));
}
