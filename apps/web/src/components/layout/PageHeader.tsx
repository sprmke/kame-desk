import { cn } from "@/lib/utils";

type Props = {
  title: string;
  description?: string;
  leading?: React.ReactNode;
  actions?: React.ReactNode;
  /** Secondary navigation, rendered under the title and above page content. */
  subNav?: React.ReactNode;
  className?: string;
};

export function PageHeader({
  title,
  description,
  leading,
  actions,
  subNav,
  className,
}: Props) {
  return (
    <div className={cn("mb-4", className)}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          {leading}
          <div className="min-w-0">
            <h1 className="text-h4 text-heading">{title}</h1>
            {description ? (
              <p className="mt-1 text-body-1 text-muted-foreground">
                {description}
              </p>
            ) : null}
          </div>
        </div>
        {actions ? (
          <div className="flex flex-wrap items-center gap-3">{actions}</div>
        ) : null}
      </div>
      {subNav ? <div className="mt-3">{subNav}</div> : null}
    </div>
  );
}
