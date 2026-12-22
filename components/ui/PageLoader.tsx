"use client";

import React from "react";
import { ArchitecturalLoaderOverlay } from "./ArchitecturalLoaderOverlay";

/**
 * Compatibility export — renders the shared architectural loading overlay.
 * Initial/global lifecycle is orchestrated by GlobalLoaderProvider in app/layout.tsx.
 */
export function PageLoader({
  tagline,
  statusLabel,
  isFading = false,
}: {
  tagline?: string;
  statusLabel?: string;
  isFading?: boolean;
}) {
  return (
    <ArchitecturalLoaderOverlay
      tagline={tagline}
      statusLabel={statusLabel}
      isFading={isFading}
    />
  );
}
