"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import Image from "next/image";
import { X, ChevronLeft, ChevronRight, Maximize2, ArrowUpRight, Loader2 } from "lucide-react";
import { WorkGalleryItem } from "@/types/work-gallery";
import { getOptimizedCloudinaryUrl } from "@/lib/cloudinary";

interface CategoryGalleryGridProps {
  items: WorkGalleryItem[];
  hasMore?: boolean;
  isLoadingMore?: boolean;
  onLoadMore?: () => void;
  totalCount?: number;
}

export function CategoryGalleryGrid({
  items,
  hasMore = false,
  isLoadingMore = false,
  onLoadMore,
  totalCount,
}: CategoryGalleryGridProps) {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const handleClose = useCallback(() => setLightboxIndex(null), []);

  const handleNext = useCallback(() => {
    setLightboxIndex((prev) => (prev === null ? null : (prev + 1) % items.length));
  }, [items.length]);

  const handlePrev = useCallback(() => {
    setLightboxIndex((prev) =>
      prev === null ? null : (prev - 1 + items.length) % items.length
    );
  }, [items.length]);

  useEffect(() => {
    if (lightboxIndex === null) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") handleClose();
      else if (e.key === "ArrowRight") handleNext();
      else if (e.key === "ArrowLeft") handlePrev();
    }
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [lightboxIndex, handleClose, handleNext, handlePrev]);

  if (items.length === 0) {
    return (
      <div className="p-12 rounded-2xl bg-white border border-[#E5E0D7] text-center max-w-lg mx-auto">
        <p className="text-sm font-semibold text-[#172B40]">No photographs available yet.</p>
        <p className="text-xs text-[#687381] mt-1">
          Approved photographs will appear here once published from the gallery manager.
        </p>
      </div>
    );
  }

  const activeItem = lightboxIndex !== null ? items[lightboxIndex] : null;

  return (
    <div className="space-y-8">
      {/* Responsive Masonry-Inspired Columns Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
        {items.map((item, idx) => {
          const isPortrait =
            item.width && item.height ? item.height > item.width * 1.15 : false;
          const thumbUrl = getOptimizedCloudinaryUrl(item.secureUrl, {
            width: 900,
            crop: "limit",
          });

          return (
            <article
              key={item.id}
              className="group flex flex-col rounded-2xl bg-white border border-[#E5E0D7] overflow-hidden shadow-xs hover:shadow-lg hover:border-[#B58A58]/50 transition-all duration-300"
            >
              <button
                type="button"
                onClick={() => setLightboxIndex(idx)}
                aria-label={`Inspect ${item.title || item.altText || `photo ${idx + 1}`}`}
                className={`relative w-full ${
                  isPortrait ? "aspect-[4/5]" : "aspect-[4/3]"
                } bg-[#E9E3D9] overflow-hidden text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B58A58]`}
              >
                <Image
                  src={thumbUrl}
                  alt={item.altText || item.title || "Interior craftsmanship"}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  loading={idx < 3 ? "eager" : "lazy"}
                  className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03] motion-reduce:transform-none"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#172B40]/50 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                <span className="absolute bottom-3 right-3 p-2 rounded-lg bg-[#172B40]/75 text-white opacity-0 group-hover:opacity-100 transition-opacity backdrop-blur-xs">
                  <Maximize2 className="w-4 h-4" />
                </span>
              </button>

              {(item.title || item.description || item.relatedProject) && (
                <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-3">
                  <div className="space-y-1.5">
                    {item.categories && item.categories.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {item.categories.slice(0, 2).map((cat) => (
                          <Link
                            key={cat.slug}
                            href={`/our-work/${cat.slug}`}
                            className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#B58A58] hover:underline"
                          >
                            {cat.name}
                          </Link>
                        ))}
                      </div>
                    )}
                    {item.title && (
                      <h3 className="text-base font-bold text-[#172B40] leading-snug">
                        {item.title}
                      </h3>
                    )}
                    {item.description && (
                      <p className="text-xs sm:text-[13px] text-[#687381] leading-relaxed line-clamp-2">
                        {item.description}
                      </p>
                    )}
                  </div>

                  {item.relatedProject && (
                    <Link
                      href={`/projects/${item.relatedProject.slug}`}
                      className="pt-3 border-t border-[#E5E0D7] inline-flex items-center justify-between text-xs font-semibold text-[#172B40] hover:text-[#B58A58] transition-colors"
                    >
                      <span className="truncate">
                        Project: {item.relatedProject.title}
                      </span>
                      <ArrowUpRight className="w-3.5 h-3.5 text-[#B58A58] shrink-0 ml-2" />
                    </Link>
                  )}
                </div>
              )}
            </article>
          );
        })}
      </div>

      {/* Incremental Pagination */}
      {hasMore && onLoadMore && (
        <div className="flex flex-col items-center gap-2 pt-2">
          <button
            type="button"
            disabled={isLoadingMore}
            onClick={onLoadMore}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-[#172B40] text-white text-sm font-semibold hover:bg-[#1f3752] transition-colors disabled:opacity-50"
          >
            {isLoadingMore && <Loader2 className="w-4 h-4 animate-spin" />}
            <span>{isLoadingMore ? "Loading..." : "Load More Photographs"}</span>
          </button>
          {typeof totalCount === "number" && (
            <span className="text-xs text-[#687381]">
              Showing {items.length} of {totalCount} photographs
            </span>
          )}
        </div>
      )}

      {/* Accessible Fullscreen Lightbox */}
      {activeItem && lightboxIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeItem.title || "Photograph preview"}
          className="fixed inset-0 z-50 bg-[#172B40]/95 backdrop-blur-md flex flex-col p-4 sm:p-6"
          onClick={handleClose}
        >
          <div
            className="flex items-center justify-between text-white pb-3 border-b border-white/10"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="min-w-0 pr-4">
              <span className="text-xs font-mono text-[#E5A855]">
                Photo {lightboxIndex + 1} of {items.length}
              </span>
              {activeItem.title && (
                <h4 className="text-sm sm:text-base font-bold truncate">
                  {activeItem.title}
                </h4>
              )}
            </div>
            <button
              type="button"
              onClick={handleClose}
              aria-label="Close fullscreen view"
              className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div
            className="relative flex-1 min-h-0 my-4 flex items-center justify-center"
            onClick={(e) => e.stopPropagation()}
          >
            <Image
              src={getOptimizedCloudinaryUrl(activeItem.secureUrl, {
                width: 1600,
                crop: "limit",
              })}
              alt={activeItem.altText || activeItem.title || "Gallery photo"}
              fill
              sizes="100vw"
              className="object-contain"
              priority
            />

            {items.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={handlePrev}
                  aria-label="Previous photograph"
                  className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 p-2.5 sm:p-3 rounded-full bg-white/10 hover:bg-white/25 text-white transition-colors"
                >
                  <ChevronLeft className="w-6 h-6" />
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  aria-label="Next photograph"
                  className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 p-2.5 sm:p-3 rounded-full bg-white/10 hover:bg-white/25 text-white transition-colors"
                >
                  <ChevronRight className="w-6 h-6" />
                </button>
              </>
            )}
          </div>

          {(activeItem.description || activeItem.relatedProject) && (
            <div
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-3 border-t border-white/10 text-xs text-[#E9E3D9]/85"
              onClick={(e) => e.stopPropagation()}
            >
              <p className="max-w-3xl leading-relaxed">
                {activeItem.description || activeItem.caption}
              </p>
              {activeItem.relatedProject && (
                <Link
                  href={`/projects/${activeItem.relatedProject.slug}`}
                  className="inline-flex items-center gap-1.5 text-[#E5A855] font-semibold hover:underline shrink-0"
                >
                  <span>View Related Project</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
