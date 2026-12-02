import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const chipVariants = cva(
  "inline-flex w-fit items-center gap-1.5 whitespace-nowrap border-0 font-medium transition-colors duration-150 ease-theme [&_svg]:size-3.5",
  {
    variants: {
      tone: {
        primary: "bg-tonal-primary",
        secondary: "bg-tonal-secondary",
        success: "bg-tonal-success",
        warning: "bg-tonal-warning",
        error: "bg-tonal-error",
        info: "bg-tonal-info",
      },
      size: {
        sm: "h-7 rounded-xs px-2.5 text-[13px] leading-none",
        md: "h-8 rounded-sm px-3 text-[13px] leading-none",
      },
    },
    defaultVariants: {
      tone: "primary",
      size: "sm",
    },
  },
);

function Chip({
  className,
  tone,
  size,
  dot = false,
  icon,
  children,
  ...props
}: React.ComponentProps<"span"> &
  VariantProps<typeof chipVariants> & {
    dot?: boolean;
    icon?: React.ReactNode;
  }) {
  return (
    <span
      data-slot="chip"
      className={cn(chipVariants({ tone, size }), className)}
      {...props}
    >
      {dot ? (
        <span
          className="size-1.5 shrink-0 rounded-full bg-current"
          aria-hidden
        />
      ) : null}
      {icon}
      {children}
    </span>
  );
}

export { Chip, chipVariants };
