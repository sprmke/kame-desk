import { cn } from "@/lib/utils";

type EntityRowProps = {
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  meta?: React.ReactNode;
  trailing?: React.ReactNode;
  className?: string;
  /** Put a wide trailing control (status select) on its own line on phones. */
  stackOnMobile?: boolean;
};

export function EntityRow({
  title,
  subtitle,
  meta,
  trailing,
  className,
  stackOnMobile = false,
}: EntityRowProps) {
  return (
    <div
      data-slot="entity-row"
      className={cn(
        "flex min-h-12 items-center justify-between gap-3 py-3",
        stackOnMobile && "max-sm:flex-col max-sm:items-stretch max-sm:gap-2",
        className,
      )}
    >
      <div className="min-w-0">
        <p className="truncate text-body-1 font-medium text-heading">{title}</p>
        {subtitle ? (
          <p className="mt-0.5 line-clamp-2 text-body-2 text-muted-foreground">
            {subtitle}
          </p>
        ) : null}
        {meta ? (
          <p className="mt-0.5 line-clamp-2 text-caption text-muted-foreground">
            {meta}
          </p>
        ) : null}
      </div>
      {trailing ? (
        <div
          className={cn(
            "flex shrink-0 items-center gap-2",
            stackOnMobile && "max-sm:justify-start",
          )}
        >
          {trailing}
        </div>
      ) : null}
    </div>
  );
}

export function EntityList({
  className,
  ...props
}: React.ComponentProps<"ul">) {
  return (
    <ul
      data-slot="entity-list"
      className={cn("flex flex-col divide-y divide-border py-2", className)}
      {...props}
    />
  );
}
