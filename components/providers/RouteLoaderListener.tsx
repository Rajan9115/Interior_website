"use client";

import { useEffect, useRef } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { useGlobalLoader } from "./GlobalLoaderProvider";

const ROUTE_SHOW_DELAY_MS = 150;
const ROUTE_MAX_WAIT_MS = 6000;

/**
 * Listens for internal same-origin link clicks and releases the loader token
 * as soon as App Router updates pathname or searchParams (or on popstate/pagehide).
 */
export function RouteLoaderListener() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { startLoading, stopLoading } = useGlobalLoader();
  const pendingTokenRef = useRef<string | null>(null);

  // Release pending route token whenever navigation settles
  useEffect(() => {
    if (pendingTokenRef.current) {
      stopLoading(pendingTokenRef.current);
      pendingTokenRef.current = null;
    }
  }, [pathname, searchParams, stopLoading]);

  // Capture internal anchor clicks (next/link) and browser Back/Forward recovery
  useEffect(() => {
    const clearPending = () => {
      if (pendingTokenRef.current) {
        stopLoading(pendingTokenRef.current);
        pendingTokenRef.current = null;
      }
    };

    const handleClick = (event: MouseEvent) => {
      if (event.defaultPrevented) return;
      if (event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

      const target = event.target as HTMLElement | null;
      const anchor = target?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!anchor) return;

      if (anchor.target && anchor.target !== "_self") return;
      if (anchor.hasAttribute("download")) return;

      const rawHref = anchor.getAttribute("href");
      if (!rawHref) return;
      if (
        rawHref.startsWith("#") ||
        rawHref.startsWith("mailto:") ||
        rawHref.startsWith("tel:") ||
        rawHref.startsWith("javascript:")
      ) {
        return;
      }

      let dest: URL;
      try {
        dest = new URL(anchor.href, window.location.href);
      } catch {
        return;
      }

      if (dest.origin !== window.location.origin) return;

      const currentUrl = `${window.location.pathname}${window.location.search}`;
      const nextUrl = `${dest.pathname}${dest.search}`;
      if (currentUrl === nextUrl) return;

      // Replace any previous stale route token
      clearPending();
      pendingTokenRef.current = startLoading({
        delayMs: ROUTE_SHOW_DELAY_MS,
        maxWaitMs: ROUTE_MAX_WAIT_MS,
      });
    };

    document.addEventListener("click", handleClick, true);
    window.addEventListener("popstate", clearPending);
    window.addEventListener("pagehide", clearPending);

    return () => {
      document.removeEventListener("click", handleClick, true);
      window.removeEventListener("popstate", clearPending);
      window.removeEventListener("pagehide", clearPending);
      clearPending();
    };
  }, [startLoading, stopLoading]);

  return null;
}
