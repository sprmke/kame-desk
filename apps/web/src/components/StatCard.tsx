import type { ComponentType, ReactNode, SVGProps } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

type IconComponent = ComponentType<
  SVGProps<SVGSVGElement> & { size?: number | string }
>;

type Props = {
  label: string;
  value: ReactNode;
  icon: IconComponent;
  hint?: string;
  delta?: ReactNode;
  deltaTone?: "success" | "error";
  tone?:
    | "brand"
    | "primary"
    | "success"
    | "warning"
    | "info"
    | "error"
    | "secondary";
  className?: string;
};

const toneClasses: Record<NonNullable<Props["tone"]>, string> = {
  brand: "bg-tonal-primary",
  primary: "bg-tonal-primary",
  success: "bg-tonal-success",
  warning: "bg-tonal-warning",
  info: "bg-tonal-info",
  error: "bg-tonal-error",
  secondary: "bg-tonal-secondary",
};

export function StatCard({
  label,
  value,
  icon: Icon,
  hint,
  delta,
  deltaTone = "success",
  tone = "primary",
  className,
}: Props) {
  return (
    <Card className={cn("h-full", className)}>
      <CardContent className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-body-1 text-heading">{label}</p>
          <p className="mt-1 text-h4 text-heading dd-nums">{value}</p>
          {delta ? (
            <p
              className={cn(
                "mt-1 text-body-2 font-medium",
                deltaTone === "success"
                  ? "text-[var(--success-on-tonal)]"
                  : "text-[var(--error-on-tonal)]",
              )}
            >
              {delta}
            </p>
          ) : null}
          {hint ? (
            <p className="mt-1 text-body-2 text-muted-foreground">{hint}</p>
          ) : null}
        </div>
        <span
          className={cn(
            "flex size-[42px] shrink-0 items-center justify-center rounded-sm",
            toneClasses[tone],
          )}
        >
          <Icon className="size-[26px]" aria-hidden />
        </span>
      </CardContent>
    </Card>
  );
}
