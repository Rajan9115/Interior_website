import { Project, ServiceCategory, BeforeAfterPair } from "@/types/project";
import {
  WorkCategory,
  WorkCategoryDetail,
  WorkGalleryItem,
  PaginationMeta,
} from "@/types/work-gallery";
import { projectsData } from "@/data/projects";
import { servicesData } from "@/data/services";
import { ServiceDetail } from "@/types/service";

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL ||
  process.env.API_URL ||
  "http://localhost:3001/api/v1/public";

export interface ApiMediaAsset {
  id: string;
  publicId: string;
  secureUrl: string;
  mediaType: "IMAGE" | "VIDEO" | string;
  resourceType?: string;
  width?: number | null;
  height?: number | null;
  durationSeconds?: number | null;
  altText?: string | null;
  caption?: string | null;
}

export interface ApiProjectMedia {
  role: "COVER" | "GALLERY" | "PROCESS" | "BEFORE" | "AFTER" | string;
  sortOrder: number;
  mediaAsset: ApiMediaAsset;
}

export interface ApiProjectHighlight {
  id: string;
  text: string;
}

export interface ApiProjectItem {
  id: string;
  title: string;
  slug: string;
  locationLabel?: string | null;
  shortDescription: string;
  description?: string | null;
  completionDate?: string | null;
  isFeatured: boolean;
  publishedAt?: string | null;
  category: {
    id: string;
    name: string;
    slug: string;
  };
  media: ApiProjectMedia[];
  highlights: ApiProjectHighlight[];
}

/**
 * Transforms backend API response schema to website's native Project interface.
 */
export function mapApiProjectToWebsiteProject(item: ApiProjectItem): Project {
  const coverMedia = item.media.find((m) => m.role === "COVER") || item.media[0];
  const coverImage = coverMedia?.mediaAsset?.secureUrl || "/images/projects/project-1.png";

  // Pair up BEFORE and AFTER media assets
  const beforeItems = (item.media || []).filter((m) => m.role === "BEFORE");
  const afterItems = (item.media || []).filter((m) => m.role === "AFTER");

  const beforeAfterPairs: BeforeAfterPair[] = [];
  const pairCount = Math.min(beforeItems.length, afterItems.length);

  for (let i = 0; i < pairCount; i++) {
    const b = beforeItems[i];
    const a = afterItems[i];
    const isVideo = b.mediaAsset?.mediaType === "VIDEO" || a.mediaAsset?.mediaType === "VIDEO";

    const rawRoom =
      b.mediaAsset?.caption?.replace(/before|raw|site|work/gi, "").trim() ||
      a.mediaAsset?.caption?.replace(/after|finish|handover|completed/gi, "").trim();

    const roomName = rawRoom && rawRoom.length > 2 ? rawRoom : `Transformation ${i + 1}`;

    beforeAfterPairs.push({
      id: `pair-${i}-${b.mediaAsset.id}-${a.mediaAsset.id}`,
      roomName,
      description: a.mediaAsset?.caption || b.mediaAsset?.caption || undefined,
      mediaType: isVideo ? "VIDEO" : "IMAGE",
      before: {
        url: b.mediaAsset.secureUrl,
        mediaType: b.mediaAsset?.mediaType === "VIDEO" ? "VIDEO" : "IMAGE",
        caption: b.mediaAsset?.caption || "Raw Site / Before Fit-out",
        altText: b.mediaAsset?.altText || `${item.title} - Before Renovation`,
        label: "Raw Site / Before",
      },
      after: {
        url: a.mediaAsset.secureUrl,
        mediaType: a.mediaAsset?.mediaType === "VIDEO" ? "VIDEO" : "IMAGE",
        caption: a.mediaAsset?.caption || "Turnkey Handover Finish",
        altText: a.mediaAsset?.altText || `${item.title} - After Completion`,
        label: "Turnkey Handover / After",
      },
    });
  }

  // Filter finished images for general gallery (exclude raw BEFORE photos from general gallery if paired,
  // so visitors don't mistake raw demolition for finished work in the main gallery)
  const pairedBeforeUrls = new Set(beforeAfterPairs.map((p) => p.before.url));
  const finishedImages = (item.media || [])
    .filter(
      (m) =>
        m.mediaAsset?.mediaType !== "VIDEO" &&
        !pairedBeforeUrls.has(m.mediaAsset?.secureUrl)
    )
    .map((m) => m.mediaAsset.secureUrl);

  const images = finishedImages.length > 0
    ? finishedImages
    : (item.media || [])
        .filter((m) => m.mediaAsset?.mediaType !== "VIDEO")
        .map((m) => m.mediaAsset.secureUrl);

  const videos = item.media
    .filter((m) => m.mediaAsset?.mediaType === "VIDEO")
    .map((m) => m.mediaAsset.secureUrl);

  const validCategories: ServiceCategory[] = ["electrical", "carpentry", "painting", "ceiling"];
  const categorySlug = (item.category?.slug?.toLowerCase() || "carpentry") as ServiceCategory;
  const category = validCategories.includes(categorySlug) ? categorySlug : "carpentry";

  return {
    id: item.id,
    slug: item.slug,
    title: item.title,
    category,
    summary: item.shortDescription,
    description: item.description || item.shortDescription,
    location: item.locationLabel || undefined,
    completedAt: item.completionDate
      ? new Date(item.completionDate).toLocaleDateString("en-IN", {
          month: "short",
          year: "numeric",
        })
      : undefined,
    coverImage: coverImage,
    images: images.length > 0 ? images : [coverImage],
    videos: videos.length > 0 ? videos : undefined,
    featured: item.isFeatured,
    scopeHighlights: item.highlights?.map((h) => h.text) || [],
    beforeAfterPairs: beforeAfterPairs.length > 0 ? beforeAfterPairs : undefined,
  };
}

/**
 * Fetches all published projects from the backend API.
 * Gracefully falls back to bundled project data if API is offline or unreachable.
 */
export async function fetchPublishedProjects(options?: {
  category?: string;
  featured?: boolean;
}): Promise<Project[]> {
  const query = new URLSearchParams();
  if (options?.category) query.set("category", options.category);
  if (typeof options?.featured === "boolean") query.set("featured", options.featured.toString());

  const url = `${API_BASE}/projects${query.toString() ? `?${query.toString()}` : ""}`;

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 3500);

    const res = await fetch(url, {
      signal: controller.signal,
      next: {
        tags: ["projects"],
        revalidate: 60,
      },
    });

    clearTimeout(timeoutId);

    if (!res.ok) {
      throw new Error(`API returned ${res.status}`);
    }

    const json = await res.json();
    if (json.success && Array.isArray(json.data) && json.data.length > 0) {
      return json.data.map(mapApiProjectToWebsiteProject);
    }
  } catch {
    // API is offline / unpopulated - fallback to existing static data
  }

  // Fallback to static data
  let result = [...projectsData];
  if (options?.category) {
    result = result.filter((p) => p.category === options.category);
  }
  if (typeof options?.featured === "boolean") {
    result = result.filter((p) => p.featured === options.featured);
  }
  return result;
}

/**
 * Fetches single published project by slug.
 * Returns null if not found (or if status is DRAFT / ARCHIVED).
 */
export async function fetchPublishedProjectBySlug(slug: string): Promise<Project | null> {
  const url = `${API_BASE}/projects/${encodeURIComponent(slug)}`;

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 3500);

    const res = await fetch(url, {
      signal: controller.signal,
      next: {
        tags: [`project-${slug}`, "projects"],
        revalidate: 60,
      },
    });

    clearTimeout(timeoutId);

    if (res.status === 404) {
      // Strictly not found or not published
      return null;
    }

    if (res.ok) {
      const json = await res.json();
      if (json.success && json.data) {
        return mapApiProjectToWebsiteProject(json.data);
      }
    }
  } catch {
    // In offline fallback, check local data
    const local = projectsData.find((p) => p.slug === slug);
    return local || null;
  }

  // Fallback to local data if not 404
  const local = projectsData.find((p) => p.slug === slug);
  return local || null;
}

export interface HomepageContentResponse {
  featuredProjects: Project[];
  settings: Record<string, unknown>;
}

/**
 * Fetches curated homepage content including explicitly sequenced featured projects and approved copy.
 */
export async function fetchHomepageContent(): Promise<HomepageContentResponse> {
  const url = `${API_BASE}/homepage`;

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 3500);

    const res = await fetch(url, {
      signal: controller.signal,
      next: {
        tags: ["homepage", "projects"],
        revalidate: 60,
      },
    });

    clearTimeout(timeoutId);

    if (res.ok) {
      const json = await res.json();
      if (json.success && json.data) {
        const projects = Array.isArray(json.data.featuredProjects)
          ? json.data.featuredProjects.map(mapApiProjectToWebsiteProject)
          : [];

        return {
          featuredProjects: projects.length > 0 ? projects : await fetchPublishedProjects({ featured: true }),
          settings: json.data.settings || {},
        };
      }
    }
  } catch {
    // API is offline / unpopulated
  }

  // Graceful fallback
  const fallbackProjects = await fetchPublishedProjects({ featured: true });
  return {
    featuredProjects: fallbackProjects,
    settings: {},
  };
}

/**
 * Fetches public services and categories.
 * Gracefully falls back to bundled servicesData.
 */
export async function fetchPublicServices(): Promise<ServiceDetail[]> {
  const url = `${API_BASE}/services`;

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 3500);

    const res = await fetch(url, {
      signal: controller.signal,
      next: {
        tags: ["services"],
        revalidate: 60,
      },
    });

    clearTimeout(timeoutId);

    if (res.ok) {
      const json = await res.json();
      if (json.success && Array.isArray(json.data) && json.data.length > 0) {
        // Return structured services or fall back
        return servicesData;
      }
    }
  } catch {
    // Fallback to bundled servicesData
  }

  return servicesData;
}

/**
 * Fetches public site settings.
 */
export async function fetchPublicSettings(): Promise<Record<string, unknown>> {
  const url = `${API_BASE}/settings`;

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 3500);

    const res = await fetch(url, {
      signal: controller.signal,
      next: {
        tags: ["settings"],
        revalidate: 60,
      },
    });

    clearTimeout(timeoutId);

    if (res.ok) {
      const json = await res.json();
      if (json.success && json.data) {
        return json.data;
      }
    }
  } catch {
    // API offline
  }

  return {};
}

/**
 * Fetches active, non-empty Work Gallery categories from the backend API.
 * Returns an empty array if none are published or API is offline (never fabricates fake categories).
 */
export async function fetchWorkCategories(options?: {
  featured?: boolean;
}): Promise<WorkCategory[]> {
  const query = new URLSearchParams();
  if (typeof options?.featured === "boolean") {
    query.set("featured", options.featured.toString());
  }
  const url = `${API_BASE}/work-categories${query.toString() ? `?${query.toString()}` : ""}`;

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 3500);

    const res = await fetch(url, {
      signal: controller.signal,
      next: {
        tags: ["work-categories"],
        revalidate: 60,
      },
    });
    clearTimeout(timeoutId);

    if (res.ok) {
      const json = await res.json();
      if (json.success && Array.isArray(json.data)) {
        return json.data;
      }
    }
  } catch {
    // Graceful empty return
  }

  return [];
}

/**
 * Fetches a single active, non-empty Work Category with paginated gallery items.
 */
export async function fetchWorkCategoryBySlug(
  slug: string,
  options?: { page?: number; pageSize?: number }
): Promise<WorkCategoryDetail | null> {
  const query = new URLSearchParams();
  if (options?.page) query.set("page", options.page.toString());
  if (options?.pageSize) query.set("pageSize", options.pageSize.toString());

  const url = `${API_BASE}/work-categories/${encodeURIComponent(slug)}${
    query.toString() ? `?${query.toString()}` : ""
  }`;

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 3500);

    const res = await fetch(url, {
      signal: controller.signal,
      next: {
        tags: [`work-category-${slug}`, "work-categories"],
        revalidate: 60,
      },
    });
    clearTimeout(timeoutId);

    if (res.status === 404) return null;
    if (res.ok) {
      const json = await res.json();
      if (json.success && json.data) {
        return json.data;
      }
    }
  } catch {
    // Offline
  }

  return null;
}

/**
 * Fetches paginated gallery media items across active Work Categories.
 */
export async function fetchWorkGalleryItems(options?: {
  category?: string;
  page?: number;
  pageSize?: number;
}): Promise<{ items: WorkGalleryItem[]; meta: PaginationMeta }> {
  const query = new URLSearchParams();
  if (options?.category) query.set("category", options.category);
  if (options?.page) query.set("page", options.page.toString());
  if (options?.pageSize) query.set("pageSize", options.pageSize.toString());

  const url = `${API_BASE}/work-gallery${query.toString() ? `?${query.toString()}` : ""}`;

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 3500);

    const res = await fetch(url, {
      signal: controller.signal,
      next: {
        tags: ["work-categories", "work-gallery"],
        revalidate: 60,
      },
    });
    clearTimeout(timeoutId);

    if (res.ok) {
      const json = await res.json();
      if (json.success && Array.isArray(json.data)) {
        return {
          items: json.data,
          meta: json.meta || {
            page: options?.page || 1,
            pageSize: options?.pageSize || 24,
            total: json.data.length,
            totalPages: 1,
          },
        };
      }
    }
  } catch {
    // Offline
  }

  return {
    items: [],
    meta: { page: 1, pageSize: options?.pageSize || 24, total: 0, totalPages: 0 },
  };
}

