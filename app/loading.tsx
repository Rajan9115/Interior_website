import { ArchitecturalLoaderOverlay } from "@/components/ui/ArchitecturalLoaderOverlay";

/**
 * Next.js App Router route-level loading fallback for slow SSR/ISR transitions.
 */
export default function Loading() {
  return <ArchitecturalLoaderOverlay />;
}
