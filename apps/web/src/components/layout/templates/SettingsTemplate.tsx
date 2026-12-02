import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function SettingsTemplate({
  nav,
  children,
  className,
}: {
  nav: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "mx-auto grid w-full max-w-[1440px] gap-4 lg:grid-cols-12",
        className,
      )}
    >
      <aside className="lg:col-span-3">{nav}</aside>
      <div className="min-w-0 lg:col-span-9">{children}</div>
    </div>
  );
}
