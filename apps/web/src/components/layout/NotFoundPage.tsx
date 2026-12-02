import { Link } from "@tanstack/react-router";
import { IconFileUnknown } from "@tabler/icons-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

function NotFoundShell({ compact = false }: { compact?: boolean }) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center px-6",
        compact ? "min-h-[40vh]" : "min-h-svh bg-background",
      )}
    >
      <Card className="w-full max-w-md text-center">
        <CardContent className="flex flex-col items-center gap-4 !py-10">
          <span className="flex size-[42px] items-center justify-center rounded-sm bg-tonal-secondary">
            <IconFileUnknown className="size-[26px]" aria-hidden />
          </span>
          <h1 className="text-h3 text-foreground">Page not found</h1>
          <Button asChild>
            <Link to="/">Back to home</Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

export function NotFoundPage() {
  return <NotFoundShell />;
}

export function CompactNotFoundPage() {
  return <NotFoundShell compact />;
}
