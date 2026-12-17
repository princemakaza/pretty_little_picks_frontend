"use client";
import { createContext, useContext, useEffect, useState } from "react";
import { loadAuth } from "@/lib/firebase";
import { API_URL } from "@/lib/site";

export type SiteUser = { uid: string; email: string; name: string; emailVerified: boolean; admin: boolean };
type AuthState = { ready: boolean; user: SiteUser | null };

const AuthContext = createContext<AuthState>({ ready: false, user: null });
export const useAuth = () => useContext(AuthContext);

/** Follows the Firebase sign-in. Accounts need the backend, so without one everybody is a guest. */
export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AuthState>({ ready: !API_URL, user: null });

  useEffect(() => {
    if (!API_URL) return;
    let active = true;
    let stop = () => {};
    loadAuth()
      .then(({ auth, sdk }) => {
        if (!active) return;
        // Also fires when the token is refreshed, e.g. after being made an admin
        stop = sdk.onIdTokenChanged(auth, async (user) => {
          const claims = user ? await user.getIdTokenResult().catch(() => null) : null;
          if (!active || auth.currentUser?.uid !== user?.uid) return;
          setState({
            ready: true,
            user: user && {
              uid: user.uid,
              email: user.email ?? "",
              name: user.displayName ?? "",
              emailVerified: user.emailVerified,
              admin: claims?.claims.admin === true,
            },
          });
        });
      })
      .catch(() => active && setState({ ready: true, user: null }));
    return () => {
      active = false;
      stop();
    };
  }, []);

  return <AuthContext value={state}>{children}</AuthContext>;
}
