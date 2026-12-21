import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, ArrowUpRight, MessageSquare, MapPin } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { PageHero } from "@/components/ui/PageHero";
import { Button } from "@/components/ui/Button";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { CategoryGalleryGrid } from "@/components/work/CategoryGalleryGrid";
import {
  fetchWorkCategories,
  fetchWorkCategoryBySlug,
} from "@/lib/api/public-client";
import { getOptimizedCloudinaryUrl } from "@/lib/cloudinary";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

interface Props {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ page?: string }>;
}

export async function generateStaticParams() {
  const categories = await fetchWorkCategories();
  return categories.map((cat) => ({ slug: cat.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const category = await fetchWorkCategoryBySlug(slug, { page: 1, pageSize: 1 });

  if (!category) {
    return { title: "Category Not Found | MAMA INTERIORS" };
  }

  return {
    title: `${category.name} Gallery | MAMA INTERIORS`,
    description:
      category.description ||
      `Explore ${category.mediaCount} interior work photographs in ${category.name} by MAMA INTERIORS.`,
    openGraph: category.coverImage
      ? { images: [{ url: getOptimizedCloudinaryUrl(category.coverImage, { width: 1200 }) }] }
      : undefined,
  };
}

export default async function WorkCategoryDetailPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const sp = await searchParams;
  const currentPage = Math.max(parseInt(sp.page || "1", 10) || 1, 1);

  const [category, allCategories] = await Promise.all([
    fetchWorkCategoryBySlug(slug, { page: currentPage, pageSize: 24 }),
    fetchWorkCategories(),
  ]);

  if (!category) {
    notFound();
  }

  const otherCategories = allCategories.filter((c) => c.slug !== category.slug).slice(0, 6);
  const whatsappUrl = buildWhatsAppUrl({ service: category.name });

  return (
    <div className="flex flex-col min-h-screen">
      <PageHero
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "Our Work", href: "/our-work" },
          { label: category.name },
        ]}
        kicker={`${category.mediaCount} ${category.mediaCount === 1 ? "Photograph" : "Photographs"}`}
        title={category.name}
        description={
          category.description ||
          `Browse interior craftsmanship and design finishes in ${category.name}.`
        }
        actions={
          <>
            <Button
              variant="whatsapp"
              size="md"
              href={whatsappUrl}
              isExternal
              leftIcon={<MessageSquare className="w-4 h-4" />}
            >
              Enquire on WhatsApp
            </Button>
            <Button
              variant="outline"
              size="md"
              href="/our-work"
              leftIcon={<ArrowLeft className="w-4 h-4" />}
            >
              All Categories
            </Button>
          </>
        }
      />

      {/* Category Cover Banner */}
      {category.coverImage && (
        <section className="py-8 bg-white border-b border-[#E5E0D7]">
          <Container size="wide">
            <div className="relative aspect-[16/7] min-h-[240px] max-h-[440px] w-full rounded-2xl overflow-hidden bg-[#E9E3D9] border border-[#E5E0D7] shadow-sm">
              <Image
                src={getOptimizedCloudinaryUrl(category.coverImage, {
                  width: 1400,
                  height: 700,
                  crop: "fill",
                })}
                alt={category.name}
                fill
                priority
                sizes="100vw"
                className="object-cover"
              />
            </div>
          </Container>
        </section>
      )}

      {/* Gallery Grid */}
      <section className="py-10 sm:py-14 bg-[#F7F5F0] border-b border-[#E5E0D7]">
        <Container size="wide" className="space-y-10">
          <CategoryGalleryGrid items={category.items} />

          {/* Server-Side Pagination Links */}
          {category.meta.totalPages > 1 && (
            <div className="flex items-center justify-center gap-3 pt-4">
              {currentPage > 1 && (
                <Link
                  href={`/our-work/${category.slug}?page=${currentPage - 1}`}
                  className="px-4 py-2 rounded-lg bg-white border border-[#E5E0D7] text-xs font-semibold text-[#172B40] hover:border-[#B58A58]"
                >
                  Previous Page
                </Link>
              )}
              <span className="text-xs font-mono text-[#687381]">
                Page {currentPage} of {category.meta.totalPages}
              </span>
              {currentPage < category.meta.totalPages && (
                <Link
                  href={`/our-work/${category.slug}?page=${currentPage + 1}`}
                  className="px-4 py-2 rounded-lg bg-[#172B40] text-white text-xs font-semibold hover:bg-[#1f3752]"
                >
                  Next Page
                </Link>
              )}
            </div>
          )}
        </Container>
      </section>

      {/* Related Projects (only when actual linked published projects exist) */}
      {category.relatedProjects && category.relatedProjects.length > 0 && (
        <section className="py-10 sm:py-14 bg-white border-b border-[#E5E0D7]">
          <Container size="wide">
            <SectionHeading
              kicker="Connected Projects"
              title={`Related ${category.name} Projects`}
              description="Inspect complete project narratives and technical specifications."
              align="left"
              className="mb-8"
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {category.relatedProjects.map((proj) => (
                <Link
                  key={proj.id}
                  href={`/projects/${proj.slug}`}
                  className="group rounded-2xl bg-[#F7F5F0] border border-[#E5E0D7] overflow-hidden hover:border-[#B58A58]/60 transition-colors"
                >
                  {proj.coverImage && (
                    <div className="relative aspect-[16/10] bg-[#E9E3D9] overflow-hidden">
                      <Image
                        src={getOptimizedCloudinaryUrl(proj.coverImage, {
                          width: 720,
                          height: 450,
                          crop: "fill",
                        })}
                        alt={proj.title}
                        fill
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        loading="lazy"
                        className="object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    </div>
                  )}
                  <div className="p-5 space-y-2">
                    <span className="text-[10px] font-mono uppercase tracking-wider font-bold text-[#B58A58]">
                      {proj.categoryName}
                    </span>
                    <h3 className="text-base font-bold text-[#172B40] group-hover:text-[#B58A58] transition-colors">
                      {proj.title}
                    </h3>
                    <p className="text-xs text-[#687381] line-clamp-2">
                      {proj.shortDescription}
                    </p>
                    {proj.locationLabel && (
                      <div className="flex items-center gap-1 text-[11px] text-[#687381] pt-1">
                        <MapPin className="w-3.5 h-3.5 text-[#B58A58]" />
                        <span>{proj.locationLabel}</span>
                      </div>
                    )}
                  </div>
                </Link>
              ))}
            </div>
          </Container>
        </section>
      )}

      {/* Other Categories Cross-Links */}
      {otherCategories.length > 0 && (
        <section className="py-10 sm:py-12 bg-white border-b border-[#E5E0D7]">
          <Container size="wide">
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-heading text-xl font-bold text-[#172B40]">
                Explore More Categories
              </h2>
              <Link
                href="/our-work"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#B58A58] hover:underline"
              >
                <span>View All</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            <div className="flex flex-wrap gap-2.5">
              {otherCategories.map((cat) => (
                <Link
                  key={cat.id}
                  href={`/our-work/${cat.slug}`}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#F7F5F0] border border-[#E5E0D7] text-xs font-semibold text-[#172B40] hover:border-[#B58A58] hover:text-[#B58A58] transition-colors"
                >
                  <span>{cat.name}</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
              ))}
            </div>
          </Container>
        </section>
      )}
    </div>
  );
}
