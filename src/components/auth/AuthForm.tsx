"use client";
import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Divider from "@mui/material/Divider";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { NavLink } from "@/components/common/Links";
import { authErrorMessage, loadAuth } from "@/lib/firebase";
import { API_URL } from "@/lib/site";
import { useAuth } from "./AuthProvider";
import { GoogleLogo } from "./GoogleLogo";

const loginSchema = z.object({
  name: z.string(),
  email: z.email("Please enter a valid email").trim().toLowerCase(),
  password: z.string().min(1, "Please enter your password"),
});
const registerSchema = loginSchema.extend({
  name: z.string().trim().min(2, "Please enter your name").max(80),
  password: z.string().min(8, "Use at least 8 characters").max(128),
});
type Fields = z.infer<typeof registerSchema>;

/** Only pages on this site, so a crafted link can't send people elsewhere after signing in */
export function safeNext(next: string | null): string | null {
  return next && /^\/(?![/\\])/.test(next) ? next : null;
}

export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const registering = mode === "register";
  const { ready, user } = useAuth();
  const router = useRouter();
  const params = useSearchParams();
  const next = safeNext(params.get("next"));
  const forCart = params.get("for") === "cart";
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const {
    register,
    handleSubmit,
    getValues,
    trigger,
    formState: { errors },
  } = useForm<Fields>({
    resolver: zodResolver(registering ? registerSchema : loginSchema),
    defaultValues: { name: "", email: "", password: "" },
  });

  // Covers signing in here and opening this page when already signed in
  useEffect(() => {
    if (user && !busy) router.replace(next ?? (user.admin ? "/admin" : "/account"));
  }, [user, busy, next, router]);

  if (!API_URL)
    return (
      <Alert severity="info">Accounts aren&rsquo;t available yet. You can still order without one.</Alert>
    );

  const run = async (action: () => Promise<void>) => {
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      await action();
    } catch (e) {
      setError(authErrorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  const onSubmit = ({ name, email, password }: Fields) =>
    run(async () => {
      const { auth, sdk } = await loadAuth();
      if (!registering) {
        await sdk.signInWithEmailAndPassword(auth, email, password);
        return;
      }
      const { user: created } = await sdk.createUserWithEmailAndPassword(auth, email, password);
      // The account exists now, so a hiccup in these extras must not look like a failed sign-up
      await Promise.allSettled([
        sdk.updateProfile(created, { displayName: name }),
        sdk.sendEmailVerification(created),
      ]);
      await created.getIdToken(true).catch(() => undefined);
    });

  const withGoogle = () =>
    run(async () => {
      const { auth, sdk } = await loadAuth();
      await sdk.signInWithPopup(auth, new sdk.GoogleAuthProvider());
    });

  const forgot = async () => {
    if (!(await trigger("email"))) return;
    await run(async () => {
      const { auth, sdk } = await loadAuth();
      await sdk.sendPasswordResetEmail(auth, getValues("email").trim()).catch((e: { code?: string }) => {
        if (e.code !== "auth/user-not-found") throw e;
      });
      setNotice("If there's an account for that email, we've sent a link to choose a new password.");
    });
  };

  const disabled = busy || !ready || !!user;
  const otherPage = `${registering ? "/login" : "/register"}${params.size ? `?${params}` : ""}`;

  return (
    <Box
      sx={{
        p: { xs: 3, md: 4 },
        borderRadius: 6,
        border: 1,
        borderColor: "border",
        bgcolor: "background.paper",
        display: "grid",
        gap: 2,
      }}
    >
      {forCart && (
        <Alert severity="info">
          {registering ? "Create an account" : "Sign in"} to fill your cart. We&rsquo;ll add the pack you
          chose and keep your cart saved for you.
        </Alert>
      )}
      <Button
        variant="outlined"
        size="large"
        fullWidth
        startIcon={<GoogleLogo />}
        onClick={withGoogle}
        disabled={disabled}
      >
        Continue with Google
      </Button>
      <Divider>or</Divider>
      <Box component="form" noValidate onSubmit={handleSubmit(onSubmit)} sx={{ display: "grid", gap: 2 }}>
        {registering && (
          <TextField
            label="Full name"
            autoComplete="name"
            required
            {...register("name")}
            error={!!errors.name}
            helperText={errors.name?.message}
          />
        )}
        <TextField
          label="Email"
          type="email"
          autoComplete="email"
          required
          {...register("email")}
          error={!!errors.email}
          helperText={errors.email?.message}
        />
        <TextField
          label="Password"
          type="password"
          autoComplete={registering ? "new-password" : "current-password"}
          required
          {...register("password")}
          error={!!errors.password}
          helperText={errors.password?.message ?? (registering ? "At least 8 characters" : undefined)}
        />
        {error && <Alert severity="error">{error}</Alert>}
        {notice && <Alert severity="success">{notice}</Alert>}
        <Button type="submit" variant="contained" size="large" fullWidth disabled={disabled}>
          {registering ? "Create account" : "Sign in"}
        </Button>
        {!registering && (
          <Button variant="text" color="secondary" onClick={forgot} disabled={disabled}>
            Forgot your password?
          </Button>
        )}
      </Box>
      <Typography variant="body2" color="text.secondary" sx={{ textAlign: "center" }}>
        {registering ? "Already have an account?" : "New here?"}{" "}
        <NavLink href={otherPage} sx={{ fontWeight: 700 }}>
          {registering ? "Sign in" : "Create an account"}
        </NavLink>
      </Typography>
    </Box>
  );
}
