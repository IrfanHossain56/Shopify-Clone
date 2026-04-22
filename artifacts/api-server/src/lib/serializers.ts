import type { Product, Category } from "@workspace/db";

export interface SerializedCategory {
  id: string;
  slug: string;
  name: string;
  description: string;
  imageUrl: string;
  productCount: number;
}

export interface SerializedProduct {
  id: string;
  slug: string;
  name: string;
  description: string;
  price: number;
  compareAtPrice: number | null;
  currency: string;
  images: string[];
  category?: SerializedCategory;
  rating: number;
  reviewCount: number;
  inStock: boolean;
  stockCount: number;
  isFeatured: boolean;
  isNew: boolean;
  tags: string[];
  createdAt: string;
}

export function serializeCategory(c: Category, productCount = 0): SerializedCategory {
  return {
    id: c.id,
    slug: c.slug,
    name: c.name,
    description: c.description,
    imageUrl: c.imageUrl,
    productCount,
  };
}

export function serializeProduct(
  p: Product,
  category?: Category | null,
): SerializedProduct {
  return {
    id: p.id,
    slug: p.slug,
    name: p.name,
    description: p.description,
    price: Number(p.price),
    compareAtPrice: p.compareAtPrice == null ? null : Number(p.compareAtPrice),
    currency: p.currency,
    images: p.images ?? [],
    category: category ? serializeCategory(category) : undefined,
    rating: Number(p.rating),
    reviewCount: p.reviewCount,
    inStock: p.stockCount > 0,
    stockCount: p.stockCount,
    isFeatured: p.isFeatured,
    isNew: p.isNew,
    tags: p.tags ?? [],
    createdAt: p.createdAt.toISOString(),
  };
}
