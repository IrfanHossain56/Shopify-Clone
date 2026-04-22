import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useCartId } from "@/hooks/use-cart-id";
import {
  useGetCart,
  useCreateOrder,
  getGetCartQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { formatPrice } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { AspectRatio } from "@/components/ui/aspect-ratio";
import { toast } from "sonner";
import { Lock } from "lucide-react";

const COUNTRIES = [
  "United States",
  "Canada",
  "United Kingdom",
  "Germany",
  "France",
  "Japan",
  "Australia",
  "Bangladesh"
];

export default function Checkout() {
  const { cartId, clearCartId } = useCartId();
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const { data: cart } = useGetCart(
    { cartId: cartId ?? "" },
    {
      query: {
        enabled: !!cartId,
        queryKey: getGetCartQueryKey({ cartId: cartId ?? "" }),
      },
    },
  );

  const [form, setForm] = useState({
    email: "",
    fullName: "",
    address: "",
    city: "",
    postalCode: "",
    country: "United States",
  });

  const createOrder = useCreateOrder({
    mutation: {
      onSuccess: (order) => {
        clearCartId();
        queryClient.removeQueries({
          queryKey: getGetCartQueryKey({ cartId: cartId ?? "" }),
        });
        setLocation(`/orders/${order.id}`);
      },
      onError: () => {
        toast.error("Could not place order. Please try again.");
      },
    },
  });

  if (!cartId || !cart || cart.items.length === 0) {
    return (
      <div className="container mx-auto px-4 py-24 text-center">
        <h1 className="font-serif text-4xl mb-3">Your cart is empty</h1>
        <p className="text-muted-foreground mb-8">
          Add a few things before checking out.
        </p>
        <Button asChild className="rounded-none">
          <Link href="/shop">Back to shop</Link>
        </Button>
      </div>
    );
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createOrder.mutate({
      data: {
        cartId: cart.id,
        ...form,
      },
    });
  };

  return (
    <div className="container mx-auto px-4 py-12 md:py-16">
      <div className="max-w-6xl mx-auto">
        <h1 className="font-serif text-4xl md:text-5xl mb-2">Checkout</h1>
        <p className="text-muted-foreground mb-10 flex items-center gap-2">
          <Lock className="h-3.5 w-3.5" /> Secure checkout
        </p>

        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 lg:grid-cols-[1fr,420px] gap-12 lg:gap-16">
            <div className="space-y-10">
              <section className="space-y-5">
                <h2 className="font-serif text-2xl">Contact</h2>
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    required
                    className="rounded-none h-11"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                  />
                </div>
              </section>

              <section className="space-y-5">
                <h2 className="font-serif text-2xl">Shipping address</h2>
                <div className="space-y-2">
                  <Label htmlFor="fullName">Full name</Label>
                  <Input
                    id="fullName"
                    required
                    className="rounded-none h-11"
                    value={form.fullName}
                    onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="address">Street address</Label>
                  <Input
                    id="address"
                    required
                    className="rounded-none h-11"
                    value={form.address}
                    onChange={(e) => setForm({ ...form, address: e.target.value })}
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="city">City</Label>
                    <Input
                      id="city"
                      required
                      className="rounded-none h-11"
                      value={form.city}
                      onChange={(e) => setForm({ ...form, city: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="postalCode">Postal code</Label>
                    <Input
                      id="postalCode"
                      required
                      className="rounded-none h-11"
                      value={form.postalCode}
                      onChange={(e) =>
                        setForm({ ...form, postalCode: e.target.value })
                      }
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="country">Country</Label>
                  <Select
                    value={form.country}
                    onValueChange={(v) => setForm({ ...form, country: v })}
                  >
                    <SelectTrigger id="country" className="rounded-none h-11">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {COUNTRIES.map((c) => (
                        <SelectItem key={c} value={c}>
                          {c}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </section>

              <section className="space-y-3">
                <h2 className="font-serif text-2xl">Payment</h2>
                <div className="bg-muted/50 p-6 text-sm text-muted-foreground border border-border">
                  This is a demo storefront. No real payment is collected. Click
                  "Place order" to complete a sample order.
                </div>
              </section>

              <Button
                type="submit"
                size="lg"
                className="w-full rounded-none h-12"
                disabled={createOrder.isPending}
              >
                {createOrder.isPending
                  ? "Placing order..."
                  : `Place order · ${formatPrice(cart.total, cart.currency)}`}
              </Button>
            </div>

            <aside className="lg:sticky lg:top-24 lg:self-start">
              <div className="bg-secondary/40 p-8 space-y-5">
                <h2 className="font-serif text-2xl">Your order</h2>
                <Separator />
                <div className="space-y-4 max-h-80 overflow-y-auto">
                  {cart.items.map((item) => (
                    <div key={item.id} className="flex gap-3 items-start">
                      <div className="w-16 shrink-0">
                        <AspectRatio ratio={1} className="bg-muted">
                          <img
                            src={item.product.images[0]}
                            alt={item.product.name}
                            className="object-cover w-full h-full"
                          />
                        </AspectRatio>
                      </div>
                      <div className="flex-1 text-sm">
                        <div className="font-medium leading-snug">
                          {item.product.name}
                        </div>
                        <div className="text-muted-foreground">
                          Qty {item.quantity}
                        </div>
                      </div>
                      <div className="text-sm font-medium">
                        {formatPrice(item.lineTotal, cart.currency)}
                      </div>
                    </div>
                  ))}
                </div>
                <Separator />
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Subtotal</span>
                    <span>{formatPrice(cart.subtotal, cart.currency)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Shipping</span>
                    <span>
                      {cart.shipping === 0
                        ? "Free"
                        : formatPrice(cart.shipping, cart.currency)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Tax</span>
                    <span>{formatPrice(cart.tax, cart.currency)}</span>
                  </div>
                </div>
                <Separator />
                <div className="flex justify-between text-lg font-medium">
                  <span>Total</span>
                  <span>{formatPrice(cart.total, cart.currency)}</span>
                </div>
              </div>
            </aside>
          </div>
        </form>
      </div>
    </div>
  );
}
