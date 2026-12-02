import { useEffect } from "react";
import { LIST_PAGE_SIZES, normalizeListPageLimit } from "@/lib/list/pagination";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useListToolbarMenuOpen } from "@/components/list/ListToolbarScope";
import { listControlClass } from "@/components/list/listControlClass";
import { cn } from "@/lib/utils";

export function ListPerPageSelect({
  limit,
  onChange,
}: {
  limit: number;
  onChange: (limit: number) => void;
}) {
  const pageSize = normalizeListPageLimit(limit);
  const [open, setOpen] = useListToolbarMenuOpen();

  useEffect(() => {
    if (limit !== pageSize) onChange(pageSize);
  }, [limit, onChange, pageSize]);

  return (
    <Select
      value={String(pageSize)}
      open={open}
      onOpenChange={setOpen}
      onValueChange={(value) => onChange(Number(value))}
    >
      <SelectTrigger
        aria-label="Items per page"
        className={cn(listControlClass, "w-auto min-w-[3.75rem] tabular-nums")}
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent align="end" className="min-w-[4.5rem]">
        {LIST_PAGE_SIZES.map((n) => (
          <SelectItem key={n} value={String(n)} className="tabular-nums">
            {n}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
