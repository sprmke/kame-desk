import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Vuexy editor: main form + sticky action card. */
export function EditorTemplate({
  main,
  aside,
  wide = false,
  className,
}: {
  main: ReactNode;
  aside: ReactNode;
  wide?: boolean;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "mx-auto grid w-full max-w-[1440px] gap-6 lg:grid-cols-12",
        className,
      )}
    >
      <div className={cn("min-w-0", wide ? "lg:col-span-9" : "lg:col-span-8")}>
        {main}
      </div>
      <aside
        className={cn(
          "lg:sticky lg:top-24 lg:self-start",
          wide ? "lg:col-span-3" : "lg:col-span-4",
        )}
      >
        {aside}
      </aside>
    </div>
  );
}
