import React from "react";
import Image from "next/image";

interface ArchitecturalLoaderOverlayProps {
  /** Primary brand tagline shown beneath the progress bar. */
  tagline?: string;
  /** Optional subtle action status (e.g. "Sending your enquiry..."). */
  statusLabel?: string;
  /** When true, fades smoothly out and disables pointer events. */
  isFading?: boolean;
}

export function ArchitecturalLoaderOverlay({
  tagline = "Crafting spaces, creating experiences.",
  statusLabel,
  isFading = false,
}: ArchitecturalLoaderOverlayProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={statusLabel || "Loading MAMA INTERIOR"}
      className={`fixed inset-0 z-[100] flex items-center justify-center bg-[#F7F5F0] px-6 transition-opacity duration-[450ms] ease-out motion-reduce:transition-none ${
        isFading ? "opacity-0 pointer-events-none" : "opacity-100"
      }`}
    >
      {/* Subtle architectural drafting corner hairlines */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-4 sm:inset-7 lg:inset-10"
      >
        <span className="absolute top-0 left-0 h-5 w-5 border-t border-l border-[#D0C8BC]" />
        <span className="absolute top-0 right-0 h-5 w-5 border-t border-r border-[#D0C8BC]" />
        <span className="absolute bottom-0 left-0 h-5 w-5 border-b border-l border-[#D0C8BC]" />
        <span className="absolute bottom-0 right-0 h-5 w-5 border-b border-r border-[#D0C8BC]" />
      </div>

      {/* Subtle architectural house/elevation line drawing framing the brand mark */}
      <svg
        aria-hidden="true"
        viewBox="0 0 560 360"
        fill="none"
        className="pointer-events-none absolute w-[min(94vw,540px)] h-auto opacity-45"
      >
        {/* Ground / plinth baseline */}
        <line
          x1="20"
          y1="322"
          x2="540"
          y2="322"
          pathLength="100"
          stroke="#172B40"
          strokeWidth="0.9"
          strokeLinecap="round"
          className="loader-draw"
        />
        {/* Outer pitched roof & side walls framing center logo cleanly */}
        <path
          d="M92 322 V132 L280 28 L468 132 V322"
          pathLength="100"
          stroke="#B58A58"
          strokeWidth="1.25"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="loader-draw"
          style={{ animationDelay: "0.08s" }}
        />
        {/* Secondary wing / cantilever outlines left & right */}
        <path
          d="M42 322 V190 H92 M468 190 H518 V322 M368 80 V52 H408 V102"
          pathLength="100"
          stroke="#172B40"
          strokeWidth="0.85"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="loader-draw"
          style={{ animationDelay: "0.18s" }}
        />
        {/* Subtle wing window elevation mullions */}
        <path
          d="M54 224 H80 V272 H54 Z M480 224 H506 V272 H480 Z M493 224 V272 M67 224 V272"
          pathLength="100"
          stroke="#B58A58"
          strokeWidth="0.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="loader-draw"
          style={{ animationDelay: "0.28s" }}
        />
        {/* Faint roof overhang datum lines */}
        <line
          x1="72"
          y1="132"
          x2="132"
          y2="132"
          pathLength="100"
          stroke="#D0C8BC"
          strokeWidth="0.75"
          strokeLinecap="round"
          className="loader-draw"
          style={{ animationDelay: "0.35s" }}
        />
        <line
          x1="428"
          y1="132"
          x2="488"
          y2="132"
          pathLength="100"
          stroke="#D0C8BC"
          strokeWidth="0.75"
          strokeLinecap="round"
          className="loader-draw"
          style={{ animationDelay: "0.35s" }}
        />
      </svg>

      {/* Center brand composition */}
      <div
        className={`relative z-10 flex flex-col items-center text-center max-w-[260px] sm:max-w-sm pt-2 sm:pt-5 transition-transform duration-[450ms] ease-out motion-reduce:transform-none ${
          isFading ? "scale-[0.98]" : "scale-100"
        }`}
      >
        {/* Existing official stacked brand logo (reused directly, unaltered) */}
        <div className="relative w-28 sm:w-40 md:w-44 aspect-[700/620]">
          <Image
            src="/branding/logo-stacked-light.svg"
            alt="MAMA INTERIOR"
            fill
            priority
            unoptimized
            className="object-contain"
          />
        </div>

        {/* Thin animated architectural progress indicator */}
        <div
          aria-hidden="true"
          className="mt-3.5 sm:mt-5 h-[1.5px] w-36 sm:w-48 overflow-hidden rounded-full bg-[#E5E0D7]"
        >
          <div
            className={`h-full rounded-full bg-[#B58A58] transition-all duration-300 ease-out ${
              isFading ? "w-full translate-x-0" : "w-2/5 loader-progress-bar"
            }`}
          />
        </div>

        {/* Brand tagline */}
        <p className="loader-tagline-in mt-3 sm:mt-4 font-heading text-[11px] sm:text-[13px] font-medium tracking-[0.1em] sm:tracking-[0.12em] uppercase text-[#687381]">
          {tagline}
        </p>

        {/* Optional contextual status caption */}
        {statusLabel && (
          <p className="mt-1.5 font-body text-[11px] text-[#B58A58] font-medium tracking-wide">
            {statusLabel}
          </p>
        )}

        <span className="sr-only">{statusLabel || "Loading website content…"}</span>
      </div>
    </div>
  );
}
