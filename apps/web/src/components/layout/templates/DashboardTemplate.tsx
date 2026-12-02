import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function DashboardTemplate({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("mx-auto grid w-full max-w-[1440px] gap-4", className)}>
      {children}
    </div>
  );
}
