"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { ThemeMode } from "@/types";

interface AdminPreferencesState {
  theme: ThemeMode;
  sidebarCollapsed: boolean;
  soundMuted: boolean;
  hasHydrated: boolean;
  setHasHydrated: (hydrated: boolean) => void;
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
  setSidebarCollapsed: (collapsed: boolean) => void;
  toggleSidebar: () => void;
  setSoundMuted: (muted: boolean) => void;
  toggleSoundMuted: () => void;
}

export const useAdminPreferencesStore = create<AdminPreferencesState>()(
  persist(
    (set, get) => ({
      theme: "light",
      sidebarCollapsed: false,
      soundMuted: false,
      hasHydrated: false,
      setHasHydrated: (hydrated) => set({ hasHydrated: hydrated }),
      setTheme: (theme) => set({ theme }),
      toggleTheme: () =>
        set({ theme: get().theme === "light" ? "dark" : "light" }),
      setSidebarCollapsed: (collapsed) => set({ sidebarCollapsed: collapsed }),
      toggleSidebar: () =>
        set({ sidebarCollapsed: !get().sidebarCollapsed }),
      setSoundMuted: (muted) => set({ soundMuted: muted }),
      toggleSoundMuted: () => set({ soundMuted: !get().soundMuted }),
    }),
    {
      name: "qruchi-admin-preferences-v1",
      storage: createJSONStorage(() => localStorage),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
      partialize: (state) => ({
        theme: state.theme,
        sidebarCollapsed: state.sidebarCollapsed,
        soundMuted: state.soundMuted,
      }),
    }
  )
);
