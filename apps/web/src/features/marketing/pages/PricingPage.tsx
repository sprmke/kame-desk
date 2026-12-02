import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/apiClient";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  MarketingFooter,
  MarketingHeader,
} from "@/features/marketing/components/MarketingChrome";
import { cn } from "@/lib/utils";

export function PricingPage() {
  const { data } = useQuery({
    queryKey: ["public-plans"],
    queryFn: () => api.listPublicPlans(),
  });
  const plans = data ?? [];
  const mid = Math.floor(plans.length / 2);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <MarketingHeader />

      <main className="mk-hero-canvas relative">
        <div className="relative mx-auto max-w-[1200px] px-4 pt-32 pb-20 sm:px-6 sm:pt-40 sm:pb-28">
          <h1 className="text-display-2 text-heading">Plans</h1>
          <p className="text-lead mt-4 max-w-[44ch] text-muted-foreground">
            Every plan starts with 14 days free. No card to start.
          </p>
          <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {plans.map((plan, index) => (
              <Card
                key={plan.key}
                className={cn(
                  index === mid && "ring-2 ring-primary shadow-primary",
                )}
              >
                <CardContent>
                  <p className="text-h5">{plan.name}</p>
                  <p className="mt-3 text-h4 dd-nums-finance">
                    PHP {plan.monthly_php}
                    <span className="text-body-2 font-normal text-muted-foreground">
                      /month
                    </span>
                  </p>
                  <p className="mt-1 text-body-2 text-muted-foreground">
                    {plan.trial_days}-day trial
                  </p>
                  <p className="mt-5 text-body-1 text-muted-foreground">
                    {plan.included}
                  </p>
                  <Button asChild className="mt-6 w-full">
                    <Link to="/register" search={{ plan: plan.key }}>
                      Start trial
                    </Link>
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </main>
      <MarketingFooter />
    </div>
  );
}
