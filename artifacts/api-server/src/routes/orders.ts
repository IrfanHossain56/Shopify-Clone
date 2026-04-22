import { Router, type IRouter } from "express";
import {
  db,
  cartItemsTable,
  cartsTable,
  ordersTable,
  orderItemsTable,
  productsTable,
  categoriesTable,
} from "@workspace/db";
import { eq } from "drizzle-orm";
import { serializeProduct } from "../lib/serializers";

const router: IRouter = Router();

const SHIPPING_FLAT = 8.0;
const FREE_SHIPPING_THRESHOLD = 150;
const TAX_RATE = 0.0875;

router.post("/orders", async (req, res) => {
  const { cartId, email, fullName, address, city, postalCode, country } =
    req.body as {
      cartId: string;
      email: string;
      fullName: string;
      address: string;
      city: string;
      postalCode: string;
      country: string;
    };

  const cartRows = await db
    .select()
    .from(cartItemsTable)
    .leftJoin(productsTable, eq(cartItemsTable.productId, productsTable.id))
    .leftJoin(categoriesTable, eq(productsTable.categoryId, categoriesTable.id))
    .where(eq(cartItemsTable.cartId, cartId));

  if (cartRows.length === 0) {
    res.status(400).json({ error: "Cart is empty" });
    return;
  }

  const items = cartRows
    .filter((r) => r.products)
    .map((r) => ({
      product: serializeProduct(r.products!, r.categories),
      quantity: r.cart_items.quantity,
      cartItemId: r.cart_items.id,
      productId: r.cart_items.productId,
    }));

  const subtotal = Number(
    items.reduce((s, i) => s + i.product.price * i.quantity, 0).toFixed(2),
  );
  const shipping = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FLAT;
  const tax = Number((subtotal * TAX_RATE).toFixed(2));
  const total = Number((subtotal + shipping + tax).toFixed(2));

  const inserted = await db
    .insert(ordersTable)
    .values({
      email,
      fullName,
      address,
      city,
      postalCode,
      country,
      subtotal: String(subtotal),
      shipping: String(shipping),
      tax: String(tax),
      total: String(total),
      currency: "USD",
      status: "confirmed",
    })
    .returning();
  const order = inserted[0];

  for (const i of items) {
    await db.insert(orderItemsTable).values({
      orderId: order.id,
      productId: i.productId,
      quantity: i.quantity,
      unitPrice: String(i.product.price),
    });
  }

  await db.delete(cartItemsTable).where(eq(cartItemsTable.cartId, cartId));
  await db.delete(cartsTable).where(eq(cartsTable.id, cartId));

  res.json({
    id: order.id,
    email: order.email,
    fullName: order.fullName,
    address: order.address,
    city: order.city,
    postalCode: order.postalCode,
    country: order.country,
    items: items.map((i) => ({
      id: i.cartItemId,
      productId: i.productId,
      quantity: i.quantity,
      product: i.product,
      lineTotal: Number((i.product.price * i.quantity).toFixed(2)),
    })),
    subtotal,
    shipping,
    tax,
    total,
    currency: order.currency,
    status: order.status,
    createdAt: order.createdAt.toISOString(),
  });
});

router.get("/orders/:id", async (req, res) => {
  const id = req.params.id;
  const order = await db.query.ordersTable.findFirst({
    where: eq(ordersTable.id, id),
  });
  if (!order) {
    res.status(404).json({ error: "Order not found" });
    return;
  }
  const itemRows = await db
    .select()
    .from(orderItemsTable)
    .leftJoin(productsTable, eq(orderItemsTable.productId, productsTable.id))
    .leftJoin(categoriesTable, eq(productsTable.categoryId, categoriesTable.id))
    .where(eq(orderItemsTable.orderId, id));

  const items = itemRows
    .filter((r) => r.products)
    .map((r) => {
      const product = serializeProduct(r.products!, r.categories);
      const unitPrice = Number(r.order_items.unitPrice);
      return {
        id: r.order_items.id,
        productId: r.order_items.productId,
        quantity: r.order_items.quantity,
        product: { ...product, price: unitPrice },
        lineTotal: Number((unitPrice * r.order_items.quantity).toFixed(2)),
      };
    });

  res.json({
    id: order.id,
    email: order.email,
    fullName: order.fullName,
    address: order.address,
    city: order.city,
    postalCode: order.postalCode,
    country: order.country,
    items,
    subtotal: Number(order.subtotal),
    shipping: Number(order.shipping),
    tax: Number(order.tax),
    total: Number(order.total),
    currency: order.currency,
    status: order.status,
    createdAt: order.createdAt.toISOString(),
  });
});

export default router;
