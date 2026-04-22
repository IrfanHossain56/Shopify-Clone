import { Link, useLocation } from "wouter";
import { useState } from "react";
import { useListCategories, useGetCart, getGetCartQueryKey } from "@workspace/api-client-react";
import { useCartId } from "@/hooks/use-cart-id";
import { Search, ShoppingBag, Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { MiniCart } from "./MiniCart";
import { Badge } from "@/components/ui/badge";

export function Header() {
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [, setLocation] = useLocation();
  const { data: categories } = useListCategories();
  const { cartId } = useCartId();
  const { data: cart } = useGetCart(
    { cartId: cartId ?? "" },
    { query: { enabled: !!cartId, queryKey: getGetCartQueryKey({ cartId: cartId ?? "" }) } }
  );

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setLocation(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
      setIsSearchOpen(false);
      setSearchQuery("");
    }
  };

  const itemCount = cart?.itemCount || 0;

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <div className="flex items-center md:hidden">
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="-ml-2">
                <Menu className="h-5 w-5" />
                <span className="sr-only">Toggle menu</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-[300px] sm:w-[400px]">
              <nav className="flex flex-col gap-4 mt-8">
                <Link href="/shop" className="text-lg font-medium">Shop All</Link>
                {categories?.map((cat) => (
                  <Link key={cat.id} href={`/shop/category/${cat.slug}`} className="text-lg text-muted-foreground hover:text-foreground">
                    {cat.name}
                  </Link>
                ))}
              </nav>
            </SheetContent>
          </Sheet>
        </div>

        <Link href="/" className="text-2xl font-serif font-bold tracking-tight absolute left-1/2 -translate-x-1/2 md:static md:translate-x-0">
          Lumen & Loom
        </Link>

        <nav className="hidden md:flex items-center space-x-6 text-sm font-medium flex-1 justify-center px-6">
          <Link href="/shop" className="transition-colors hover:text-foreground/80">Shop</Link>
          {categories?.slice(0, 5).map((cat) => (
            <Link key={cat.id} href={`/shop/category/${cat.slug}`} className="transition-colors hover:text-foreground/80 text-muted-foreground">
              {cat.name}
            </Link>
          ))}
        </nav>

        <div className="flex items-center space-x-2">
          {isSearchOpen ? (
            <form onSubmit={handleSearch} className="flex items-center animate-in fade-in slide-in-from-right-4 duration-300">
              <Input
                type="search"
                placeholder="Search..."
                className="w-40 md:w-60 h-9 rounded-none bg-transparent border-t-0 border-x-0 border-b-primary focus-visible:ring-0 px-0"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                autoFocus
              />
              <Button type="button" variant="ghost" size="icon" onClick={() => setIsSearchOpen(false)}>
                <X className="h-4 w-4" />
              </Button>
            </form>
          ) : (
            <Button variant="ghost" size="icon" onClick={() => setIsSearchOpen(true)}>
              <Search className="h-5 w-5" />
              <span className="sr-only">Search</span>
            </Button>
          )}

          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="relative">
                <ShoppingBag className="h-5 w-5" />
                {itemCount > 0 && (
                  <Badge variant="default" className="absolute -top-1 -right-1 h-5 w-5 p-0 flex items-center justify-center rounded-full text-[10px]">
                    {itemCount}
                  </Badge>
                )}
                <span className="sr-only">Cart</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-full sm:w-[400px] p-0">
              <MiniCart />
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
