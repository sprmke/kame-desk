import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const cardVariants = cva("text-card-foreground", {
  variants: {
    surface: {
      plain: "bg-transparent",
      panel: "rounded-sm border border-border bg-card",
      raised: "rounded-sm bg-card shadow-theme-md",
      overlay: "rounded-sm bg-card shadow-theme-lg",
      /** List shells: raised card, children own padding / bleed. */
      list: "overflow-hidden rounded-sm bg-card shadow-theme-md",
    },
    interactive: {
      true: "cursor-pointer touch-manipulation transition-shadow duration-150 ease-theme hover:shadow-theme-lg",
      false: "",
    },
  },
  defaultVariants: {
    surface: "raised",
    interactive: false,
  },
});

function Card({
  className,
  interactive,
  surface,
  ...props
}: React.ComponentProps<"div"> & VariantProps<typeof cardVariants>) {
  return (
    <div
      data-slot="card"
      data-surface={surface ?? "raised"}
      data-interactive={interactive ? "true" : undefined}
      className={cn(cardVariants({ interactive, surface }), className)}
      {...props}
    />
  );
}

function CardHeader({
  className,
  divided = false,
  ...props
}: React.ComponentProps<"div"> & { divided?: boolean }) {
  return (
    <div
      data-slot="card-header"
      className={cn(
        "flex flex-col gap-1 px-6 py-3.5",
        divided && "border-b border-border",
        className,
      )}
      {...props}
    />
  );
}

function CardTitle({ className, ...props }: React.ComponentProps<"h3">) {
  return (
    <h3
      data-slot="card-title"
      className={cn("text-h5 leading-none text-heading", className)}
      {...props}
    />
  );
}

function CardDescription({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="card-description"
      className={cn("text-body-1 text-muted-foreground", className)}
      {...props}
    />
  );
}

function CardAction({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-action"
      className={cn("ml-auto flex items-center gap-2", className)}
      {...props}
    />
  );
}

function CardContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-content"
      className={cn("px-6 py-6", className)}
      {...props}
    />
  );
}

function CardFooter({
  className,
  divided = false,
  ...props
}: React.ComponentProps<"div"> & { divided?: boolean }) {
  return (
    <div
      data-slot="card-footer"
      className={cn(
        "flex items-center gap-2 px-6 py-4",
        divided && "border-t border-border",
        className,
      )}
      {...props}
    />
  );
}

export {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardAction,
  CardContent,
  CardFooter,
  cardVariants,
};
