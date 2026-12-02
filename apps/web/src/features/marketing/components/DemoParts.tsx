import { cn } from "@/lib/utils";
import { initialsOf } from "@/features/marketing/lib/demoData";

const IDENTITY = [
  "bg-[var(--identity-0)] text-[var(--primary-on-tonal)]",
  "bg-[var(--identity-1)] text-[var(--info-on-tonal)]",
  "bg-[var(--identity-2)] text-[var(--success-on-tonal)]",
  "bg-[var(--identity-3)] text-[var(--warning-on-tonal)]",
] as const;

function identityIndex(name: string): number {
  let sum = 0;
  for (const ch of name) sum += ch.charCodeAt(0);
  return sum % IDENTITY.length;
}

/** Initials avatar for sample patients (decorative; the name sits beside it). */
export function DemoAvatar({
  name,
  className,
}: {
  name: string;
  className?: string;
}) {
  return (
    <span
      aria-hidden
      className={cn(
        "flex size-8 shrink-0 items-center justify-center rounded-full text-[12px] font-semibold",
        IDENTITY[identityIndex(name)],
        className,
      )}
    >
      {initialsOf(name)}
    </span>
  );
}

/** Browser-style frame around a product mock. */
export function DemoWindow({
  label,
  children,
  className,
}: {
  label: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "mk-window flex flex-col overflow-hidden rounded-xl bg-card",
        className,
      )}
    >
      <div className="flex h-9 shrink-0 items-center gap-3 border-b border-border px-3.5">
        <div className="flex gap-1.5" aria-hidden>
          <span className="size-2.5 rounded-full bg-border" />
          <span className="size-2.5 rounded-full bg-border" />
          <span className="size-2.5 rounded-full bg-border" />
        </div>
        <div className="mx-auto flex h-6 min-w-0 items-center rounded-xs bg-secondary px-3 text-[12px] text-muted-foreground">
          <span className="truncate">{label}</span>
        </div>
        <span className="w-[42px]" aria-hidden />
      </div>
      <div className="relative min-h-0 flex-1">{children}</div>
    </div>
  );
}

/** Outlined inner panel used inside mocks (Vuexy: border, no shadow). */
export function DemoPanel({
  title,
  aside,
  children,
  className,
}: {
  title: string;
  aside?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex min-h-0 flex-col rounded-sm border border-border bg-card",
        className,
      )}
    >
      <div className="flex h-11 shrink-0 items-center justify-between gap-2 border-b border-border px-4">
        <p className="text-[13px] font-semibold text-heading">{title}</p>
        {aside}
      </div>
      <div className="min-h-0 flex-1">{children}</div>
    </div>
  );
}
