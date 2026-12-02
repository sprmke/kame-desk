import * as React from "react";
import * as AvatarPrimitive from "@radix-ui/react-avatar";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const avatarVariants = cva("relative flex shrink-0 overflow-hidden", {
  variants: {
    size: {
      xs: "size-6 text-[11px]",
      sm: "size-[26px] text-xs",
      md: "size-[38px] text-sm",
      lg: "size-[42px] text-sm",
      xl: "size-[60px] text-lg",
      "2xl": "size-[120px] text-3xl",
    },
    shape: {
      round: "rounded-full",
      rounded: "rounded-sm",
    },
  },
  defaultVariants: {
    size: "md",
    shape: "round",
  },
});

function Avatar({
  className,
  size,
  shape,
  ...props
}: React.ComponentProps<typeof AvatarPrimitive.Root> &
  VariantProps<typeof avatarVariants>) {
  return (
    <AvatarPrimitive.Root
      data-slot="avatar"
      className={cn(avatarVariants({ size, shape }), className)}
      {...props}
    />
  );
}

function AvatarImage({
  className,
  ...props
}: React.ComponentProps<typeof AvatarPrimitive.Image>) {
  return (
    <AvatarPrimitive.Image
      data-slot="avatar-image"
      className={cn("aspect-square size-full", className)}
      {...props}
    />
  );
}

function AvatarFallback({
  className,
  tonal = true,
  ...props
}: React.ComponentProps<typeof AvatarPrimitive.Fallback> & {
  tonal?: boolean;
}) {
  return (
    <AvatarPrimitive.Fallback
      data-slot="avatar-fallback"
      className={cn(
        "flex size-full items-center justify-center font-medium",
        tonal ? "bg-tonal-primary" : "bg-secondary text-secondary-foreground",
        className,
      )}
      {...props}
    />
  );
}

export { Avatar, AvatarImage, AvatarFallback, avatarVariants };
