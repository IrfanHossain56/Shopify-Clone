import { Link } from "wouter";
import { useGetStorefrontHome } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { ProductGrid } from "@/components/product/ProductGrid";
import { ArrowRight, Truck, ShieldCheck, Leaf } from "lucide-react";
import { motion } from "framer-motion";
import { AspectRatio } from "@/components/ui/aspect-ratio";

export default function Home() {
  const { data, isLoading } = useGetStorefrontHome();

  return (
    <div className="flex flex-col">
      {/* Hero */}
      <section className="relative bg-secondary">
        <div className="container mx-auto px-4 grid grid-cols-1 lg:grid-cols-2 gap-12 py-16 lg:py-28 items-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            className="space-y-6"
          >
            <span className="inline-block text-xs uppercase tracking-[0.25em] text-muted-foreground">
              Spring Collection
            </span>
            <h1 className="font-serif text-5xl md:text-6xl lg:text-7xl leading-[1.05] tracking-tight">
              {data?.hero.headline ?? "Objects worth keeping."}
            </h1>
            <p className="text-lg text-muted-foreground max-w-md leading-relaxed">
              {data?.hero.subhead ??
                "Lighting, textiles, and ceramics from independent makers — designed slowly, built to last."}
            </p>
            <div className="flex items-center gap-4 pt-2">
              <Button asChild size="lg" className="rounded-none">
                <Link href={data?.hero.ctaHref ?? "/shop"}>
                  {data?.hero.ctaLabel ?? "Shop the collection"}
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button asChild variant="ghost" size="lg" className="rounded-none">
                <Link href="/shop/category/lighting">Lighting</Link>
              </Button>
            </div>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.9, delay: 0.1 }}
            className="relative"
          >
            <AspectRatio ratio={4 / 5} className="bg-muted overflow-hidden">
              <img
                src={
                  data?.hero.imageUrl ??
                  "https://images.unsplash.com/photo-1556228453-efd6c1ff04f6?auto=format&fit=crop&w=1800&q=80"
                }
                alt="Editorial hero"
                className="object-cover w-full h-full"
              />
            </AspectRatio>
          </motion.div>
        </div>
      </section>

      {/* Featured */}
      <section className="container mx-auto px-4 py-20 lg:py-28">
        <div className="flex items-end justify-between mb-12">
          <div>
            <span className="text-xs uppercase tracking-[0.25em] text-muted-foreground">
              Curated
            </span>
            <h2 className="font-serif text-4xl md:text-5xl mt-2">Featured pieces</h2>
          </div>
          <Link
            href="/shop"
            className="hidden md:inline-flex items-center text-sm font-medium hover:text-primary transition-colors"
          >
            View all <ArrowRight className="ml-1 h-4 w-4" />
          </Link>
        </div>
        <ProductGrid products={data?.featured} isLoading={isLoading} columns={4} />
      </section>

      {/* Collections */}
      <section className="bg-muted/40 py-20 lg:py-28">
        <div className="container mx-auto px-4">
          <div className="text-center mb-14">
            <span className="text-xs uppercase tracking-[0.25em] text-muted-foreground">
              Collections
            </span>
            <h2 className="font-serif text-4xl md:text-5xl mt-2">Shop by category</h2>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 md:gap-6">
            {(data?.collections ?? []).map((cat, i) => (
              <motion.div
                key={cat.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.06 }}
              >
                <Link
                  href={`/shop/category/${cat.slug}`}
                  className="group block relative overflow-hidden bg-background"
                >
                  <AspectRatio ratio={3 / 4} className="bg-muted">
                    <img
                      src={cat.imageUrl}
                      alt={cat.name}
                      className="object-cover w-full h-full transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />
                    <div className="absolute bottom-0 left-0 right-0 p-5 text-white">
                      <h3 className="font-serif text-xl md:text-2xl">{cat.name}</h3>
                      <p className="text-xs uppercase tracking-wider opacity-80 mt-1">
                        {cat.productCount} pieces
                      </p>
                    </div>
                  </AspectRatio>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* New arrivals */}
      <section className="container mx-auto px-4 py-20 lg:py-28">
        <div className="flex items-end justify-between mb-12">
          <div>
            <span className="text-xs uppercase tracking-[0.25em] text-muted-foreground">
              Just landed
            </span>
            <h2 className="font-serif text-4xl md:text-5xl mt-2">New arrivals</h2>
          </div>
        </div>
        <ProductGrid products={data?.newArrivals} isLoading={isLoading} columns={4} />
      </section>

      {/* Best sellers */}
      <section className="bg-secondary/40 py-20 lg:py-28">
        <div className="container mx-auto px-4">
          <div className="flex items-end justify-between mb-12">
            <div>
              <span className="text-xs uppercase tracking-[0.25em] text-muted-foreground">
                Reader favorites
              </span>
              <h2 className="font-serif text-4xl md:text-5xl mt-2">Best sellers</h2>
            </div>
          </div>
          <ProductGrid products={data?.bestSellers} isLoading={isLoading} columns={4} />
        </div>
      </section>

      {/* Promise strip */}
      <section className="border-y border-border py-12">
        <div className="container mx-auto px-4 grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
          <div className="flex flex-col items-center gap-2">
            <Truck className="h-6 w-6 text-primary" />
            <h3 className="font-medium">Free shipping over $150</h3>
            <p className="text-sm text-muted-foreground">Carefully packed, arrives within a week.</p>
          </div>
          <div className="flex flex-col items-center gap-2">
            <ShieldCheck className="h-6 w-6 text-primary" />
            <h3 className="font-medium">Lifetime craftsmanship</h3>
            <p className="text-sm text-muted-foreground">Made to last decades, not seasons.</p>
          </div>
          <div className="flex flex-col items-center gap-2">
            <Leaf className="h-6 w-6 text-primary" />
            <h3 className="font-medium">From small studios</h3>
            <p className="text-sm text-muted-foreground">Independent makers, fair partnerships.</p>
          </div>
        </div>
      </section>
    </div>
  );
}
