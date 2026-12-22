"use client";

import React, {
  createContext,
  useContext,
  useState,
  useRef,
  useCallback,
  useEffect,
  useMemo,
  Suspense,
} from "react";
import { ArchitecturalLoaderOverlay } from "@/components/ui/ArchitecturalLoaderOverlay";
import { RouteLoaderListener } from "./RouteLoaderListener";

type LoaderPhase = "visible" | "fading" | "hidden";

export interface StartLoadingOptions {
  label?: string;
  delayMs?: number;
  maxWaitMs?: number;
}

interface ActiveToken {
  label?: string;
  timeoutId: ReturnType<typeof setTimeout>;
}

interface GlobalLoaderContextValue {
  startLoading: (options?: StartLoadingOptions) => string;
  stopLoading: (token: string) => void;
  clearAllLoaders: () => void;
  withLoader: <T>(fn: () => Promise<T>, options?: StartLoadingOptions) => Promise<T>;
}

const INITIAL_MAX_WAIT_MS = 2500;
const DEFAULT_SHOW_DELAY_MS = 150;
const DEFAULT_MAX_WAIT_MS = 8000;
const MIN_VISIBLE_MS = 300;
const FADE_DURATION_MS = 450;

const GlobalLoaderContext = createContext<GlobalLoaderContextValue | null>(null);

export function GlobalLoaderProvider({ children }: { children: React.ReactNode }) {
  const [phase, setPhase] = useState<LoaderPhase>("visible");
  const [statusLabel, setStatusLabel] = useState<string | undefined>(undefined);

  const tokensRef = useRef<Map<string, ActiveToken>>(new Map());
  const phaseRef = useRef<LoaderPhase>("visible");
  const shownAtRef = useRef<number>(0);
  const tokenSeqRef = useRef(0);
  const showTimerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const hideTimerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const fadeTimerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const initialActiveRef = useRef(true);

  const setPhaseSynced = useCallback((next: LoaderPhase) => {
    phaseRef.current = next;
    setPhase(next);
  }, []);

  const syncStatusLabel = useCallback(() => {
    let latest: string | undefined;
    for (const entry of tokensRef.current.values()) {
      if (entry.label) latest = entry.label;
    }
    setStatusLabel(latest);
  }, []);

  const scheduleHideIfIdle = useCallback(() => {
    if (initialActiveRef.current || tokensRef.current.size > 0) {
      return;
    }

    if (showTimerRef.current) {
      clearTimeout(showTimerRef.current);
      showTimerRef.current = undefined;
    }

    if (phaseRef.current === "hidden" || phaseRef.current === "fading") {
      return;
    }

    const elapsed = shownAtRef.current > 0 ? Date.now() - shownAtRef.current : MIN_VISIBLE_MS;
    const waitMs = Math.max(0, MIN_VISIBLE_MS - elapsed);

    if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
    hideTimerRef.current = setTimeout(() => {
      if (initialActiveRef.current || tokensRef.current.size > 0) return;
      setPhaseSynced("fading");
      if (fadeTimerRef.current) clearTimeout(fadeTimerRef.current);
      fadeTimerRef.current = setTimeout(() => {
        if (initialActiveRef.current || tokensRef.current.size > 0) return;
        setPhaseSynced("hidden");
        setStatusLabel(undefined);
      }, FADE_DURATION_MS);
    }, waitMs);
  }, [setPhaseSynced]);

  const stopLoading = useCallback(
    (token: string) => {
      const entry = tokensRef.current.get(token);
      if (!entry) return;
      clearTimeout(entry.timeoutId);
      tokensRef.current.delete(token);
      syncStatusLabel();
      scheduleHideIfIdle();
    },
    [scheduleHideIfIdle, syncStatusLabel]
  );

  const startLoading = useCallback(
    (options?: StartLoadingOptions): string => {
      const id = `loader-${++tokenSeqRef.current}`;
      const delayMs = options?.delayMs ?? DEFAULT_SHOW_DELAY_MS;
      const maxWaitMs = options?.maxWaitMs ?? DEFAULT_MAX_WAIT_MS;

      const timeoutId = setTimeout(() => {
        stopLoading(id);
      }, maxWaitMs);

      tokensRef.current.set(id, { label: options?.label, timeoutId });
      syncStatusLabel();

      if (hideTimerRef.current) {
        clearTimeout(hideTimerRef.current);
        hideTimerRef.current = undefined;
      }
      if (fadeTimerRef.current) {
        clearTimeout(fadeTimerRef.current);
        fadeTimerRef.current = undefined;
      }

      const reveal = () => {
        if (tokensRef.current.size === 0 && !initialActiveRef.current) return;
        if (phaseRef.current !== "visible") {
          shownAtRef.current = Date.now();
          setPhaseSynced("visible");
        }
      };

      if (phaseRef.current === "visible" || phaseRef.current === "fading" || delayMs <= 0) {
        reveal();
      } else if (!showTimerRef.current) {
        showTimerRef.current = setTimeout(() => {
          showTimerRef.current = undefined;
          reveal();
        }, delayMs);
      }

      return id;
    },
    [setPhaseSynced, stopLoading, syncStatusLabel]
  );

  const clearAllLoaders = useCallback(() => {
    for (const entry of tokensRef.current.values()) {
      clearTimeout(entry.timeoutId);
    }
    tokensRef.current.clear();
    initialActiveRef.current = false;
    if (showTimerRef.current) {
      clearTimeout(showTimerRef.current);
      showTimerRef.current = undefined;
    }
    if (hideTimerRef.current) {
      clearTimeout(hideTimerRef.current);
      hideTimerRef.current = undefined;
    }
    setStatusLabel(undefined);
    if (phaseRef.current !== "hidden") {
      setPhaseSynced("fading");
      if (fadeTimerRef.current) clearTimeout(fadeTimerRef.current);
      fadeTimerRef.current = setTimeout(() => {
        setPhaseSynced("hidden");
      }, FADE_DURATION_MS);
    }
  }, [setPhaseSynced]);

  const withLoader = useCallback(
    async <T,>(fn: () => Promise<T>, options?: StartLoadingOptions): Promise<T> => {
      const token = startLoading(options);
      try {
        return await fn();
      } finally {
        stopLoading(token);
      }
    },
    [startLoading, stopLoading]
  );

  // Initial page load lifecycle (no artificial delay)
  useEffect(() => {
    let rafId: number | undefined;
    const tokensMap = tokensRef.current;

    const finishInitial = () => {
      if (!initialActiveRef.current) return;
      initialActiveRef.current = false;
      scheduleHideIfIdle();
    };

    const scheduleFinish = () => {
      rafId = requestAnimationFrame(finishInitial);
    };

    const maxWaitTimer = setTimeout(finishInitial, INITIAL_MAX_WAIT_MS);

    if (document.readyState === "complete") {
      scheduleFinish();
    } else {
      window.addEventListener("load", scheduleFinish, { once: true });
      window.addEventListener("error", scheduleFinish, { once: true });
    }

    return () => {
      if (rafId !== undefined) cancelAnimationFrame(rafId);
      clearTimeout(maxWaitTimer);
      window.removeEventListener("load", scheduleFinish);
      window.removeEventListener("error", scheduleFinish);
      if (showTimerRef.current) clearTimeout(showTimerRef.current);
      if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
      if (fadeTimerRef.current) clearTimeout(fadeTimerRef.current);
      for (const entry of tokensMap.values()) {
        clearTimeout(entry.timeoutId);
      }
      tokensMap.clear();
    };
  }, [scheduleHideIfIdle]);

  // Keep body aria-busy synchronized cleanly while overlay is actively visible
  useEffect(() => {
    if (phase === "visible") {
      document.body.setAttribute("aria-busy", "true");
    } else {
      document.body.removeAttribute("aria-busy");
    }
    return () => {
      document.body.removeAttribute("aria-busy");
    };
  }, [phase]);

  const contextValue = useMemo<GlobalLoaderContextValue>(
    () => ({ startLoading, stopLoading, clearAllLoaders, withLoader }),
    [startLoading, stopLoading, clearAllLoaders, withLoader]
  );

  return (
    <GlobalLoaderContext.Provider value={contextValue}>
      <Suspense fallback={null}>
        <RouteLoaderListener />
      </Suspense>
      {children}
      {phase !== "hidden" && (
        <ArchitecturalLoaderOverlay
          isFading={phase === "fading"}
          statusLabel={statusLabel}
        />
      )}
    </GlobalLoaderContext.Provider>
  );
}

export function useGlobalLoader(): GlobalLoaderContextValue {
  const ctx = useContext(GlobalLoaderContext);
  if (!ctx) {
    throw new Error("useGlobalLoader must be used within a GlobalLoaderProvider");
  }
  return ctx;
}
