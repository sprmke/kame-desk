import * as React from "react";
import * as TabsPrimitive from "@radix-ui/react-tabs";
import { cn } from "@/lib/utils";

function Tabs({
  className,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Root>) {
  return (
    <TabsPrimitive.Root
      data-slot="tabs"
      className={cn("flex flex-col gap-4", className)}
      {...props}
    />
  );
}

function TabsList({
  className,
  variant = "pill",
  children,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.List> & {
  variant?: "pill" | "underline";
}) {
  return (
    <TabsPrimitive.List
      data-slot="tabs-list"
      data-variant={variant}
      className={cn(
        "relative inline-flex w-fit items-center gap-1 text-muted-foreground",
        variant === "pill" && "rounded-sm bg-secondary p-1",
        variant === "underline" && "gap-0 border-b border-border",
        className,
      )}
      {...props}
    >
      {children}
    </TabsPrimitive.List>
  );
}

function TabsTrigger({
  className,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Trigger>) {
  return (
    <TabsPrimitive.Trigger
      data-slot="tabs-trigger"
      className={cn(
        "relative z-[1] inline-flex cursor-pointer touch-manipulation items-center justify-center gap-1.5 whitespace-nowrap px-4 py-2 text-[15px] font-medium transition-colors duration-150 ease-theme",
        "text-muted-foreground hover:text-foreground",
        "focus-visible:ring-2 focus-visible:ring-ring/30 focus-visible:outline-none",
        "disabled:pointer-events-none disabled:opacity-40 [&_svg]:size-[1.125rem]",
        "group-data-[variant=pill]/list:rounded-sm group-data-[variant=pill]/list:data-[state=active]:bg-[var(--primary-strong)] group-data-[variant=pill]/list:data-[state=active]:text-primary-foreground group-data-[variant=pill]/list:data-[state=active]:shadow-primary",
        "data-[state=active]:text-foreground",
        "[[data-variant=pill]_&]:rounded-sm [[data-variant=pill]_&]:data-[state=active]:bg-[var(--primary-strong)] [[data-variant=pill]_&]:data-[state=active]:text-primary-foreground [[data-variant=pill]_&]:data-[state=active]:shadow-primary",
        "[[data-variant=underline]_&]:rounded-none [[data-variant=underline]_&]:border-b-2 [[data-variant=underline]_&]:border-transparent [[data-variant=underline]_&]:data-[state=active]:border-primary [[data-variant=underline]_&]:data-[state=active]:text-primary",
        className,
      )}
      {...props}
    />
  );
}

function TabsContent({
  className,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Content>) {
  return (
    <TabsPrimitive.Content
      data-slot="tabs-content"
      className={cn("outline-none", className)}
      {...props}
    />
  );
}

export { Tabs, TabsList, TabsTrigger, TabsContent };
