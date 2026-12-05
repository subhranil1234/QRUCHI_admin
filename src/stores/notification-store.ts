"use client";

import { create } from "zustand";
import type { AdminNotification, AdminToast } from "@/types";

const INITIAL_NOTIFICATIONS: AdminNotification[] = [
  {
    id: "notif-1",
    title: "New Order • Token #142",
    description: "Table 04 placed a Dine-In order (Bangla Chicken Steak + 2 items).",
    createdAtIso: new Date(Date.now() - 3 * 60000).toISOString(),
    read: false,
    type: "incoming_order",
    orderId: "ord-1042",
  },
  {
    id: "notif-2",
    title: "New Order • Token #141",
    description: "Takeaway pickup order awaiting kitchen confirmation.",
    createdAtIso: new Date(Date.now() - 7 * 60000).toISOString(),
    read: false,
    type: "incoming_order",
    orderId: "ord-1041",
  },
  {
    id: "notif-3",
    title: "Payment Failed (Demo) • Token #135",
    description: "Table 05 UPI simulation failed. Order remains confirmed.",
    createdAtIso: new Date(Date.now() - 50 * 60000).toISOString(),
    read: false,
    type: "payment_failed",
    orderId: "ord-1035",
  },
  {
    id: "notif-4",
    title: "Paid Order • Token #134",
    description: "Table 03 settled bill in demo mode.",
    createdAtIso: new Date(Date.now() - 78 * 60000).toISOString(),
    read: true,
    type: "payment_paid",
    orderId: "ord-1034",
  },
];

interface NotificationStoreState {
  notifications: AdminNotification[];
  toasts: AdminToast[];
  addNotification: (
    notification: Omit<AdminNotification, "id" | "createdAtIso" | "read">
  ) => void;
  markRead: (id: string) => void;
  markAllRead: () => void;
  pushToast: (toast: Omit<AdminToast, "id">) => string;
  dismissToast: (id: string) => void;
  resetNotifications: () => void;
}

export const useNotificationStore = create<NotificationStoreState>((set) => ({
  notifications: INITIAL_NOTIFICATIONS,
  toasts: [],

  addNotification: (notification) => {
    const newItem: AdminNotification = {
      ...notification,
      id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      createdAtIso: new Date().toISOString(),
      read: false,
    };
    set((state) => ({
      notifications: [newItem, ...state.notifications].slice(0, 30),
    }));
  },

  markRead: (id) =>
    set((state) => ({
      notifications: state.notifications.map((n) =>
        n.id === id ? { ...n, read: true } : n
      ),
    })),

  markAllRead: () =>
    set((state) => ({
      notifications: state.notifications.map((n) => ({ ...n, read: true })),
    })),

  pushToast: (toast) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const newToast: AdminToast = {
      ...toast,
      id,
      durationMs: toast.durationMs ?? 4200,
    };
    set((state) => ({
      toasts: [...state.toasts.slice(-3), newToast],
    }));
    return id;
  },

  dismissToast: (id) =>
    set((state) => ({
      toasts: state.toasts.filter((t) => t.id !== id),
    })),

  resetNotifications: () =>
    set({
      notifications: INITIAL_NOTIFICATIONS,
      toasts: [],
    }),
}));
