import React from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Button } from "@/components/ui/Button";
import { WorkCategory } from "@/types/work-gallery";
import { getOptimizedCloudinaryUrl } from "@/lib/cloudinary";

interface OurWorkHomeSectionProps {
  categories: WorkCategory[];
}

/**
 * Curated homepage preview of active Work Gallery categories.
 * Renders nothing until at least one category is reviewed and activated in the Admin CMS.
 */
export function OurWorkHomeSection({ categories }: OurWorkHomeSectionProps) {
  if (!categories || categories.length === 0) {
    return null;
  }

  const featured = categories.filter((c) => c.isFeatured);
  const displayCategories = (featured.length > 0 ? featured : categories).slice(0, 4);

  return (
    <section className="py-10 sm:py-14 bg-white border-b border-[#E5E0D7]">
      <Container size="wide">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-6">
          <SectionHeading
            kicker="Our Specialized Work"
            title="Explore Our Work"
            description="Discover our craftsmanship across interiors, spaces, and custom designs — organized by category so you can browse finishes directly."
            align="left"
          />
          <Button
            variant="outline"
            href="/our-work"
            rightIcon={<ArrowRight className="w-4 h-4" />}
            className="shrink-0 self-start md:self-end"
          >
            Explore All Our Work
          </Button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
          {displayCategories.map((cat) => {
            const cover = cat.coverImage || cat.previewImages[0]?.secureUrl;
            const optimized = cover
              ? getOptimizedCloudinaryUrl(cover, { width: 700, height: 525, crop: "fill" })
              : null;

            return (
              <Link
                key={cat.id}
                href={`/our-work/${cat.slug}`}
                className="group flex flex-col rounded-2xl bg-[#F7F5F0] border border-[#E5E0D7] overflow-hidden hover:shadow-lg hover:border-[#B58A58]/60 transition-all duration-300"
              >
                <div className="relative aspect-[4/3] bg-[#E9E3D9] overflow-hidden">
                  {optimized && (
                    <Image
                      src={optimized}
                      alt={cat.name}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                      loading="lazy"
                      className="object-cover transition-transform duration-500 ease-out group-hover:scale-105 motion-reduce:transform-none"
                    />
                  )}
                  <span className="absolute top-3 right-3 px-2.5 py-0.5 rounded-full bg-[#172B40]/85 backdrop-blur-xs text-white text-[10px] font-mono font-semibold">
                    {cat.mediaCount} {cat.mediaCount === 1 ? "Photo" : "Photos"}
                  </span>
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between gap-3">
                  <div>
                    <h3 className="font-heading text-lg font-bold text-[#172B40] group-hover:text-[#B58A58] transition-colors">
                      {cat.name}
                    </h3>
                    {cat.description && (
                      <p className="text-xs text-[#687381] mt-1 line-clamp-2 leading-relaxed">
                        {cat.description}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center justify-between text-xs font-semibold text-[#172B40] group-hover:text-[#B58A58]">
                    <span>View Gallery</span>
                    <ArrowUpRight className="w-4 h-4 text-[#B58A58]" />
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
