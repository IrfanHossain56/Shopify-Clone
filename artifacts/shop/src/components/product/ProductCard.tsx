import { Link } from "wouter";
import { type Product } from "@workspace/api-client-react";
import { formatPrice } from "@/lib/format";
import { AspectRatio } from "@/components/ui/aspect-ratio";
import { Badge } from "@/components/ui/badge";
import { motion } from "framer-motion";

interface ProductCardProps {
  product: Product;
  priority?: boolean;
}

export function ProductCard({ product, priority = false }: ProductCardProps) {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.5 }}
      className="group flex flex-col gap-4"
    >
      <Link href={`/product/${product.slug}`} className="relative block overflow-hidden bg-muted">
        <AspectRatio ratio={4/5}>
          <img
            src={product.images[0]}
            alt={product.name}
            className="object-cover w-full h-full transition-transform duration-700 group-hover:scale-105"
            loading={priority ? "eager" : "lazy"}
          />
          {product.images[1] && (
            <img
              src={product.images[1]}
              alt={`${product.name} alternate view`}
              className="object-cover w-full h-full absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
              loading="lazy"
            />
          )}
        </AspectRatio>
        
        <div className="absolute top-2 right-2 flex flex-col gap-2 items-end">
          {product.isNew && (
            <Badge variant="secondary" className="bg-background/80 backdrop-blur-sm rounded-none font-medium">
              New
            </Badge>
          )}
          {product.compareAtPrice && product.compareAtPrice > product.price && (
            <Badge variant="destructive" className="rounded-none font-medium">
              Sale
            </Badge>
          )}
        </div>
      </Link>

      <div className="flex flex-col gap-1">
        <h3 className="font-medium text-foreground group-hover:text-primary transition-colors">
          <Link href={`/product/${product.slug}`}>{product.name}</Link>
        </h3>
        <div className="flex items-center gap-2 text-sm">
          <span className="font-semibold">{formatPrice(product.price, product.currency)}</span>
          {product.compareAtPrice && product.compareAtPrice > product.price && (
            <span className="text-muted-foreground line-through">
              {formatPrice(product.compareAtPrice, product.currency)}
            </span>
          )}
        </div>
      </div>
    </motion.div>
  );
}
