import { Router, type IRouter } from "express";
import { db, productsTable, categoriesTable } from "@workspace/db";
import { and, asc, desc, eq, gte, ilike, lte, or, sql } from "drizzle-orm";
import { serializeProduct } from "../lib/serializers";

const router: IRouter = Router();

router.get("/products/featured", async (_req, res) => {
  const rows = await db
    .select()
    .from(productsTable)
    .leftJoin(categoriesTable, eq(productsTable.categoryId, categoriesTable.id))
    .where(eq(productsTable.isFeatured, true))
    .limit(8);
  res.json(rows.map((r) => serializeProduct(r.products, r.categories)));
});

router.get("/products/:slug/related", async (req, res) => {
  const slug = req.params.slug;
  const product = await db.query.productsTable.findFirst({
    where: eq(productsTable.slug, slug),
  });
  if (!product) {
    res.json([]);
    return;
  }
  const rows = await db
    .select()
    .from(productsTable)
    .leftJoin(categoriesTable, eq(productsTable.categoryId, categoriesTable.id))
    .where(
      and(
        product.categoryId
          ? eq(productsTable.categoryId, product.categoryId)
          : sql`true`,
        sql`${productsTable.id} != ${product.id}`,
      ),
    )
    .limit(4);
  res.json(rows.map((r) => serializeProduct(r.products, r.categories)));
});

router.get("/products/:slug", async (req, res) => {
  const slug = req.params.slug;
  const row = await db
    .select()
    .from(productsTable)
    .leftJoin(categoriesTable, eq(productsTable.categoryId, categoriesTable.id))
    .where(eq(productsTable.slug, slug))
    .limit(1);
  if (row.length === 0) {
    res.status(404).json({ error: "Not found" });
    return;
  }
  res.json(serializeProduct(row[0].products, row[0].categories));
});

router.get("/products", async (req, res) => {
  const q = req.query.q as string | undefined;
  const category = req.query.category as string | undefined;
  const sort = (req.query.sort as string | undefined) ?? "featured";
  const minPrice = req.query.minPrice ? Number(req.query.minPrice) : undefined;
  const maxPrice = req.query.maxPrice ? Number(req.query.maxPrice) : undefined;
  const limit = req.query.limit ? Number(req.query.limit) : 24;
  const offset = req.query.offset ? Number(req.query.offset) : 0;

  const conditions = [] as ReturnType<typeof eq>[];
  if (q) {
    conditions.push(
      or(
        ilike(productsTable.name, `%${q}%`),
        ilike(productsTable.description, `%${q}%`),
      ) as ReturnType<typeof eq>,
    );
  }
  if (category) {
    const cat = await db.query.categoriesTable.findFirst({
      where: eq(categoriesTable.slug, category),
    });
    if (cat) {
      conditions.push(eq(productsTable.categoryId, cat.id));
    } else {
      res.json({ items: [], total: 0, limit, offset });
      return;
    }
  }
  if (minPrice != null) {
    conditions.push(gte(productsTable.price, String(minPrice)) as ReturnType<typeof eq>);
  }
  if (maxPrice != null) {
    conditions.push(lte(productsTable.price, String(maxPrice)) as ReturnType<typeof eq>);
  }
  const whereExpr = conditions.length > 0 ? and(...conditions) : undefined;

  let orderBy;
  switch (sort) {
    case "price_asc":
      orderBy = asc(productsTable.price);
      break;
    case "price_desc":
      orderBy = desc(productsTable.price);
      break;
    case "newest":
      orderBy = desc(productsTable.createdAt);
      break;
    case "rating":
      orderBy = desc(productsTable.rating);
      break;
    default:
      orderBy = desc(productsTable.isFeatured);
  }

  const rows = await db
    .select()
    .from(productsTable)
    .leftJoin(categoriesTable, eq(productsTable.categoryId, categoriesTable.id))
    .where(whereExpr)
    .orderBy(orderBy)
    .limit(limit)
    .offset(offset);

  const totalRow = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(productsTable)
    .where(whereExpr);
  const total = totalRow[0]?.count ?? 0;

  res.json({
    items: rows.map((r) => serializeProduct(r.products, r.categories)),
    total,
    limit,
    offset,
  });
});

export default router;
