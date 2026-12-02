import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export type TimelineItem = {
  id: string;
  title: string;
  body?: ReactNode;
  time?: string;
  tone?: "primary" | "success" | "info" | "warning" | "error" | "secondary";
  attachment?: ReactNode;
};

const dotTone: Record<NonNullable<TimelineItem["tone"]>, string> = {
  primary: "bg-primary",
  success: "bg-success",
  info: "bg-info",
  warning: "bg-warning",
  error: "bg-destructive",
  secondary: "bg-[var(--color-secondary-500)]",
};

export function Timeline({
  items,
  className,
}: {
  items: TimelineItem[];
  className?: string;
}) {
  return (
    <ol className={cn("relative flex flex-col gap-0", className)}>
      {items.map((item, index) => (
        <li key={item.id} className="relative flex gap-4 pb-6 last:pb-0">
          {index < items.length - 1 ? (
            <span
              className="absolute start-[7px] top-4 bottom-0 w-px bg-border"
              aria-hidden
            />
          ) : null}
          <span
            className={cn(
              "relative z-[1] mt-1.5 size-3.5 shrink-0 rounded-full",
              dotTone[item.tone ?? "primary"],
            )}
            aria-hidden
          />
          <div className="min-w-0 flex-1">
            <div className="flex items-start justify-between gap-3">
              <p className="text-[15px] font-medium leading-[22.5px] text-foreground">
                {item.title}
              </p>
              {item.time ? (
                <time className="shrink-0 text-caption">{item.time}</time>
              ) : null}
            </div>
            {item.body ? (
              <div className="mt-1 text-body-1 text-muted-foreground">
                {item.body}
              </div>
            ) : null}
            {item.attachment ? (
              <div className="mt-2">{item.attachment}</div>
            ) : null}
          </div>
        </li>
      ))}
    </ol>
  );
}
