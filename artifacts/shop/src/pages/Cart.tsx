import { Link } from "wouter";
import { useCartId } from "@/hooks/use-cart-id";
import {
  useGetCart,
  useUpdateCartItem,
  useRemoveCartItem,
  getGetCartQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { formatPrice } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { AspectRatio } from "@/components/ui/aspect-ratio";
import { Plus, Minus, Trash2, ShoppingBag, ArrowRight } from "lucide-react";

export default function Cart() {
  const { cartId } = useCartId();
  const queryClient = useQueryClient();
  const { data: cart, isLoading } = useGetCart(
    { cartId: cartId ?? "" },
    {
      query: {
        enabled: !!cartId,
        queryKey: getGetCartQueryKey({ cartId: cartId ?? "" }),
      },
    },
  );

  const invalidate = () =>
    queryClient.invalidateQueries({
      queryKey: getGetCartQueryKey({ cartId: cartId ?? "" }),
    });

  const updateItem = useUpdateCartItem({
    mutation: { onSuccess: invalidate },
  });
  const removeItem = useRemoveCartItem({
    mutation: { onSuccess: invalidate },
  });

  if (!cartId || (!isLoading && (!cart || cart.items.length === 0))) {
    return (
      <div className="container mx-auto px-4 py-24 text-center">
        <div className="max-w-md mx-auto">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-muted mb-6">
            <ShoppingBag className="h-7 w-7 text-muted-foreground" />
          </div>
          <h1 className="font-serif text-4xl mb-3">Your cart is empty</h1>
          <p className="text-muted-foreground mb-8">
            Start adding pieces you'd want to live with for years.
          </p>
          <Button asChild size="lg" className="rounded-none">
            <Link href="/shop">
              Browse the shop <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </div>
      </div>
    );
  }

  if (!cart) return null;

  return (
    <div className="container mx-auto px-4 py-12 md:py-16">
      <h1 className="font-serif text-4xl md:text-5xl mb-2">Your cart</h1>
      <p className="text-muted-foreground mb-10">
        {cart.itemCount} {cart.itemCount === 1 ? "item" : "items"}
      </p>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr,400px] gap-12">
        <div className="space-y-6">
          {cart.items.map((item) => (
            <div
              key={item.id}
              className="grid grid-cols-[100px,1fr] sm:grid-cols-[140px,1fr] gap-6 pb-6 border-b border-border"
            >
              <Link
                href={`/product/${item.product.slug}`}
                className="block bg-muted overflow-hidden"
              >
                <AspectRatio ratio={4 / 5}>
                  <img
                    src={item.product.images[0]}
                    alt={item.product.name}
                    className="object-cover w-full h-full"
                  />
                </AspectRatio>
              </Link>

              <div className="flex flex-col justify-between">
                <div className="flex justify-between gap-4">
                  <div>
                    <Link
                      href={`/product/${item.product.slug}`}
                      className="font-serif text-xl hover:text-primary transition-colors"
                    >
                      {item.product.name}
                    </Link>
                    {item.product.category && (
                      <p className="text-sm text-muted-foreground mt-1">
                        {item.product.category.name}
                      </p>
                    )}
                    <p className="text-sm mt-2">
                      {formatPrice(item.product.price, cart.currency)} each
                    </p>
                  </div>
                  <div className="text-right font-medium">
                    {formatPrice(item.lineTotal, cart.currency)}
                  </div>
                </div>

                <div className="flex items-center justify-between mt-4">
                  <div className="flex items-center border border-border">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="rounded-none h-9 w-9"
                      disabled={updateItem.isPending}
                      onClick={() =>
                        updateItem.mutate({
                          itemId: item.id,
                          data: { cartId: cart.id, quantity: item.quantity - 1 },
                        })
                      }
                    >
                      <Minus className="h-3 w-3" />
                    </Button>
                    <span className="w-10 text-center text-sm">
                      {item.quantity}
                    </span>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="rounded-none h-9 w-9"
                      disabled={updateItem.isPending}
                      onClick={() =>
                        updateItem.mutate({
                          itemId: item.id,
                          data: { cartId: cart.id, quantity: item.quantity + 1 },
                        })
                      }
                    >
                      <Plus className="h-3 w-3" />
                    </Button>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-muted-foreground hover:text-destructive"
                    onClick={() => removeItem.mutate({ itemId: item.id })}
                    disabled={removeItem.isPending}
                  >
                    <Trash2 className="h-4 w-4 mr-2" /> Remove
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="bg-secondary/40 p-8 space-y-4">
            <h2 className="font-serif text-2xl">Order summary</h2>
            <Separator />
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Subtotal</span>
              <span>{formatPrice(cart.subtotal, cart.currency)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Shipping</span>
              <span>
                {cart.shipping === 0
                  ? "Free"
                  : formatPrice(cart.shipping, cart.currency)}
              </span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Tax (estimated)</span>
              <span>{formatPrice(cart.tax, cart.currency)}</span>
            </div>
            <Separator />
            <div className="flex justify-between text-lg font-medium">
              <span>Total</span>
              <span>{formatPrice(cart.total, cart.currency)}</span>
            </div>
            <Button asChild size="lg" className="w-full rounded-none mt-2">
              <Link href="/checkout">
                Continue to checkout <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
            <Button asChild variant="ghost" className="w-full rounded-none">
              <Link href="/shop">Continue shopping</Link>
            </Button>
            <p className="text-xs text-muted-foreground text-center pt-2">
              Free shipping on orders over $150. Easy returns within 30 days.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
