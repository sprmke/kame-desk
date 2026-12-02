import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Vuexy detail: profile column 4/12 + content 8/12. */
export function DetailTemplate({
  profile,
  children,
  className,
}: {
  profile: ReactNode;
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
      <aside className="order-2 flex flex-col gap-4 lg:order-1 lg:col-span-4">
        {profile}
      </aside>
      <div className="order-1 min-w-0 lg:order-2 lg:col-span-8">{children}</div>
    </div>
  );
}
