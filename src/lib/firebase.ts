import type { Auth } from "firebase/auth";

// Public identifiers, safe to ship to the browser. What someone may do is decided by the
// backend and the Firebase security rules, not by these values.
const firebaseConfig = {
  apiKey: "AIzaSyDNbzIfb2p0VOQ2-Apf14pms1ToHdE2grI",
  authDomain: "pretty-little-picks.firebaseapp.com",
  projectId: "pretty-little-picks",
  appId: "1:405678447719:web:22b840d39086d59e10c8c2",
};

export type AuthKit = { auth: Auth; sdk: typeof import("firebase/auth") };
let kit: Promise<AuthKit> | null = null;

/** Firebase sign-in, loaded after the page so it doesn't slow down the shop */
export function loadAuth(): Promise<AuthKit> {
  kit ??= (async () => {
    const [{ initializeApp }, sdk] = await Promise.all([import("firebase/app"), import("firebase/auth")]);
    const auth = sdk.getAuth(initializeApp(firebaseConfig));
    // Tests only
    const emulator = process.env.NEXT_PUBLIC_AUTH_EMULATOR_URL;
    if (emulator) sdk.connectAuthEmulator(auth, emulator, { disableWarnings: true });
    return { auth, sdk };
  })().catch((error: unknown) => {
    kit = null; // e.g. offline: let the next attempt try again
    throw error;
  });
  return kit;
}

const MESSAGES: Record<string, string> = {
  "auth/invalid-credential": "That email or password isn't right.",
  "auth/user-not-found": "That email or password isn't right.",
  "auth/wrong-password": "That email or password isn't right.",
  "auth/invalid-email": "Please enter a valid email.",
  "auth/email-already-in-use": "You already have an account with this email. Please sign in instead.",
  "auth/weak-password": "Please choose a stronger password.",
  "auth/too-many-requests": "Too many attempts. Please wait a few minutes and try again.",
  "auth/user-disabled": "This account has been disabled. Please contact us.",
  "auth/network-request-failed": "No connection. Please check your internet and try again.",
  "auth/popup-blocked": "Your browser blocked the Google window. Please allow pop-ups and try again.",
  "auth/unauthorized-domain": "Google sign-in isn't set up for this web address yet.",
};

const codeOf = (error: unknown) => (error as { code?: string } | null)?.code ?? "";

/** A friendly message, or null when the person just closed the Google window */
export function authErrorMessage(error: unknown): string | null {
  const code = codeOf(error);
  if (code === "auth/popup-closed-by-user" || code === "auth/cancelled-popup-request") return null;
  return MESSAGES[code] ?? "Something went wrong. Please try again.";
}
