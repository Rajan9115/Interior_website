import React from "react";
import type { Metadata } from "next";
import { Container } from "@/components/ui/Container";
import { PageHero } from "@/components/ui/PageHero";
import { Button } from "@/components/ui/Button";
import { OurWorkGalleryClient } from "@/components/work/OurWorkGalleryClient";
import {
  fetchWorkCategories,
  fetchWorkGalleryItems,
} from "@/lib/api/public-client";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { MessageSquare, ArrowRight } from "lucide-react";

export const metadata: Metadata = {
  title: "Explore Our Work Gallery | MAMA INTERIORS Hyderabad",
  description:
    "Discover our craftsmanship across modular kitchens, wardrobes, TV units, false ceilings, study units, room partitions, and custom interior woodwork.",
};

export default async function OurWorkPage() {
  const [categories, gallery] = await Promise.all([
    fetchWorkCategories(),
    fetchWorkGalleryItems({ category: "all", page: 1, pageSize: 18 }),
  ]);

  const apiBaseUrl =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001/api/v1/public";
  const whatsappUrl = buildWhatsAppUrl();

  return (
    <div className="flex flex-col min-h-screen">
      <PageHero
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Our Work" }]}
        kicker="Category-Wise Gallery"
        title="Explore Our Work"
        description="Discover our craftsmanship across interiors, spaces, and custom designs."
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
              variant="primary"
              size="md"
              href="/contact"
              rightIcon={<ArrowRight className="w-4 h-4" />}
            >
              Request Free Estimate
            </Button>
          </>
        }
      />

      <section className="py-10 sm:py-14 bg-[#F7F5F0] border-b border-[#E5E0D7]">
        <Container size="wide">
          <OurWorkGalleryClient
            categories={categories}
            initialItems={gallery.items}
            initialMeta={gallery.meta}
            apiBaseUrl={apiBaseUrl}
          />
        </Container>
      </section>
    </div>
  );
}
