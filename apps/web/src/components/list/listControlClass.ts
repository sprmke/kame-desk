import { cn } from "@/lib/utils";

/** Shared height/type for list toolbar controls (search, sort, page size, view). */
export const listControlClass = cn(
  "box-border inline-flex h-[38px] min-h-[38px] shrink-0 items-center gap-2 rounded-sm border border-border bg-card px-3.5 text-[15px] font-medium leading-none text-heading shadow-none",
  "transition-colors duration-150 ease-theme hover:border-input hover:bg-secondary",
  "focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-primary/20",
  "max-lg:min-h-11 max-lg:h-11",
);
