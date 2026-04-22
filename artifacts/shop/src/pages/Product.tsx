import { useState } from "react";
import { Link, useRoute } from "wouter";
import {
  useGetProduct,
  useGetRelatedProducts,
  useAddToCart,
  getGetCartQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useCartId } from "@/hooks/use-cart-id";
import { formatPrice } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { AspectRatio } from "@/components/ui/aspect-ratio";
import { ProductGrid } from "@/components/product/ProductGrid";
import { Star, Plus, Minus, Truck, Package, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { motion } from "framer-motion";
import { Skeleton } from "@/components/ui/skeleton";

export default function Product() {
  const [, params] = useRoute<{ slug: string }>("/product/:slug");
  const slug = params?.slug ?? "";
  const { data: product, isLoading } = useGetProduct(slug);
  const { data: related } = useGetRelatedProducts(slug);
  const { cartId, setCartId } = useCartId();
  const queryClient = useQueryClient();
  const [quantity, setQuantity] = useState(1);
  const [activeImage, setActiveImage] = useState(0);

  const addToCart = useAddToCart({
    mutation: {
      onSuccess: (cart) => {
        setCartId(cart.id);
        queryClient.invalidateQueries({
          queryKey: getGetCartQueryKey({ cartId: cart.id }),
        });
        toast.success("Added to cart", {
          description: `${quantity} × ${product?.name}`,
        });
      },
      onError: () => {
        toast.error("Could not add to cart");
      },
    },
  });

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-12 grid grid-cols-1 lg:grid-cols-2 gap-12">
        <Skeleton className="aspect-[4/5] rounded-none" />
        <div className="space-y-4">
          <Skeleton className="h-10 w-3/4" />
          <Skeleton className="h-6 w-32" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-full" />
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="container mx-auto px-4 py-24 text-center">
        <h1 className="font-serif text-4xl mb-4">Product not found</h1>
        <Button asChild variant="outline" className="rounded-none">
          <Link href="/shop">Back to shop</Link>
        </Button>
      </div>
    );
  }

  const onSale =
    product.compareAtPrice != null && product.compareAtPrice > product.price;

  return (
    <div>
      <div className="container mx-auto px-4 py-8 md:py-12">
        <nav className="text-xs uppercase tracking-[0.2em] text-muted-foreground mb-8">
          <Link href="/" className="hover:text-foreground transition-colors">
            Home
          </Link>{" "}
          <span className="mx-1">/</span>{" "}
          <Link href="/shop" className="hover:text-foreground transition-colors">
            Shop
          </Link>
          {product.category && (
            <>
              {" "}
              <span className="mx-1">/</span>{" "}
              <Link
                href={`/shop/category/${product.category.slug}`}
                className="hover:text-foreground transition-colors"
              >
                {product.category.name}
              </Link>
            </>
          )}{" "}
          <span className="mx-1">/</span>{" "}
          <span className="text-foreground">{product.name}</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16">
          {/* Gallery */}
          <div className="space-y-4">
            <motion.div
              key={activeImage}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.4 }}
            >
              <AspectRatio ratio={4 / 5} className="bg-muted overflow-hidden">
                <img
                  src={product.images[activeImage] ?? product.images[0]}
                  alt={product.name}
                  className="object-cover w-full h-full"
                />
              </AspectRatio>
            </motion.div>
            {product.images.length > 1 && (
              <div className="grid grid-cols-4 gap-3">
                {product.images.map((img, i) => (
                  <button
                    key={i}
                    onClick={() => setActiveImage(i)}
                    className={`block overflow-hidden border-2 transition-colors ${
                      activeImage === i ? "border-primary" : "border-transparent"
                    }`}
                  >
                    <AspectRatio ratio={1} className="bg-muted">
                      <img src={img} alt="" className="object-cover w-full h-full" />
                    </AspectRatio>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Detail */}
          <div className="lg:sticky lg:top-24 lg:self-start space-y-6">
            <div>
              {product.category && (
                <span className="text-xs uppercase tracking-[0.25em] text-muted-foreground">
                  {product.category.name}
                </span>
              )}
              <h1 className="font-serif text-4xl md:text-5xl mt-2 leading-tight">
                {product.name}
              </h1>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((n) => (
                  <Star
                    key={n}
                    className={`h-4 w-4 ${
                      n <= Math.round(product.rating)
                        ? "fill-primary text-primary"
                        : "text-muted-foreground/40"
                    }`}
                  />
                ))}
              </div>
              <span className="text-sm text-muted-foreground">
                {product.rating.toFixed(1)} · {product.reviewCount} reviews
              </span>
            </div>

            <div className="flex items-baseline gap-3">
              <span className="text-3xl font-medium">
                {formatPrice(product.price, product.currency)}
              </span>
              {onSale && (
                <span className="text-lg text-muted-foreground line-through">
                  {formatPrice(product.compareAtPrice!, product.currency)}
                </span>
              )}
              {onSale && <Badge className="rounded-none">Sale</Badge>}
            </div>

            <p className="text-base text-foreground/80 leading-relaxed">
              {product.description}
            </p>

            <Separator />

            <div className="space-y-4">
              <div>
                <p className="text-sm font-medium mb-2">
                  {product.inStock ? (
                    <span className="text-foreground">
                      In stock — {product.stockCount} available
                    </span>
                  ) : (
                    <span className="text-destructive">Out of stock</span>
                  )}
                </p>
              </div>

              <div className="flex items-center gap-4">
                <div className="flex items-center border border-border">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="rounded-none h-12 w-12"
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  >
                    <Minus className="h-4 w-4" />
                  </Button>
                  <span className="w-12 text-center font-medium">{quantity}</span>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="rounded-none h-12 w-12"
                    onClick={() =>
                      setQuantity(Math.min(product.stockCount, quantity + 1))
                    }
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
                <Button
                  size="lg"
                  className="rounded-none flex-1 h-12"
                  disabled={!product.inStock || addToCart.isPending}
                  onClick={() =>
                    addToCart.mutate({
                      data: {
                        cartId: cartId ?? undefined,
                        productId: product.id,
                        quantity,
                      },
                    })
                  }
                >
                  {addToCart.isPending ? "Adding..." : "Add to cart"}
                </Button>
              </div>
            </div>

            <Separator />

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
              <div className="flex items-start gap-2">
                <Truck className="h-4 w-4 mt-0.5 text-primary shrink-0" />
                <div>
                  <p className="font-medium">Free shipping</p>
                  <p className="text-muted-foreground">On orders over $150</p>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <Package className="h-4 w-4 mt-0.5 text-primary shrink-0" />
                <div>
                  <p className="font-medium">Carefully packed</p>
                  <p className="text-muted-foreground">In recycled materials</p>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <RefreshCw className="h-4 w-4 mt-0.5 text-primary shrink-0" />
                <div>
                  <p className="font-medium">30-day returns</p>
                  <p className="text-muted-foreground">No questions asked</p>
                </div>
              </div>
            </div>

            {product.tags.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-2">
                {product.tags.map((t) => (
                  <Badge key={t} variant="secondary" className="rounded-none">
                    {t}
                  </Badge>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Related */}
      {related && related.length > 0 && (
        <section className="border-t border-border bg-secondary/30 py-20">
          <div className="container mx-auto px-4">
            <h2 className="font-serif text-3xl md:text-4xl mb-10">You may also like</h2>
            <ProductGrid products={related} columns={4} />
          </div>
        </section>
      )}
    </div>
  );
}
