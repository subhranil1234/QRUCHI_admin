"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { OwnerProfile, PaymentQrConfig, Restaurant } from "@/types";
import { QRUCHI_BRAND } from "@/config/brand";
import { MOCK_RESTAURANTS } from "@/data/mock-restaurants";

const DEFAULT_OWNER: OwnerProfile = {
  name: "Anirban Chatterjee",
  role: "Owner • Kitchen & Ops",
  initials: "AC",
  email: "anirban@abccafe.example.com",
};

export function createDefaultPaymentQrConfig(
  restaurant?: Restaurant
): PaymentQrConfig {
  return {
    qrImageUrl: null,
    upiId:
      restaurant?.id === "rest-shantiniketan-tea"
        ? "shantiniketan.demo@okaxis"
        : "abccafe.demo@okaxis",
    payeeName: restaurant?.name ?? "ABC Café",
    paymentNote: "QRUCHI Order Payment",
    isEnabled: true,
    isDemoGenerated: false,
  };
}

const INITIAL_PAYMENT_QR_BY_RESTAURANT: Record<string, PaymentQrConfig> =
  Object.fromEntries(
    MOCK_RESTAURANTS.map((r) => [r.id, createDefaultPaymentQrConfig(r)])
  );

interface RestaurantStoreState {
  restaurants: Restaurant[];
  activeRestaurantId: string;
  ownerProfile: OwnerProfile;
  paymentQrByRestaurant: Record<string, PaymentQrConfig>;
  hasHydrated: boolean;
  setHasHydrated: (hydrated: boolean) => void;
  setActiveRestaurantId: (restaurantId: string) => void;
  updatePaymentQr: (
    restaurantId: string,
    patch: Partial<PaymentQrConfig>
  ) => void;
  resetRestaurants: () => void;
}

export const useRestaurantStore = create<RestaurantStoreState>()(
  persist(
    (set) => ({
      restaurants: MOCK_RESTAURANTS,
      activeRestaurantId: QRUCHI_BRAND.defaultRestaurantId,
      ownerProfile: DEFAULT_OWNER,
      paymentQrByRestaurant: INITIAL_PAYMENT_QR_BY_RESTAURANT,
      hasHydrated: false,
      setHasHydrated: (hydrated) => set({ hasHydrated: hydrated }),
      setActiveRestaurantId: (restaurantId) =>
        set({ activeRestaurantId: restaurantId }),
      updatePaymentQr: (restaurantId, patch) =>
        set((state) => {
          const restaurant = state.restaurants.find(
            (r) => r.id === restaurantId
          );
          const current =
            state.paymentQrByRestaurant[restaurantId] ??
            createDefaultPaymentQrConfig(restaurant);
          return {
            paymentQrByRestaurant: {
              ...state.paymentQrByRestaurant,
              [restaurantId]: {
                ...current,
                ...patch,
                updatedAtIso: new Date().toISOString(),
              },
            },
          };
        }),
      resetRestaurants: () =>
        set({
          restaurants: MOCK_RESTAURANTS,
          activeRestaurantId: QRUCHI_BRAND.defaultRestaurantId,
          ownerProfile: DEFAULT_OWNER,
          paymentQrByRestaurant: INITIAL_PAYMENT_QR_BY_RESTAURANT,
        }),
    }),
    {
      name: "qruchi-admin-restaurant-v1",
      storage: createJSONStorage(() => localStorage),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
      partialize: (state) => ({
        activeRestaurantId: state.activeRestaurantId,
        paymentQrByRestaurant: state.paymentQrByRestaurant,
      }),
    }
  )
);
