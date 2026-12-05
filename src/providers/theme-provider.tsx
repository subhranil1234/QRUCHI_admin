"use client";

import { useEffect } from "react";
import { useAdminPreferencesStore } from "@/stores/preferences-store";

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const theme = useAdminPreferencesStore((state) => state.theme);
  const hasHydrated = useAdminPreferencesStore((state) => state.hasHydrated);

  useEffect(() => {
    if (!hasHydrated) return;
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme, hasHydrated]);

  return <>{children}</>;
}
