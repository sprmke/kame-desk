import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const alertVariants = cva(
  "relative flex w-full gap-3 rounded-sm p-4 text-body-1",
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
    },
    defaultVariants: {
      tone: "primary",
    },
  },
);

const iconBoxTone: Record<
  NonNullable<VariantProps<typeof alertVariants>["tone"]>,
  string
> = {
  primary: "bg-[var(--primary-strong)] text-white",
  secondary: "bg-[var(--color-secondary-600)] text-white",
  success: "bg-[var(--color-success-600)] text-white",
  warning: "bg-[var(--color-warning-600)] text-white",
  error: "bg-[var(--color-error-600)] text-white",
  info: "bg-[var(--color-info-600)] text-white",
};

function Alert({
  className,
  tone,
  icon,
  title,
  children,
  ...props
}: React.ComponentProps<"div"> &
  VariantProps<typeof alertVariants> & {
    icon?: React.ReactNode;
    title?: string;
  }) {
  return (
    <div
      role="alert"
      data-slot="alert"
      className={cn(alertVariants({ tone }), className)}
      {...props}
    >
      {icon ? (
        <span
          className={cn(
            "flex size-[30px] shrink-0 items-center justify-center rounded-sm shadow-theme-xs [&_svg]:size-4",
            iconBoxTone[tone ?? "primary"],
          )}
        >
          {icon}
        </span>
      ) : null}
      <div className="min-w-0 flex-1">
        {title ? <p className="text-h5">{title}</p> : null}
        <div className={cn(title && "mt-1", "text-body-1")}>{children}</div>
      </div>
    </div>
  );
}

export { Alert, alertVariants };
