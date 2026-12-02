import { useEffect, useState } from "react";
import { IconSearch, IconX } from "@tabler/icons-react";
import { Input } from "@/components/ui/input";

export function ListSearchField({
  value,
  onChange,
  placeholder = "Search",
  "aria-label": ariaLabel = "Search",
}: {
  value: string;
  onChange: (next: string) => void;
  placeholder?: string;
  "aria-label"?: string;
}) {
  const [draft, setDraft] = useState(value);

  useEffect(() => {
    setDraft(value);
  }, [value]);

  useEffect(() => {
    const t = window.setTimeout(() => {
      if (draft !== value) onChange(draft);
    }, 280);
    return () => window.clearTimeout(t);
  }, [draft, onChange, value]);

  return (
    <div className="relative min-w-0 flex-1">
      <IconSearch
        className="pointer-events-none absolute left-3.5 top-1/2 size-[1.125rem] -translate-y-1/2 text-muted-foreground"
        aria-hidden
      />
      <Input
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        placeholder={placeholder}
        aria-label={ariaLabel}
        className="h-[38px] min-h-[38px] pl-9 pr-9 leading-none max-lg:h-11 max-lg:min-h-11"
      />
      {draft ? (
        <button
          type="button"
          aria-label="Clear search"
          className="absolute right-2 top-1/2 inline-flex size-7 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground hover:text-foreground"
          onClick={() => {
            setDraft("");
            onChange("");
          }}
        >
          <IconX className="size-3.5" />
        </button>
      ) : null}
    </div>
  );
}
