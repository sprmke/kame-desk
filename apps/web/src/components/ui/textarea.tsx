import * as React from "react";
import { cn } from "@/lib/utils";

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "flex min-h-20 w-full rounded-sm border border-border bg-card px-3.5 py-2 text-[15px] tracking-[0.14px] text-foreground transition-[color,background-color,border-color,box-shadow] duration-150 ease-theme outline-none placeholder:text-disabled-foreground hover:border-input",
        "max-sm:text-base",
        "hover:border-[color-mix(in_srgb,var(--foreground)_55%,var(--input))]",
        "focus-visible:border-primary focus-visible:ring-[3px] focus-visible:ring-primary/20",
        "disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-40",
        "aria-invalid:border-destructive aria-invalid:ring-destructive/20",
        className,
      )}
      {...props}
    />
  );
}

export { Textarea };
