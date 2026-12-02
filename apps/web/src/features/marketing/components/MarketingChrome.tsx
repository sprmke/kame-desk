import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ProductMark } from "@/components/brand/ProductMark";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/** Mark + wordmark. `onBrand` for the blue auth panel. */
export function BrandWordmark({
  onBrand = false,
  className,
}: {
  onBrand?: boolean;
  className?: string;
}) {
  return (
    <span className={cn("flex items-center gap-2.5", className)}>
      <span
        className={cn(
          "flex size-9 items-center justify-center",
          onBrand
            ? "rounded-[28%] bg-white/15 text-white ring-1 ring-white/25"
            : "rounded-[32%] shadow-primary-sm",
        )}
      >
        <ProductMark
          className="size-full"
          title=""
          variant={onBrand ? "mark" : "tile"}
        />
      </span>
      <span
        className={cn(
          "text-[20px] font-semibold tracking-[-0.02em]",
          onBrand ? "text-white" : "text-heading",
        )}
      >
        KameDesk
      </span>
    </span>
  );
}

const NAV = [
  { label: "How it works", href: "/#how" },
  { label: "Assistant", href: "/#assistant" },
  { label: "FAQ", href: "/#faq" },
] as const;

/** Public header: transparent over the hero, solid once the page scrolls. */
export function MarketingHeader() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const sync = () => setScrolled(window.scrollY > 8);
    sync();
    window.addEventListener("scroll", sync, { passive: true });
    return () => window.removeEventListener("scroll", sync);
  }, []);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-[1050] border-b transition-[background-color,border-color,backdrop-filter] duration-200 ease-theme",
        scrolled
          ? "border-border bg-background/85 backdrop-blur-md"
          : "border-transparent bg-transparent",
      )}
    >
      <div className="mx-auto flex h-16 max-w-[1200px] items-center gap-3 px-4 sm:px-6">
        <Link
          to="/"
          aria-label="KameDesk home"
          className="rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
        >
          <BrandWordmark />
        </Link>
        <nav
          aria-label="Main"
          className="ms-8 hidden items-center gap-1 md:flex"
        >
          {NAV.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="rounded-sm px-3 py-2 text-[15px] text-muted-foreground transition-colors duration-150 hover:text-heading"
            >
              {item.label}
            </a>
          ))}
          <Link
            to="/pricing"
            className="rounded-sm px-3 py-2 text-[15px] text-muted-foreground transition-colors duration-150 hover:text-heading"
            activeProps={{ className: "text-heading" }}
          >
            Pricing
          </Link>
        </nav>
        <div className="ms-auto flex items-center gap-2">
          <ThemeToggle className="hidden sm:inline-flex" />
          <Button variant="text" size="sm" asChild className="h-9 min-h-9">
            <Link to="/login">Sign in</Link>
          </Button>
          <Button size="sm" asChild className="h-9 min-h-9">
            <Link to="/register">
              <span className="sm:hidden">Start trial</span>
              <span className="hidden sm:inline">Start free trial</span>
            </Link>
          </Button>
        </div>
      </div>
    </header>
  );
}

export function MarketingFooter() {
  const year = new Date().getFullYear();
  return (
    <footer className="border-t border-border">
      <div className="mx-auto grid max-w-[1200px] gap-10 px-4 py-14 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <BrandWordmark />
          <p className="mt-4 max-w-xs text-pretty text-body-1 text-muted-foreground">
            Clinic desk software for a doctor and a secretary.
          </p>
        </div>
        <div>
          <p className="text-overline text-muted-foreground">Product</p>
          <ul className="mt-4 space-y-3 text-body-1">
            <li>
              <a
                href="/#how"
                className="text-muted-foreground hover:text-heading"
              >
                How it works
              </a>
            </li>
            <li>
              <a
                href="/#assistant"
                className="text-muted-foreground hover:text-heading"
              >
                Assistant
              </a>
            </li>
            <li>
              <Link
                to="/pricing"
                className="text-muted-foreground hover:text-heading"
              >
                Pricing
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <p className="text-overline text-muted-foreground">Account</p>
          <ul className="mt-4 space-y-3 text-body-1">
            <li>
              <Link
                to="/login"
                className="text-muted-foreground hover:text-heading"
              >
                Sign in
              </Link>
            </li>
            <li>
              <Link
                to="/register"
                className="text-muted-foreground hover:text-heading"
              >
                Create a clinic
              </Link>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-border">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-3 px-4 py-6 text-body-2 text-muted-foreground sm:px-6">
          <span>© {year} KameDesk</span>
          <span>Made for clinics in the Philippines</span>
        </div>
      </div>
    </footer>
  );
}
