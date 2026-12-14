"use client";
import { useActionState } from "react";
import { useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import Box from "@mui/material/Box";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";
import Alert from "@mui/material/Alert";
import LockOutlined from "@mui/icons-material/LockOutlined";
import { LogoMark } from "@/components/common/Logo";
import { loginAction } from "@/app/actions/admin";

export function LoginForm() {
  const params = useSearchParams();
  const [state, action, pending] = useActionState(loginAction, undefined);
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      style={{ width: "100%", maxWidth: 420 }}
    >
      <Box
        component="form"
        action={action}
        sx={{
          p: { xs: 3, sm: 4.5 },
          borderRadius: 7,
          bgcolor: "background.paper",
          border: 1,
          borderColor: "border",
          boxShadow: "0 30px 60px -30px rgba(201,58,118,.45)",
        }}
      >
        <Box sx={{ textAlign: "center", mb: 3 }}>
          <LogoMark size={80} animated />
          <Typography variant="h3" component="h1" sx={{ mt: 1 }}>
            Admin sign in
          </Typography>
          <Typography color="text.secondary" variant="body2" sx={{ mt: 0.5 }}>
            For the Pretty Little Picks parent / guardian account
          </Typography>
        </Box>
        <input type="hidden" name="next" value={params.get("next") ?? "/admin"} />
        <Box sx={{ display: "grid", gap: 2 }}>
          <TextField
            key={state?.email ?? "email"}
            name="email"
            type="email"
            label="Email"
            autoComplete="username"
            defaultValue={state?.email ?? ""}
            required
            autoFocus={!state?.email}
          />
          <TextField
            name="password"
            type="password"
            label="Password"
            autoComplete="current-password"
            required
            autoFocus={!!state?.email}
          />
          {state?.error && <Alert severity="error">{state.error}</Alert>}
          <Button
            type="submit"
            variant="contained"
            size="large"
            startIcon={<LockOutlined />}
            disabled={pending}
          >
            {pending ? "Signing in…" : "Sign in"}
          </Button>
        </Box>
      </Box>
    </motion.div>
  );
}
