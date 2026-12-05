"use client";

import { Moon, Sun } from "lucide-react";
import { useAdminPreferencesStore } from "@/stores/preferences-store";
import { BlobButton } from "@/components/ui/BlobButton";
import { cn } from "@/lib/cn";

interface ThemeToggleProps {
  variant?: "icon" | "pill" | "sidebar";
  collapsed?: boolean;
  className?: string;
}

export function ThemeToggle({
  variant = "icon",
  collapsed = false,
  className,
}: ThemeToggleProps) {
  const theme = useAdminPreferencesStore((s) => s.theme);
  const toggleTheme = useAdminPreferencesStore((s) => s.toggleTheme);
  const hasHydrated = useAdminPreferencesStore((s) => s.hasHydrated);

  const isDark = hasHydrated && theme === "dark";

  if (variant === "sidebar") {
    return (
      <button
        type="button"
        onClick={toggleTheme}
        aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
        title={isDark ? "Switch to Light Theme" : "Switch to Dark Theme"}
        className={cn(
          "flex w-full items-center gap-3 rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-xs font-semibold text-[#FAF6EF] transition-colors hover:bg-white/10 cursor-pointer",
          collapsed && "justify-center px-0",
          className
        )}
      >
        {isDark ? (
          <Sun className="h-4 w-4 shrink-0 text-[#FF9500]" aria-hidden="true" />
        ) : (
          <Moon className="h-4 w-4 shrink-0 text-[#FAF6EF]" aria-hidden="true" />
        )}
        {!collapsed && (
          <span className="truncate">
            {isDark ? "Dark Emerald" : "Heritage Cream"}
          </span>
        )}
      </button>
    );
  }

  if (variant === "pill") {
    return (
      <BlobButton
        variant="secondary"
        onClick={toggleTheme}
        ariaLabel={isDark ? "Switch to light theme" : "Switch to dark theme"}
        contentClassName="justify-between gap-3"
        className={cn(
          "inline-flex min-h-[44px] w-full rounded-2xl px-4 py-2.5 text-sm font-medium shadow-[var(--qruchi-shadow)]",
          className
        )}
      >
        <span className="flex items-center gap-2.5">
          {isDark ? (
            <Moon className="h-4 w-4 text-[#FF9500]" aria-hidden="true" />
          ) : (
            <Sun className="h-4 w-4 text-[#0B4D2E]" aria-hidden="true" />
          )}
          <span>{isDark ? "Dark Theme Active" : "Light Heritage Theme"}</span>
        </span>
        <span className="rounded-full bg-[var(--qruchi-card)] px-2.5 py-1 text-xs font-semibold text-[var(--qruchi-price)]">
          {isDark ? "Switch to Light" : "Switch to Dark"}
        </span>
      </BlobButton>
    );
  }

  return (
    <BlobButton
      variant="secondary"
      onClick={toggleTheme}
      ariaLabel={isDark ? "Switch to light theme" : "Switch to dark theme"}
      title={isDark ? "Light theme" : "Dark theme"}
      className={cn("inline-flex h-10 w-10 rounded-xl", className)}
    >
      {isDark ? (
        <Sun className="h-4 w-4 text-[#FF9500]" aria-hidden="true" />
      ) : (
        <Moon className="h-4 w-4 text-[var(--qruchi-price)]" aria-hidden="true" />
      )}
    </BlobButton>
  );
}
