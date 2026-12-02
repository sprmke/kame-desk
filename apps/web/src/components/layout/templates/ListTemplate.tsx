import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Vuexy list screen: optional stats row + list card shell. */
export function ListTemplate({
  stats,
  children,
  className,
}: {
  stats?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "mx-auto flex w-full max-w-[1440px] flex-col gap-4",
        className,
      )}
    >
      {stats ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{stats}</div>
      ) : null}
      {children}
    </div>
  );
}
