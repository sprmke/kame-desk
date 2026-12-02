import type { ReactNode } from "react";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";

/** Raised card with titled header for detail/overview sections. */
export function DetailSection({
  title,
  action,
  children,
  footer,
  className,
  contentClassName,
}: {
  title: string;
  action?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  className?: string;
  /** Use `!p-0 gap-0` for full-bleed list bodies. */
  contentClassName?: string;
}) {
  return (
    <Card className={cn("overflow-hidden", className)}>
      <CardHeader
        divided
        className="flex-row items-center justify-between gap-3 space-y-0 !px-6 !py-3.5"
      >
        <CardTitle className="text-heading">{title}</CardTitle>
        {action ? <div className="shrink-0">{action}</div> : null}
      </CardHeader>
      <CardContent
        className={cn(
          "flex flex-col gap-4 [&_[data-slot=empty-state]]:w-full",
          contentClassName,
        )}
      >
        {children}
      </CardContent>
      {footer ? (
        <CardFooter divided className="!px-6 !py-3.5">
          {footer}
        </CardFooter>
      ) : null}
    </Card>
  );
}
