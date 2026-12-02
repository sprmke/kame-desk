import type { ComponentType, SVGProps } from "react";
type LucideIcon = ComponentType<SVGProps<SVGSVGElement>>;
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

type Props = {
  icon: LucideIcon;
  heading: string;
  description?: string;
  action?: React.ReactNode;
  size?: "default" | "sm";
  className?: string;
};

export function EmptyState({
  icon: Icon,
  heading,
  description,
  action,
  size = "default",
  className,
}: Props) {
  const compact = size === "sm";
  return (
    <div
      data-slot="empty-state"
      className={cn(
        "flex w-full flex-col items-center gap-3 px-4 text-center",
        compact ? "py-8" : "py-16",
        className,
      )}
    >
      <span
        className={cn(
          "flex items-center justify-center rounded-sm bg-tonal-primary",
          compact ? "size-10" : "size-12",
        )}
      >
        <Icon className={cn(compact ? "size-5" : "size-6")} aria-hidden />
      </span>
      <p className="text-body-1 font-medium text-foreground">{heading}</p>
      {description ? (
        <p className="max-w-sm text-body-2 text-muted-foreground">
          {description}
        </p>
      ) : null}
      {action ? <div className="mt-1">{action}</div> : null}
    </div>
  );
}

/** Card chrome for section bodies (empty, error, or rows) that are not already in a list shell. */
export function SectionCard({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <Card className={cn("w-full", className)}>
      <CardContent>{children}</CardContent>
    </Card>
  );
}
