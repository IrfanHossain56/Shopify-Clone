import { Router, type IRouter } from "express";
import {
  db,
  cartsTable,
  cartItemsTable,
  productsTable,
  categoriesTable,
} from "@workspace/db";
import { eq } from "drizzle-orm";
import { serializeProduct } from "../lib/serializers";

const router: IRouter = Router();

const SHIPPING_FLAT = 8.0;
const FREE_SHIPPING_THRESHOLD = 150;
const TAX_RATE = 0.0875;

async function buildCart(cartId: string) {
  const items = await db
    .select()
    .from(cartItemsTable)
    .leftJoin(productsTable, eq(cartItemsTable.productId, productsTable.id))
    .leftJoin(categoriesTable, eq(productsTable.categoryId, categoriesTable.id))
    .where(eq(cartItemsTable.cartId, cartId));

  const serializedItems = items
    .filter((r) => r.products != null)
    .map((r) => {
      const product = serializeProduct(r.products!, r.categories);
      return {
        id: r.cart_items.id,
        productId: r.cart_items.productId,
        quantity: r.cart_items.quantity,
        product,
        lineTotal: Number((product.price * r.cart_items.quantity).toFixed(2)),
      };
    });

  const subtotal = Number(
    serializedItems.reduce((s, i) => s + i.lineTotal, 0).toFixed(2),
  );
  const shipping =
    subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FLAT;
  const tax = Number((subtotal * TAX_RATE).toFixed(2));
  const total = Number((subtotal + shipping + tax).toFixed(2));
  const itemCount = serializedItems.reduce((n, i) => n + i.quantity, 0);

  return {
    id: cartId,
    items: serializedItems,
    subtotal,
    shipping,
    tax,
    total,
    itemCount,
    currency: "USD",
  };
}

router.get("/cart", async (req, res) => {
  let cartId = req.query.cartId as string | undefined;
  if (!cartId) {
    const newCart = await db.insert(cartsTable).values({}).returning();
    cartId = newCart[0].id;
  } else {
    const exists = await db.query.cartsTable.findFirst({
      where: eq(cartsTable.id, cartId),
    });
    if (!exists) {
      const newCart = await db.insert(cartsTable).values({}).returning();
      cartId = newCart[0].id;
    }
  }
  res.json(await buildCart(cartId));
});

router.post("/cart", async (req, res) => {
  const { cartId: providedCartId, productId, quantity } = req.body as {
    cartId?: string;
    productId: string;
    quantity: number;
  };
  let cartId = providedCartId;
  if (!cartId) {
    const newCart = await db.insert(cartsTable).values({}).returning();
    cartId = newCart[0].id;
  } else {
    const exists = await db.query.cartsTable.findFirst({
      where: eq(cartsTable.id, cartId),
    });
    if (!exists) {
      const newCart = await db.insert(cartsTable).values({}).returning();
      cartId = newCart[0].id;
    }
  }

  const existingItem = await db.query.cartItemsTable.findFirst({
    where: (t, { and: a, eq: e }) =>
      a(e(t.cartId, cartId!), e(t.productId, productId)),
  });

  if (existingItem) {
    await db
      .update(cartItemsTable)
      .set({ quantity: existingItem.quantity + quantity })
      .where(eq(cartItemsTable.id, existingItem.id));
  } else {
    await db.insert(cartItemsTable).values({ cartId, productId, quantity });
  }

  res.json(await buildCart(cartId));
});

router.patch("/cart/items/:itemId", async (req, res) => {
  const itemId = req.params.itemId;
  const { quantity } = req.body as { cartId: string; quantity: number };
  const item = await db.query.cartItemsTable.findFirst({
    where: eq(cartItemsTable.id, itemId),
  });
  if (!item) {
    res.status(404).json({ error: "Item not found" });
    return;
  }
  if (quantity <= 0) {
    await db.delete(cartItemsTable).where(eq(cartItemsTable.id, itemId));
  } else {
    await db
      .update(cartItemsTable)
      .set({ quantity })
      .where(eq(cartItemsTable.id, itemId));
  }
  res.json(await buildCart(item.cartId));
});

router.delete("/cart/items/:itemId", async (req, res) => {
  const itemId = req.params.itemId;
  const item = await db.query.cartItemsTable.findFirst({
    where: eq(cartItemsTable.id, itemId),
  });
  if (!item) {
    res.status(404).json({ error: "Item not found" });
    return;
  }
  await db.delete(cartItemsTable).where(eq(cartItemsTable.id, itemId));
  res.json(await buildCart(item.cartId));
});

export default router;
