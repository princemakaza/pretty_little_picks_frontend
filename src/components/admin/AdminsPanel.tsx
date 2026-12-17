"use client";
import { useState } from "react";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Skeleton from "@mui/material/Skeleton";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import type { Admin } from "@/lib/admin-types";
import { backend, errorText } from "@/lib/backend";
import { useAppDispatch } from "@/store/hooks";
import { showToast } from "@/store/slices/uiSlice";
import { ConfirmDialog } from "./ConfirmDialog";
import { useBackendList } from "./useBackendList";

export function AdminsPanel({ currentUid }: { currentUid: string }) {
  const { items, error, reload } = useBackendList<Admin>("/admin/admins");
  const dispatch = useAppDispatch();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [addError, setAddError] = useState<string | null>(null);
  const [removing, setRemoving] = useState<Admin | null>(null);

  const add = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setAddError(null);
    try {
      const { created } = await backend<{ created: boolean }>("/admin/admins", {
        method: "POST",
        body: { email, ...(password ? { password } : {}) },
      });
      dispatch(
        showToast(
          created
            ? `${email} can now sign in as an admin`
            : `${email} is now an admin, with their existing sign-in`,
        ),
      );
      setEmail("");
      setPassword("");
      reload();
    } catch (err) {
      setAddError(errorText(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Box
      sx={{ display: "grid", gap: 4, gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" }, alignItems: "start" }}
    >
      <Box>
        <Typography variant="h5" component="h2" sx={{ mb: 2 }}>
          Admins
        </Typography>
        {error && <Alert severity="error">{error}</Alert>}
        {!items && !error && <Skeleton variant="rounded" height={120} />}
        <Box component="ul" sx={{ display: "grid", gap: 1, p: 0, m: 0, listStyle: "none" }}>
          {items?.map((a) => (
            <Box
              component="li"
              key={a.uid}
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 1,
                p: 2,
                border: 1,
                borderColor: "border",
                borderRadius: 4,
                bgcolor: "background.paper",
              }}
            >
              <Box sx={{ flex: 1, minWidth: 0 }}>
                {a.name && <Typography sx={{ fontWeight: 800 }}>{a.name}</Typography>}
                <Typography sx={{ overflowWrap: "anywhere" }}>{a.email}</Typography>
              </Box>
              {a.uid === currentUid ? (
                <Typography variant="body2" color="text.secondary">
                  You
                </Typography>
              ) : (
                <Button
                  color="error"
                  size="small"
                  onClick={() => setRemoving(a)}
                  aria-label={`Remove ${a.email}`}
                >
                  Remove
                </Button>
              )}
            </Box>
          ))}
        </Box>
      </Box>

      <Box component="form" onSubmit={add} sx={{ display: "grid", gap: 2 }}>
        <Typography variant="h5" component="h2">
          Add an admin
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Admins can change products, see customers&rsquo; details and add other admins.
        </Typography>
        <TextField
          label="Their email"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <TextField
          label="Password for them"
          type="password"
          autoComplete="new-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          helperText="At least 8 characters. Leave empty if they already have an account."
        />
        {addError && <Alert severity="error">{addError}</Alert>}
        <Button type="submit" variant="contained" disabled={busy}>
          Add admin
        </Button>
      </Box>

      {removing && (
        <ConfirmDialog
          title="Remove this admin?"
          action="Remove"
          danger
          onClose={() => setRemoving(null)}
          onConfirm={async () => {
            await backend(`/admin/admins/${removing.uid}`, { method: "DELETE" });
            dispatch(showToast(`${removing.email} is no longer an admin`));
            reload();
          }}
        >
          <Typography>
            {removing.email} will be signed out and lose admin access. They keep a normal customer account.
          </Typography>
        </ConfirmDialog>
      )}
    </Box>
  );
}
