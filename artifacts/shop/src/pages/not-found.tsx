import { Link } from "wouter";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center text-center px-4">
      <span className="text-xs uppercase tracking-[0.25em] text-muted-foreground mb-4">
        404
      </span>
      <h1 className="font-serif text-5xl md:text-6xl mb-4">Lost in the studio.</h1>
      <p className="text-muted-foreground max-w-md mb-8">
        We couldn't find the page you were looking for. It may have been moved, or
        perhaps it never existed.
      </p>
      <div className="flex gap-3">
        <Button asChild className="rounded-none">
          <Link href="/">Back home</Link>
        </Button>
        <Button asChild variant="outline" className="rounded-none">
          <Link href="/shop">Browse shop</Link>
        </Button>
      </div>
    </div>
  );
}
