import { useEffect, useState } from "react";
import { IconMoon, IconSun } from "@tabler/icons-react";
import { useTheme } from "@/components/theme/ThemeProvider";
import { cn } from "@/lib/utils";

type Props = {
  className?: string;
};

/** Compact toggle for auth, landing, onboarding, and the patient portal. Inside
 * the dashboard, theme lives in the account menu (`AppHeader`). */
export function ThemeToggle({ className }: Props) {
  const { toggleTheme, resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const isDark = mounted && resolvedTheme === "dark";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      disabled={!mounted}
      className={cn(
        "relative inline-flex size-[38px] min-h-[38px] min-w-[38px] items-center justify-center rounded-sm border border-border bg-card text-muted-foreground shadow-theme-xs",
        "transition-colors duration-150 ease-theme hover:bg-secondary hover:text-foreground",
        "focus-visible:ring-[3px] focus-visible:ring-primary/20 focus-visible:outline-none",
        className,
      )}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      title={isDark ? "Light mode" : "Dark mode"}
    >
      <IconSun
        className={cn(
          "size-4 transition-all duration-150 ease-theme",
          isDark ? "rotate-0 scale-100" : "rotate-90 scale-0",
        )}
        aria-hidden
      />
      <IconMoon
        className={cn(
          "absolute size-4 transition-all duration-150 ease-theme",
          isDark ? "rotate-90 scale-0" : "rotate-0 scale-100",
        )}
        aria-hidden
      />
    </button>
  );
}
