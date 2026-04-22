import { Link } from "wouter";
import { useCartId } from "@/hooks/use-cart-id";
import { useGetCart, useRemoveCartItem, getGetCartQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { formatPrice } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Trash2, ShoppingBag } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { AspectRatio } from "@/components/ui/aspect-ratio";
import { SheetClose } from "@/components/ui/sheet";

export function MiniCart() {
  const { cartId } = useCartId();
  const queryClient = useQueryClient();
  const { data: cart, isLoading } = useGetCart(
    { cartId: cartId ?? "" },
    { query: { enabled: !!cartId, queryKey: getGetCartQueryKey({ cartId: cartId ?? "" }) } }
  );

  const removeItem = useRemoveCartItem({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetCartQueryKey({ cartId: cartId ?? "" }) });
      }
    }
  });

  if (isLoading) {
    return <div className="flex h-full items-center justify-center p-6">Loading cart...</div>;
  }

  if (!cart || cart.items.length === 0) {
    return (
      <div className="flex h-full flex-col items-center justify-center p-6 text-center">
        <div className="rounded-full bg-muted p-4 mb-4">
          <ShoppingBag className="h-8 w-8 text-muted-foreground" />
        </div>
        <h3 className="font-serif text-xl mb-2">Your cart is empty</h3>
        <p className="text-muted-foreground mb-6">Looks like you haven't added any items yet.</p>
        <SheetClose asChild>
          <Button asChild className="w-full">
            <Link href="/shop">Start Shopping</Link>
          </Button>
        </SheetClose>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between px-6 py-4 border-b">
        <h2 className="font-serif text-lg font-semibold">Your Cart ({cart.itemCount})</h2>
      </div>
      
      <ScrollArea className="flex-1 p-6">
        <div className="space-y-6">
          {cart.items.map((item) => (
            <div key={item.id} className="flex gap-4">
              <div className="w-20 shrink-0">
                <AspectRatio ratio={1} className="bg-muted overflow-hidden">
                  <img
                    src={item.product.images[0]}
                    alt={item.product.name}
                    className="object-cover w-full h-full"
                  />
                </AspectRatio>
              </div>
              
              <div className="flex flex-1 flex-col justify-between">
                <div>
                  <div className="flex justify-between items-start mb-1">
                    <h4 className="font-medium text-sm line-clamp-2">{item.product.name}</h4>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-6 w-6 -mr-2 -mt-2 text-muted-foreground hover:text-destructive shrink-0"
                      onClick={() => removeItem.mutate({ itemId: item.id })}
                      disabled={removeItem.isPending}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                  <p className="text-xs text-muted-foreground">Qty: {item.quantity}</p>
                </div>
                <div className="font-medium text-sm">
                  {formatPrice(item.lineTotal, cart.currency)}
                </div>
              </div>
            </div>
          ))}
        </div>
      </ScrollArea>
      
      <div className="p-6 bg-muted/50 border-t">
        <div className="flex items-center justify-between mb-4">
          <span className="font-medium text-muted-foreground">Subtotal</span>
          <span className="font-semibold">{formatPrice(cart.subtotal, cart.currency)}</span>
        </div>
        <p className="text-xs text-muted-foreground mb-4">Shipping and taxes calculated at checkout.</p>
        
        <div className="grid grid-cols-2 gap-3">
          <SheetClose asChild>
            <Button variant="outline" asChild className="w-full">
              <Link href="/cart">View Cart</Link>
            </Button>
          </SheetClose>
          <SheetClose asChild>
            <Button asChild className="w-full">
              <Link href="/checkout">Checkout</Link>
            </Button>
          </SheetClose>
        </div>
      </div>
    </div>
  );
}
