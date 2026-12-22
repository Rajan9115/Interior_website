"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { AlertCircle, RotateCcw, Home } from "lucide-react";
import { useGlobalLoader } from "@/components/providers/GlobalLoaderProvider";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const { clearAllLoaders } = useGlobalLoader();

  // Always dismiss any lingering overlay when a route error boundary renders
  useEffect(() => {
    clearAllLoaders();
  }, [clearAllLoaders]);

  return (
    <section className="min-h-[70vh] flex items-center justify-center bg-[#F7F5F0] px-6 py-28">
      <div className="max-w-md w-full rounded-2xl bg-white border border-[#E5E0D7] p-8 text-center shadow-sm space-y-4">
        <div className="w-12 h-12 rounded-full bg-[#B42318]/10 text-[#B42318] flex items-center justify-center mx-auto">
          <AlertCircle className="w-6 h-6" />
        </div>
        <h1 className="font-heading text-2xl font-bold text-[#172B40]">
          Something went wrong
        </h1>
        <p className="text-sm text-[#687381] leading-relaxed">
          We couldn&apos;t load this page right now. Please try again or return to the homepage.
        </p>
        <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
          <button
            type="button"
            onClick={reset}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-[#172B40] text-white text-sm font-semibold hover:bg-[#101E2E] transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Try Again</span>
          </button>
          <Link
            href="/"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg border border-[#E5E0D7] text-[#172B40] text-sm font-semibold hover:border-[#B58A58] transition-colors"
          >
            <Home className="w-4 h-4" />
            <span>Back to Home</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
