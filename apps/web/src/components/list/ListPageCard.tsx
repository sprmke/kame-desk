import type { ReactNode } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

/** Vuexy list shell: titled card + padded ManagedList body. */
export function ListPageCard({
  title,
  action,
  children,
  className,
}: {
  title?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  const hasChrome = Boolean(title || action);
  return (
    <Card surface="list" className={className}>
      {hasChrome ? (
        <div className="flex items-center justify-between gap-3 px-4 pb-0 pt-5 sm:px-6">
          {title ? <p className="text-h5 text-heading">{title}</p> : <span />}
          {action}
        </div>
      ) : null}
      <CardContent className={cn("!p-0", !hasChrome && "pt-1")}>
        {children}
      </CardContent>
    </Card>
  );
}
