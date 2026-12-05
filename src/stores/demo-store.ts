"use client";

import { create } from "zustand";
import { useMenuStore } from "@/stores/menu-store";
import { useOrdersStore } from "@/stores/orders-store";
import { useRestaurantStore } from "@/stores/restaurant-store";
import { useNotificationStore } from "@/stores/notification-store";

interface DemoStoreState {
  demoPanelOpen: boolean;
  lastResetAtIso: string | null;
  setDemoPanelOpen: (open: boolean) => void;
  toggleDemoPanel: () => void;
  resetAllDemoData: () => void;
}

export const useDemoStore = create<DemoStoreState>((set) => ({
  demoPanelOpen: false,
  lastResetAtIso: null,
  setDemoPanelOpen: (open) => set({ demoPanelOpen: open }),
  toggleDemoPanel: () =>
    set((state) => ({ demoPanelOpen: !state.demoPanelOpen })),
  resetAllDemoData: () => {
    useMenuStore.getState().resetMenuData();
    useOrdersStore.getState().resetOrdersData();
    useRestaurantStore.getState().resetRestaurants();
    useNotificationStore.getState().resetNotifications();
    useNotificationStore.getState().pushToast({
      title: "Demo data reset",
      description: "All mock orders, menu items, and categories restored.",
      tone: "info",
    });
    set({ lastResetAtIso: new Date().toISOString() });
  },
}));
