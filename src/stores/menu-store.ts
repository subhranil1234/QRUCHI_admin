"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { MenuCategory, MenuItem } from "@/types";
import { MOCK_CATEGORIES } from "@/data/mock-categories";
import { MOCK_MENU_ITEMS } from "@/data/mock-menu";
import { slugifyText } from "@/lib/menu-utils";

interface MenuStoreState {
  categories: MenuCategory[];
  items: MenuItem[];
  hasHydrated: boolean;
  setHasHydrated: (hydrated: boolean) => void;
  toggleDishAvailability: (dishId: string) => boolean | null;
  addDish: (
    dishInput: Omit<MenuItem, "id"> & { id?: string }
  ) => MenuItem;
  updateDish: (dishId: string, updates: Partial<MenuItem>) => void;
  archiveDish: (dishId: string) => void;
  restoreDish: (dishId: string) => void;
  addCategory: (
    catInput: Omit<MenuCategory, "id" | "slug" | "sortOrder"> & {
      slug?: string;
    }
  ) => MenuCategory;
  updateCategory: (
    categoryId: string,
    updates: Partial<MenuCategory>
  ) => void;
  reorderCategory: (
    restaurantId: string,
    categoryId: string,
    direction: "up" | "down"
  ) => void;
  archiveCategory: (
    categoryId: string,
    options?: { reassignToCategoryId?: string }
  ) => { reassignedCount: number };
  resetMenuData: () => void;
}

export const useMenuStore = create<MenuStoreState>()(
  persist(
    (set, get) => ({
      categories: MOCK_CATEGORIES,
      items: MOCK_MENU_ITEMS,
      hasHydrated: false,
      setHasHydrated: (hydrated) => set({ hasHydrated: hydrated }),

      toggleDishAvailability: (dishId) => {
        let nextVal: boolean | null = null;
        set((state) => ({
          items: state.items.map((item) => {
            if (item.id !== dishId) return item;
            nextVal = !item.isAvailable;
            return { ...item, isAvailable: nextVal };
          }),
        }));
        return nextVal;
      },

      addDish: (dishInput) => {
        const newDish: MenuItem = {
          ...dishInput,
          id:
            dishInput.id ??
            `dish-${slugifyText(dishInput.name) || "item"}-${Date.now().toString(36)}`,
          isArchived: false,
        };
        set((state) => ({
          items: [newDish, ...state.items],
        }));
        return newDish;
      },

      updateDish: (dishId, updates) => {
        set((state) => ({
          items: state.items.map((item) =>
            item.id === dishId ? { ...item, ...updates } : item
          ),
        }));
      },

      archiveDish: (dishId) => {
        set((state) => ({
          items: state.items.map((item) =>
            item.id === dishId
              ? { ...item, isArchived: true, isAvailable: false }
              : item
          ),
        }));
      },

      restoreDish: (dishId) => {
        set((state) => ({
          items: state.items.map((item) =>
            item.id === dishId ? { ...item, isArchived: false } : item
          ),
        }));
      },

      addCategory: (catInput) => {
        const existingForRestaurant = get().categories.filter(
          (c) => c.restaurantId === catInput.restaurantId
        );
        const maxOrder = existingForRestaurant.reduce(
          (max, c) => Math.max(max, c.sortOrder),
          0
        );
        const newCat: MenuCategory = {
          ...catInput,
          id: `cat-${slugifyText(catInput.name) || "group"}-${Date.now().toString(36)}`,
          slug: catInput.slug || slugifyText(catInput.name) || "category",
          sortOrder: maxOrder + 1,
          isArchived: false,
        };
        set((state) => ({
          categories: [...state.categories, newCat],
        }));
        return newCat;
      },

      updateCategory: (categoryId, updates) => {
        set((state) => ({
          categories: state.categories.map((cat) =>
            cat.id === categoryId
              ? {
                  ...cat,
                  ...updates,
                  slug: updates.name ? slugifyText(updates.name) : cat.slug,
                }
              : cat
          ),
        }));
      },

      reorderCategory: (restaurantId, categoryId, direction) => {
        set((state) => {
          const active = state.categories
            .filter((c) => c.restaurantId === restaurantId && !c.isArchived)
            .sort((a, b) => a.sortOrder - b.sortOrder);
          const idx = active.findIndex((c) => c.id === categoryId);
          if (idx === -1) return state;
          const targetIdx = direction === "up" ? idx - 1 : idx + 1;
          if (targetIdx < 0 || targetIdx >= active.length) return state;

          const reordered = [...active];
          const [moved] = reordered.splice(idx, 1);
          reordered.splice(targetIdx, 0, moved);

          const orderMap = new Map(
            reordered.map((cat, i) => [cat.id, i + 1])
          );

          return {
            categories: state.categories.map((c) =>
              orderMap.has(c.id)
                ? { ...c, sortOrder: orderMap.get(c.id)! }
                : c
            ),
          };
        });
      },

      archiveCategory: (categoryId, options) => {
        let reassignedCount = 0;
        set((state) => {
          const targetCatId = options?.reassignToCategoryId;
          const updatedItems = state.items.map((item) => {
            if (item.categoryId !== categoryId || item.isArchived) return item;
            if (targetCatId) {
              reassignedCount += 1;
              return { ...item, categoryId: targetCatId };
            }
            return item;
          });

          return {
            items: updatedItems,
            categories: state.categories.map((c) =>
              c.id === categoryId ? { ...c, isArchived: true } : c
            ),
          };
        });
        return { reassignedCount };
      },

      resetMenuData: () =>
        set({
          categories: MOCK_CATEGORIES,
          items: MOCK_MENU_ITEMS,
        }),
    }),
    {
      name: "qruchi-admin-menu-v1",
      storage: createJSONStorage(() => localStorage),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
      partialize: (state) => ({
        categories: state.categories,
        items: state.items,
      }),
    }
  )
);
