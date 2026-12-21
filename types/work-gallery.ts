export interface WorkGalleryRelatedProject {
  id: string;
  slug: string;
  title: string;
  locationLabel?: string | null;
  category?: { name: string; slug: string };
}

export interface WorkGalleryPreviewImage {
  id: string;
  secureUrl: string;
  publicId: string;
  title?: string | null;
  altText?: string | null;
  width?: number | null;
  height?: number | null;
}

export interface WorkCategory {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  coverImage?: string | null;
  displayOrder: number;
  isFeatured: boolean;
  mediaCount: number;
  previewImages: WorkGalleryPreviewImage[];
}

export interface WorkGalleryItem {
  id: string;
  mediaAssetId: string;
  secureUrl: string;
  publicId: string;
  mediaType: "IMAGE" | "VIDEO" | string;
  title?: string | null;
  description?: string | null;
  caption?: string | null;
  altText?: string | null;
  width?: number | null;
  height?: number | null;
  categories?: { slug: string; name: string }[];
  relatedProject?: WorkGalleryRelatedProject | null;
}

export interface WorkCategoryRelatedProjectCard {
  id: string;
  slug: string;
  title: string;
  shortDescription: string;
  locationLabel?: string | null;
  categorySlug: string;
  categoryName: string;
  coverImage?: string | null;
}

export interface PaginationMeta {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

export interface WorkCategoryDetail {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  coverImage?: string | null;
  displayOrder: number;
  isFeatured: boolean;
  mediaCount: number;
  items: WorkGalleryItem[];
  relatedProjects: WorkCategoryRelatedProjectCard[];
  meta: PaginationMeta;
}
