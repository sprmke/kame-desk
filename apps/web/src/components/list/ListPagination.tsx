import type { ReactNode } from "react";
import { IconChevronLeft, IconChevronRight } from "@tabler/icons-react";
import { buildPageItems, type PageItem } from "@/lib/list/pagination";
import { cn } from "@/lib/utils";

function PaginationBtn({
  children,
  onClick,
  disabled,
  "aria-label": ariaLabel,
}: {
  children: ReactNode;
  onClick: () => void;
  disabled?: boolean;
  "aria-label": string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={ariaLabel}
      className={cn(
        "inline-flex size-[38px] items-center justify-center rounded-sm text-muted-foreground max-lg:size-11",
        "bg-tonal-secondary transition-colors duration-150 ease-theme",
        "hover:text-foreground",
        "disabled:pointer-events-none disabled:opacity-40",
      )}
    >
      {children}
    </button>
  );
}

export function ListPagination({
  page,
  pageCount,
  isLoading = false,
  onPageChange,
  ariaLabel,
}: {
  page: number;
  pageCount: number;
  isLoading?: boolean;
  onPageChange: (page: number) => void;
  ariaLabel: string;
}) {
  if (pageCount <= 1) return null;
  const pageItems: PageItem[] = buildPageItems(page, pageCount);
  return (
    <nav
      aria-label={ariaLabel}
      className="flex items-center justify-end gap-1.5 px-1 pt-2"
    >
      <PaginationBtn
        onClick={() => onPageChange(Math.max(1, page - 1))}
        disabled={page <= 1 || isLoading}
        aria-label="Previous page"
      >
        <IconChevronLeft className="size-4" aria-hidden />
      </PaginationBtn>
      <div className="flex max-w-[min(100%,280px)] items-center gap-1.5 overflow-x-auto sm:max-w-none">
        {pageItems.map((item, idx) =>
          item === "ellipsis" ? (
            <span
              key={`dots-${idx}`}
              className="flex size-[38px] shrink-0 select-none items-center justify-center text-body-2 text-muted-foreground"
            >
              …
            </span>
          ) : (
            <button
              key={item}
              type="button"
              onClick={() => onPageChange(item)}
              aria-label={`Go to page ${item}`}
              aria-current={item === page ? "page" : undefined}
              className={cn(
                "flex size-[38px] shrink-0 items-center justify-center rounded-sm text-[15px] font-medium transition-colors duration-150 max-lg:size-11",
                item === page
                  ? "bg-[var(--primary-strong)] text-primary-foreground shadow-primary"
                  : "bg-tonal-secondary text-muted-foreground hover:text-foreground",
              )}
            >
              {item}
            </button>
          ),
        )}
      </div>
      <PaginationBtn
        onClick={() => onPageChange(Math.min(pageCount, page + 1))}
        disabled={page >= pageCount || isLoading}
        aria-label="Next page"
      >
        <IconChevronRight className="size-4" aria-hidden />
      </PaginationBtn>
    </nav>
  );
}
