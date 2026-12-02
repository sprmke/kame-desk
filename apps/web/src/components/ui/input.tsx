import * as React from "react";
import { cn } from "@/lib/utils";

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "flex h-[38px] w-full min-w-0 items-center rounded-sm border border-border bg-card px-3.5 max-lg:h-11 max-lg:min-h-11 py-0 text-[15px] leading-none tracking-[0.14px] text-foreground shadow-none transition-[color,background-color,border-color,box-shadow] duration-150 ease-theme outline-none placeholder:text-disabled-foreground",
        "max-sm:text-base",
        "hover:border-input",
        "focus-visible:border-primary focus-visible:ring-[3px] focus-visible:ring-primary/20",
        "disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-40",
        "aria-invalid:border-destructive aria-invalid:ring-destructive/20",
        "file:mr-3 file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground",
        className,
      )}
      {...props}
    />
  );
}

export { Input };
