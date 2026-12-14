"use client";
import { useSyncExternalStore } from "react";
import { pressLabel } from "@/lib/settings-schema";

const noopSubscribe = () => () => {};

/**
 * Shows `before` until the air date and `after` from that day (SA time).
 * The page is pre-rendered with the build-time answer (`builtBefore`), then
 * the visitor's browser re-checks today's date, so the label switches on the
 * day without needing a rebuild.
 */
export function PressSwitch({
  dateIso,
  builtBefore,
  before,
  after,
}: {
  dateIso: string;
  builtBefore: boolean;
  before: React.ReactNode;
  after: React.ReactNode;
}) {
  const isBefore = useSyncExternalStore(
    noopSubscribe,
    () => pressLabel(dateIso).before,
    () => builtBefore,
  );
  return <>{isBefore ? before : after}</>;
}
