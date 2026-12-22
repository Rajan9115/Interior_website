"use client";

import React, { useState, useCallback } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, Images, Loader2 } from "lucide-react";
import { WorkCategory, WorkGalleryItem, PaginationMeta } from "@/types/work-gallery";
import { getOptimizedCloudinaryUrl } from "@/lib/cloudinary";
import { useGlobalLoader } from "@/components/providers/GlobalLoaderProvider";
import { CategoryGalleryGrid } from "./CategoryGalleryGrid";

interface OurWorkGalleryClientProps {
  categories: WorkCategory[];
  initialItems: WorkGalleryItem[];
  initialMeta: PaginationMeta;
  apiBaseUrl: string;
}

export function OurWorkGalleryClient({
  categories,
  initialItems,
  initialMeta,
  apiBaseUrl,
}: OurWorkGalleryClientProps) {
  const [activeSlug, setActiveSlug] = useState<string>("all");
  const [items, setItems] = useState<WorkGalleryItem[]>(initialItems);
  const [meta, setMeta] = useState<PaginationMeta>(initialMeta);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const { withLoader } = useGlobalLoader();

  const fetchGallery = useCallback(
    async (slug: string, page: number, append: boolean) => {
      const execute = async () => {
        if (append) setIsLoadingMore(true);
        else setIsLoading(true);

        try {
          const params = new URLSearchParams({
            category: slug,
            page: page.toString(),
            pageSize: "18",
          });
          const res = await fetch(`${apiBaseUrl}/work-gallery?${params.toString()}`);
          if (!res.ok) throw new Error("Failed to load gallery");
          const json = await res.json();
          if (json.success && Array.isArray(json.data)) {
            setItems((prev) => (append ? [...prev, ...json.data] : json.data));
            if (json.meta) setMeta(json.meta);
          }
        } catch {
          if (!append) setItems([]);
        } finally {
          setIsLoading(false);
          setIsLoadingMore(false);
        }
      };

      // Keep "Load More" as an inline button spinner to preserve scroll context;
      // show the global architectural loader when switching categories.
      if (append) {
        await execute();
      } else {
        await withLoader(execute, { label: "Loading gallery..." });
      }
    },
    [apiBaseUrl, withLoader]
  );

  const handleSelectCategory = (slug: string) => {
    if (slug === activeSlug) return;
    setActiveSlug(slug);
    if (slug === "all") {
      setItems(initialItems);
      setMeta(initialMeta);
      return;
    }
    fetchGallery(slug, 1, false);
  };

  const handleLoadMore = () => {
    if (meta.page < meta.totalPages) {
      fetchGallery(activeSlug, meta.page + 1, true);
    }
  };

  const activeCategory = categories.find((c) => c.slug === activeSlug);

  if (categories.length === 0) {
    return (
      <div className="p-12 sm:p-16 rounded-2xl bg-white border border-[#E5E0D7] text-center max-w-xl mx-auto space-y-3">
        <Images className="w-10 h-10 text-[#B58A58] mx-auto" />
        <h3 className="text-lg font-bold text-[#172B40]">
          Gallery Curations Coming Soon
        </h3>
        <p className="text-sm text-[#687381] leading-relaxed">
          We are reviewing and organizing our completed interior photographs into dedicated categories. In the meantime, browse our full published projects.
        </p>
        <div className="pt-2">
          <Link
            href="/projects"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#172B40] text-white text-sm font-semibold hover:bg-[#1f3752] transition-colors"
          >
            <span>Explore Completed Projects</span>
            <ArrowUpRight className="w-4 h-4 text-[#E5A855]" />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-12">
      {/* Dynamic Filter Pills */}
      <div
        role="tablist"
        aria-label="Filter interior work by category"
        className="flex flex-wrap items-center justify-center gap-2 sm:gap-2.5"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeSlug === "all"}
          onClick={() => handleSelectCategory("all")}
          className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold border transition-all cursor-pointer ${
            activeSlug === "all"
              ? "bg-[#172B40] text-white border-[#172B40] shadow-xs"
              : "bg-white text-[#172B40] border-[#E5E0D7] hover:border-[#B58A58]"
          }`}
        >
          All Categories
        </button>

        {categories.map((cat) => {
          const selected = activeSlug === cat.slug;
          return (
            <button
              key={cat.id}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => handleSelectCategory(cat.slug)}
              className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold border transition-all inline-flex items-center gap-1.5 cursor-pointer ${
                selected
                  ? "bg-[#172B40] text-white border-[#172B40] shadow-xs"
                  : "bg-white text-[#172B40] border-[#E5E0D7] hover:border-[#B58A58]"
              }`}
            >
              <span>{cat.name}</span>
              <span
                className={`text-[11px] font-mono ${
                  selected ? "text-[#E5A855]" : "text-[#687381]"
                }`}
              >
                {cat.mediaCount}
              </span>
            </button>
          );
        })}
      </div>

      {/* Category Cards Overview (shown when "All" is active) */}
      {activeSlug === "all" && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {categories.map((cat, idx) => {
            const cover = cat.coverImage || cat.previewImages[0]?.secureUrl;
            const optimizedCover = cover
              ? getOptimizedCloudinaryUrl(cover, { width: 800, height: 600, crop: "fill" })
              : null;

            return (
              <Link
                key={cat.id}
                href={`/our-work/${cat.slug}`}
                className="group flex flex-col rounded-2xl bg-white border border-[#E5E0D7] overflow-hidden shadow-xs hover:shadow-xl hover:border-[#B58A58]/60 transition-all duration-300"
              >
                <div className="relative aspect-[4/3] bg-[#E9E3D9] overflow-hidden">
                  {optimizedCover ? (
                    <Image
                      src={optimizedCover}
                      alt={cat.name}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      loading={idx < 3 ? "eager" : "lazy"}
                      className="object-cover transition-transform duration-700 ease-out group-hover:scale-105 motion-reduce:transform-none"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-[#B58A58]">
                      <Images className="w-10 h-10" />
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#172B40]/70 via-transparent to-transparent" />
                  <span className="absolute top-3.5 right-3.5 px-2.5 py-1 rounded-full bg-white/95 backdrop-blur-xs text-[#172B40] text-[11px] font-mono font-bold shadow-xs">
                    {cat.mediaCount} {cat.mediaCount === 1 ? "Photo" : "Photos"}
                  </span>
                </div>

                <div className="p-6 flex-1 flex flex-col justify-between gap-4">
                  <div className="space-y-2">
                    <h2 className="font-heading text-xl font-bold text-[#172B40] group-hover:text-[#B58A58] transition-colors">
                      {cat.name}
                    </h2>
                    {cat.description && (
                      <p className="text-xs sm:text-sm text-[#687381] leading-relaxed line-clamp-2">
                        {cat.description}
                      </p>
                    )}
                  </div>

                  <div className="pt-3 border-t border-[#E5E0D7] flex items-center justify-between text-xs font-semibold text-[#172B40] group-hover:text-[#B58A58]">
                    <span>View Gallery</span>
                    <ArrowUpRight className="w-4 h-4 text-[#B58A58] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}

      {/* Active Category Header + Selected Photographs */}
      <div className="space-y-6 pt-4 border-t border-[#E5E0D7]">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="text-xs font-mono uppercase tracking-widest font-semibold text-[#B58A58]">
              {activeCategory ? "Filtered Category" : "Curated Selection"}
            </span>
            <h2 className="font-heading text-2xl sm:text-3xl font-bold text-[#172B40] mt-1">
              {activeCategory ? activeCategory.name : "Browse Photographs"}
            </h2>
            {activeCategory?.description && (
              <p className="text-sm text-[#687381] mt-1.5 max-w-2xl leading-relaxed">
                {activeCategory.description}
              </p>
            )}
          </div>
          {activeCategory && (
            <Link
              href={`/our-work/${activeCategory.slug}`}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#172B40] hover:text-[#B58A58] shrink-0"
            >
              <span>Open Dedicated {activeCategory.name} Page</span>
              <ArrowUpRight className="w-4 h-4 text-[#B58A58]" />
            </Link>
          )}
        </div>

        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-16 gap-3">
            <Loader2 className="w-7 h-7 animate-spin text-[#B58A58]" />
            <p className="text-xs text-[#687381]">Loading photographs...</p>
          </div>
        ) : (
          <CategoryGalleryGrid
            items={items}
            hasMore={meta.page < meta.totalPages}
            isLoadingMore={isLoadingMore}
            onLoadMore={handleLoadMore}
            totalCount={meta.total}
          />
        )}
      </div>
    </div>
  );
}
