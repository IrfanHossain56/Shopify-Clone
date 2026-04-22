import { Router, type IRouter } from "express";
import { db, productsTable, categoriesTable } from "@workspace/db";
import { desc, eq, sql } from "drizzle-orm";
import { serializeProduct } from "../lib/serializers";

const router: IRouter = Router();

router.get("/storefront/home", async (_req, res) => {
  const featured = await db
    .select()
    .from(productsTable)
    .leftJoin(categoriesTable, eq(productsTable.categoryId, categoriesTable.id))
    .where(eq(productsTable.isFeatured, true))
    .limit(6);

  const newArrivals = await db
    .select()
    .from(productsTable)
    .leftJoin(categoriesTable, eq(productsTable.categoryId, categoriesTable.id))
    .where(eq(productsTable.isNew, true))
    .orderBy(desc(productsTable.createdAt))
    .limit(8);

  const bestSellers = await db
    .select()
    .from(productsTable)
    .leftJoin(categoriesTable, eq(productsTable.categoryId, categoriesTable.id))
    .where(eq(productsTable.isBestSeller, true))
    .limit(8);

  const collections = await db
    .select({
      id: categoriesTable.id,
      slug: categoriesTable.slug,
      name: categoriesTable.name,
      description: categoriesTable.description,
      imageUrl: categoriesTable.imageUrl,
      productCount: sql<number>`count(${productsTable.id})::int`,
    })
    .from(categoriesTable)
    .leftJoin(productsTable, eq(productsTable.categoryId, categoriesTable.id))
    .groupBy(categoriesTable.id);

  res.json({
    hero: {
      headline: "Objects worth keeping.",
      subhead:
        "Lighting, textiles, ceramics, and small furniture from independent makers — designed slowly, built to last.",
      ctaLabel: "Shop the collection",
      ctaHref: "/shop",
      imageUrl:
        "https://images.unsplash.com/photo-1556228453-efd6c1ff04f6?auto=format&fit=crop&w=1800&q=80",
    },
    featured: featured.map((r) => serializeProduct(r.products, r.categories)),
    newArrivals: newArrivals.map((r) => serializeProduct(r.products, r.categories)),
    bestSellers: bestSellers.map((r) => serializeProduct(r.products, r.categories)),
    collections,
  });
});

export default router;
