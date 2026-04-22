import { useMemo, useState, useEffect } from "react";
import { useRoute, useSearch, Link, useLocation } from "wouter";
import {
  useListProducts,
  useListCategories,
  type ListProductsParams,
} from "@workspace/api-client-react";
import { ProductGrid } from "@/components/product/ProductGrid";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";

export default function Shop() {
  const [, params] = useRoute<{ slug?: string }>("/shop/category/:slug");
  const [isSearch] = useRoute("/search");
  const search = useSearch();
  const [, setLocation] = useLocation();

  const queryParams = useMemo(() => new URLSearchParams(search), [search]);
  const initialQ = queryParams.get("q") ?? "";
  const initialSort = queryParams.get("sort") ?? "featured";
  const initialMin = Number(queryParams.get("minPrice") ?? "0");
  const initialMax = Number(queryParams.get("maxPrice") ?? "1500");

  const categorySlug = params?.slug;

  const { data: categories } = useListCategories();
  const [selectedCategory, setSelectedCategory] = useState<string | undefined>(
    categorySlug,
  );
  const [priceRange, setPriceRange] = useState<[number, number]>([
    initialMin,
    initialMax,
  ]);
  const [sort, setSort] = useState(initialSort);

  useEffect(() => {
    setSelectedCategory(categorySlug);
  }, [categorySlug]);

  const productParams: ListProductsParams = {
    q: initialQ || undefined,
    category: selectedCategory,
    sort: sort as ListProductsParams["sort"],
    minPrice: priceRange[0] > 0 ? priceRange[0] : undefined,
    maxPrice: priceRange[1] < 1500 ? priceRange[1] : undefined,
    limit: 48,
    offset: 0,
  };

  const { data, isLoading } = useListProducts(productParams);

  const heading = isSearch
    ? `Search results for "${initialQ}"`
    : categorySlug
      ? categories?.find((c) => c.slug === categorySlug)?.name ?? "Shop"
      : "All products";

  return (
    <div className="container mx-auto px-4 py-12 md:py-16">
      <div className="mb-10">
        <nav className="text-xs uppercase tracking-[0.2em] text-muted-foreground mb-3">
          <Link href="/" className="hover:text-foreground transition-colors">
            Home
          </Link>{" "}
          <span className="mx-1">/</span>{" "}
          <Link href="/shop" className="hover:text-foreground transition-colors">
            Shop
          </Link>
          {categorySlug && (
            <>
              {" "}
              <span className="mx-1">/</span>{" "}
              <span className="text-foreground">{heading}</span>
            </>
          )}
        </nav>
        <h1 className="font-serif text-4xl md:text-5xl">{heading}</h1>
        <p className="text-muted-foreground mt-2">
          {data ? `${data.total} products` : "Loading..."}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[260px,1fr] gap-12">
        <aside className="space-y-8">
          <div>
            <h3 className="font-medium uppercase text-xs tracking-[0.2em] mb-4">
              Categories
            </h3>
            <div className="space-y-3">
              <button
                onClick={() => {
                  setSelectedCategory(undefined);
                  setLocation("/shop");
                }}
                className={`block text-sm hover:text-primary transition-colors ${
                  !selectedCategory ? "text-foreground font-medium" : "text-muted-foreground"
                }`}
              >
                All products
              </button>
              {categories?.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => {
                    setSelectedCategory(cat.slug);
                    setLocation(`/shop/category/${cat.slug}`);
                  }}
                  className={`block text-sm hover:text-primary transition-colors ${
                    selectedCategory === cat.slug
                      ? "text-foreground font-medium"
                      : "text-muted-foreground"
                  }`}
                >
                  {cat.name}{" "}
                  <span className="text-muted-foreground/60 ml-1">
                    ({cat.productCount})
                  </span>
                </button>
              ))}
            </div>
          </div>

          <Separator />

          <div>
            <h3 className="font-medium uppercase text-xs tracking-[0.2em] mb-4">
              Price
            </h3>
            <Slider
              min={0}
              max={1500}
              step={10}
              value={priceRange}
              onValueChange={(v) => setPriceRange([v[0], v[1]] as [number, number])}
              className="mt-6"
            />
            <div className="flex justify-between text-sm text-muted-foreground mt-3">
              <span>${priceRange[0]}</span>
              <span>${priceRange[1]}{priceRange[1] === 1500 ? "+" : ""}</span>
            </div>
          </div>

          <Separator />

          <div>
            <h3 className="font-medium uppercase text-xs tracking-[0.2em] mb-4">
              Highlights
            </h3>
            <div className="space-y-2 text-sm">
              {(data?.items ?? []).slice(0, 0).map(() => null)}
              <Label className="flex items-center gap-2 cursor-pointer text-muted-foreground hover:text-foreground">
                <Checkbox /> In stock only
              </Label>
              <Label className="flex items-center gap-2 cursor-pointer text-muted-foreground hover:text-foreground">
                <Checkbox /> On sale
              </Label>
            </div>
          </div>
        </aside>

        <div>
          <div className="flex items-center justify-between mb-8">
            <p className="text-sm text-muted-foreground">
              Showing {data?.items.length ?? 0} of {data?.total ?? 0}
            </p>
            <div className="flex items-center gap-3">
              <span className="text-sm text-muted-foreground">Sort by</span>
              <Select value={sort} onValueChange={setSort}>
                <SelectTrigger className="w-[180px] rounded-none">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="featured">Featured</SelectItem>
                  <SelectItem value="newest">Newest</SelectItem>
                  <SelectItem value="price_asc">Price: Low to High</SelectItem>
                  <SelectItem value="price_desc">Price: High to Low</SelectItem>
                  <SelectItem value="rating">Highest Rated</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <ProductGrid
            products={data?.items}
            isLoading={isLoading}
            columns={3}
            emptyMessage="No products match these filters."
          />

          {data && data.items.length === 0 && (
            <div className="text-center mt-8">
              <Button
                variant="outline"
                className="rounded-none"
                onClick={() => {
                  setPriceRange([0, 1500]);
                  setSort("featured");
                  setSelectedCategory(undefined);
                  setLocation("/shop");
                }}
              >
                Clear filters
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
