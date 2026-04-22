import { Link, useRoute } from "wouter";
import { useGetOrder } from "@workspace/api-client-react";
import { formatPrice } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { AspectRatio } from "@/components/ui/aspect-ratio";
import { Check, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";
import { Skeleton } from "@/components/ui/skeleton";

export default function OrderConfirmation() {
  const [, params] = useRoute<{ id: string }>("/orders/:id");
  const { data: order, isLoading } = useGetOrder(params?.id ?? "");

  if (isLoading || !order) {
    return (
      <div className="container mx-auto px-4 py-16 max-w-3xl space-y-6">
        <Skeleton className="h-12 w-2/3" />
        <Skeleton className="h-6 w-1/3" />
        <Skeleton className="h-40 w-full" />
      </div>
    );
  }

  const orderShort = order.id.slice(0, 8).toUpperCase();
  const date = new Date(order.createdAt).toLocaleDateString(undefined, {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <div className="container mx-auto px-4 py-12 md:py-20 max-w-3xl">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="text-center mb-12"
      >
        <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-primary text-primary-foreground mb-6">
          <Check className="h-6 w-6" />
        </div>
        <h1 className="font-serif text-4xl md:text-5xl mb-3">
          Thank you, {order.fullName.split(" ")[0]}.
        </h1>
        <p className="text-muted-foreground text-lg">
          Your order has been received. A confirmation has been sent to {order.email}.
        </p>
      </motion.div>

      <div className="bg-secondary/40 p-8 mb-8">
        <div className="flex flex-wrap justify-between gap-4 mb-6">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
              Order
            </p>
            <p className="font-medium">#{orderShort}</p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
              Date
            </p>
            <p className="font-medium">{date}</p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
              Status
            </p>
            <p className="font-medium capitalize">{order.status}</p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
              Total
            </p>
            <p className="font-medium">
              {formatPrice(order.total, order.currency)}
            </p>
          </div>
        </div>

        <Separator className="my-6" />

        <h2 className="font-serif text-xl mb-4">Items</h2>
        <div className="space-y-4 mb-6">
          {order.items.map((item) => (
            <div key={item.id} className="flex gap-4 items-start">
              <div className="w-20 shrink-0">
                <AspectRatio ratio={1} className="bg-muted">
                  <img
                    src={item.product.images[0]}
                    alt={item.product.name}
                    className="object-cover w-full h-full"
                  />
                </AspectRatio>
              </div>
              <div className="flex-1">
                <p className="font-medium">{item.product.name}</p>
                <p className="text-sm text-muted-foreground">
                  Qty {item.quantity} ·{" "}
                  {formatPrice(item.product.price, order.currency)} each
                </p>
              </div>
              <div className="text-right font-medium">
                {formatPrice(item.lineTotal, order.currency)}
              </div>
            </div>
          ))}
        </div>

        <Separator />

        <div className="space-y-2 text-sm pt-6">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Subtotal</span>
            <span>{formatPrice(order.subtotal, order.currency)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Shipping</span>
            <span>
              {order.shipping === 0
                ? "Free"
                : formatPrice(order.shipping, order.currency)}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Tax</span>
            <span>{formatPrice(order.tax, order.currency)}</span>
          </div>
          <Separator className="my-2" />
          <div className="flex justify-between text-base font-medium">
            <span>Total</span>
            <span>{formatPrice(order.total, order.currency)}</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
        <div>
          <h3 className="font-medium uppercase text-xs tracking-[0.2em] mb-3">
            Shipping to
          </h3>
          <p className="text-sm leading-relaxed text-muted-foreground">
            {order.fullName}
            <br />
            {order.address}
            <br />
            {order.city}, {order.postalCode}
            <br />
            {order.country}
          </p>
        </div>
        <div>
          <h3 className="font-medium uppercase text-xs tracking-[0.2em] mb-3">
            Delivery
          </h3>
          <p className="text-sm leading-relaxed text-muted-foreground">
            Your order will arrive in 5-7 business days. We'll send you a tracking
            link as soon as it ships.
          </p>
        </div>
      </div>

      <div className="text-center">
        <Button asChild size="lg" className="rounded-none">
          <Link href="/shop">
            Continue shopping <ArrowRight className="ml-2 h-4 w-4" />
          </Link>
        </Button>
      </div>
    </div>
  );
}
