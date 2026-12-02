import { Link } from "@tanstack/react-router";
import { IconShieldOff } from "@tabler/icons-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export function ForbiddenPage() {
  return (
    <div className="flex min-h-[40vh] flex-col items-center justify-center px-6">
      <Card className="w-full max-w-md text-center">
        <CardContent className="flex flex-col items-center gap-4 !py-10">
          <span className="flex size-[42px] items-center justify-center rounded-sm bg-tonal-error">
            <IconShieldOff className="size-[26px]" aria-hidden />
          </span>
          <div>
            <h1 className="text-h3 text-foreground">Access denied</h1>
            <p className="mt-2 text-body-1 text-muted-foreground">
              Your role cannot open this page.
            </p>
          </div>
          <Button asChild>
            <Link to="/dashboard">Back to Dashboard</Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
