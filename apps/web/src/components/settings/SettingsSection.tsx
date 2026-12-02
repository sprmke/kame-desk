import type { ReactNode } from "react";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";

export function SettingsSection({
  title,
  action,
  children,
  footer,
  className,
  contentClassName,
  divided = true,
}: {
  title?: string;
  action?: ReactNode;
  children?: ReactNode;
  footer?: ReactNode;
  className?: string;
  contentClassName?: string;
  divided?: boolean;
}) {
  const hasBody = children != null && children !== false;
  return (
    <section className={cn("mb-4", className)}>
      <Card className="overflow-hidden">
        {(title || action) && (
          <CardHeader
            divided
            className="flex-row items-center justify-between gap-3 space-y-0 !px-6 !py-3.5"
          >
            {title ? <CardTitle>{title}</CardTitle> : null}
            {action ? (
              <div className="flex shrink-0 items-center gap-2">{action}</div>
            ) : null}
          </CardHeader>
        )}
        {hasBody ? (
          <CardContent
            className={cn(
              divided &&
                "divide-y divide-border py-1 [&>*]:py-3.5 first:[&>*]:pt-2 last:[&>*]:pb-2",
              !divided && "flex flex-col gap-4 py-5",
              contentClassName,
            )}
          >
            {children}
          </CardContent>
        ) : null}
        {footer ? (
          <CardFooter
            divided={hasBody || Boolean(title || action)}
            className="!px-6 !py-3.5"
          >
            {footer}
          </CardFooter>
        ) : null}
      </Card>
    </section>
  );
}

export function SettingsRow({
  label,
  description,
  children,
  className,
}: {
  label: string;
  description?: string;
  children?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex min-h-12 flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-6",
        className,
      )}
    >
      <div className="min-w-0">
        <p className="text-body-1 font-medium text-heading">{label}</p>
        {description ? (
          <p className="text-xs text-muted-foreground">{description}</p>
        ) : null}
      </div>
      {children ? (
        <div className="shrink-0 sm:max-w-xs sm:text-right">{children}</div>
      ) : null}
    </div>
  );
}
