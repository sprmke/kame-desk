import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { IconLoader2 } from "@tabler/icons-react";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex box-border cursor-pointer touch-manipulation items-center justify-center gap-2 whitespace-nowrap rounded-sm py-0 text-[15px] font-medium leading-none tracking-[0.43px] transition-[color,background-color,border-color,box-shadow] duration-150 ease-theme disabled:cursor-not-allowed disabled:pointer-events-none outline-none focus-visible:ring-2 focus-visible:ring-ring/30 [&_svg]:pointer-events-none [&_svg]:block [&_svg]:shrink-0 [&_svg]:self-center",
  {
    variants: {
      variant: {
        default:
          "border border-transparent bg-[var(--primary-strong)] text-primary-foreground shadow-primary hover:bg-brand-700 hover:shadow-primary-sm disabled:bg-[color-mix(in_srgb,var(--primary-strong)_40%,transparent)] disabled:text-primary-foreground/80 disabled:shadow-none",
        solid:
          "border border-transparent bg-[var(--primary-strong)] text-primary-foreground shadow-primary hover:bg-brand-700 hover:shadow-primary-sm disabled:bg-[color-mix(in_srgb,var(--primary-strong)_40%,transparent)] disabled:text-primary-foreground/80 disabled:shadow-none",
        tonal:
          "border border-transparent bg-tonal-primary text-[var(--primary-on-tonal)] hover:brightness-[0.97] disabled:opacity-50",
        outline:
          "border border-[var(--primary-strong)] bg-card text-[var(--primary-strong)] shadow-none hover:bg-tonal-primary disabled:border-border disabled:text-disabled-foreground",
        text: "border border-transparent bg-transparent text-[var(--primary-strong)] hover:bg-tonal-primary disabled:opacity-50",
        destructive:
          "border border-transparent bg-[var(--color-error-600)] text-destructive-foreground shadow-error hover:bg-error-700 disabled:opacity-50",
        secondary:
          "border border-transparent bg-secondary text-secondary-foreground hover:bg-[color-mix(in_srgb,var(--foreground)_6%,var(--secondary))] disabled:opacity-50",
        ghost:
          "border border-transparent hover:bg-secondary text-heading disabled:opacity-50",
        link: "border border-transparent text-[var(--primary-strong)] underline-offset-4 hover:underline tracking-normal disabled:opacity-50",
        soft: "border border-transparent bg-tonal-primary text-[var(--primary-on-tonal)] hover:brightness-[0.97] disabled:opacity-50",
        icon: "border border-transparent bg-transparent text-muted-foreground hover:bg-secondary hover:text-heading disabled:opacity-50",
      },
      color: {
        primary: "",
        secondary: "",
        success: "",
        info: "",
        warning: "",
        error: "",
      },
      size: {
        xs: "h-6 min-h-6 gap-1.5 px-2.5 text-[13px] tracking-normal [&_svg]:size-3.5",
        sm: "h-8 min-h-8 gap-1.5 px-3.5 text-[13px] tracking-[0.4px] [&_svg]:size-4 max-lg:h-11 max-lg:min-h-11 max-lg:text-[15px]",
        default:
          "h-[38px] min-h-[38px] px-5 [&_svg]:size-[1.125rem] max-lg:h-11 max-lg:min-h-11",
        md: "h-[38px] min-h-[38px] px-5 [&_svg]:size-[1.125rem] max-lg:h-11 max-lg:min-h-11",
        lg: "h-[46px] min-h-[46px] px-6 text-[17px] [&_svg]:size-5",
        xl: "h-[54px] min-h-[54px] px-7 text-[19px] [&_svg]:size-5",
        icon: "size-10 min-h-10 p-0 [&_svg]:size-5 max-lg:size-11 max-lg:min-h-11",
        "icon-sm":
          "size-8 min-h-8 p-0 [&_svg]:size-4 max-lg:size-11 max-lg:min-h-11",
      },
    },
    compoundVariants: [
      {
        variant: ["default", "solid"],
        color: "success",
        className:
          "bg-[var(--color-success-600)] shadow-success hover:bg-[var(--color-success-700)] text-white",
      },
      {
        variant: ["default", "solid"],
        color: "info",
        className:
          "bg-[var(--color-info-600)] shadow-info hover:bg-[var(--color-info-700)] text-white",
      },
      {
        variant: ["default", "solid"],
        color: "warning",
        className:
          "bg-[var(--color-warning-600)] shadow-warning hover:bg-[var(--color-warning-700)] text-white",
      },
      {
        variant: ["default", "solid"],
        color: "error",
        className:
          "bg-[var(--color-error-600)] shadow-error hover:bg-[var(--color-error-700)] text-white",
      },
      {
        variant: ["default", "solid"],
        color: "secondary",
        className:
          "bg-[var(--color-secondary-600)] shadow-secondary hover:opacity-90 text-white",
      },
      {
        variant: "tonal",
        color: "success",
        className: "bg-tonal-success",
      },
      {
        variant: "tonal",
        color: "warning",
        className: "bg-tonal-warning",
      },
      {
        variant: "tonal",
        color: "error",
        className: "bg-tonal-error",
      },
      {
        variant: "tonal",
        color: "info",
        className: "bg-tonal-info",
      },
      {
        variant: "tonal",
        color: "secondary",
        className: "bg-tonal-secondary",
      },
    ],
    defaultVariants: {
      variant: "default",
      color: "primary",
      size: "default",
    },
  },
);

function Button({
  className,
  variant,
  size,
  color,
  asChild = false,
  loading = false,
  children,
  disabled,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean;
    loading?: boolean;
  }) {
  const Comp = asChild ? Slot : "button";
  return (
    <Comp
      data-slot="button"
      className={cn(buttonVariants({ variant, size, color, className }))}
      disabled={disabled || loading}
      {...props}
    >
      {asChild ? (
        children
      ) : (
        <>
          {loading ? (
            <IconLoader2 className="size-4 animate-spin" aria-hidden />
          ) : null}
          {children}
        </>
      )}
    </Comp>
  );
}

export { Button, buttonVariants };
