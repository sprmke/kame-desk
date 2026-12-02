import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

/** Count / notification badge (pill). Status labels use `Chip`. */
const badgeVariants = cva(
  "inline-flex h-5 w-fit min-w-5 items-center justify-center gap-1 whitespace-nowrap rounded-full border-0 px-2 text-[11px] font-medium leading-none transition-colors duration-150 ease-theme [&_svg]:size-3",
  {
    variants: {
      variant: {
        default: "bg-secondary text-secondary-foreground",
        secondary: "bg-secondary text-secondary-foreground",
        brand: "bg-tonal-primary",
        success: "bg-tonal-success",
        warning: "bg-tonal-warning",
        error: "bg-tonal-error",
        destructive: "bg-[var(--color-error-600)] text-white",
        info: "bg-tonal-info",
        outline: "border border-border bg-transparent text-foreground",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

function Badge({
  className,
  variant,
  asChild = false,
  dot = false,
  children,
  ...props
}: React.ComponentProps<"span"> &
  VariantProps<typeof badgeVariants> & { asChild?: boolean; dot?: boolean }) {
  const Comp = asChild ? Slot : "span";
  return (
    <Comp
      data-slot="badge"
      className={cn(badgeVariants({ variant }), className)}
      {...props}
    >
      {asChild ? (
        children
      ) : (
        <>
          {dot ? (
            <span className="size-1.5 shrink-0 rounded-full bg-current opacity-80" />
          ) : null}
          {children}
        </>
      )}
    </Comp>
  );
}

export { Badge, badgeVariants };
