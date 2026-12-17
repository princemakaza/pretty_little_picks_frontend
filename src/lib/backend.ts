import { loadAuth } from "./firebase";
import { API_URL } from "./site";

/** Its message can be shown to the person */
export class BackendError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
  }
}

/** Calls the backend as the signed-in user */
export async function backend<T>(
  path: string,
  options: { method?: string; body?: unknown; keepalive?: boolean } = {},
): Promise<T> {
  const { auth } = await loadAuth();
  const token = await auth.currentUser?.getIdToken();
  const isForm = options.body instanceof FormData;
  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      method: options.method ?? "GET",
      keepalive: options.keepalive, // finish even if the page is being closed
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(options.body && !isForm ? { "Content-Type": "application/json" } : {}),
      },
      body: isForm
        ? (options.body as FormData)
        : options.body === undefined
          ? undefined
          : JSON.stringify(options.body),
    });
  } catch {
    throw new BackendError("Can't reach the server. Please try again.", 0);
  }
  if (response.status === 204) return undefined as T;
  const data = (await response.json().catch(() => null)) as T | { message?: string | string[] } | null;
  if (response.ok) return data as T;
  const message = (data as { message?: string | string[] } | null)?.message;
  const text =
    response.status >= 500 || !message
      ? "Something went wrong on the server. Please try again."
      : [message].flat().join(". ");
  throw new BackendError(text, response.status);
}

export const errorText = (error: unknown) =>
  error instanceof Error ? error.message : "Something went wrong. Please try again.";
