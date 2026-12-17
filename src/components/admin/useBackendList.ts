"use client";
import { useCallback, useEffect, useState } from "react";
import { backend, errorText } from "@/lib/backend";

/** Loads a list from the backend. `reload` keeps the old list on screen until the new one arrives. */
export function useBackendList<T>(path: string) {
  const [result, setResult] = useState<{ path: string; items: T[] | null; error: string | null }>({
    path,
    items: null,
    error: null,
  });
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let active = true;
    backend<T[]>(path).then(
      (items) => active && setResult({ path, items, error: null }),
      (e: unknown) => active && setResult({ path, items: null, error: errorText(e) }),
    );
    return () => {
      active = false;
    };
  }, [path, version]);

  const reload = useCallback(() => setVersion((v) => v + 1), []);
  const current = result.path === path;
  return { items: current ? result.items : null, error: current ? result.error : null, reload };
}
