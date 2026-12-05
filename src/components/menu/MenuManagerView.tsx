"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Archive,
  Eye,
  FolderKanban,
  LayoutGrid,
  List,
  Pencil,
  PlusCircle,
  RotateCcw,
  Search,
} from "lucide-react";
import type { DietaryType, MenuItem } from "@/types";
import { useRestaurantStore } from "@/stores/restaurant-store";
import { useMenuStore } from "@/stores/menu-store";
import { useNotificationStore } from "@/stores/notification-store";
import { formatMinorPrice } from "@/lib/currency";
import { FadeUp } from "@/components/animations/MotionPrimitives";
import { BlobButton, BlobLink } from "@/components/ui/BlobButton";
import { DishImage } from "@/components/ui/DishImage";
import { DietaryBadge } from "@/components/ui/DietaryBadge";
import { PromoBadge } from "@/components/ui/PromoBadge";
import { AvailabilitySwitch } from "@/components/ui/AvailabilitySwitch";
import { ArchiveDishModal } from "@/components/menu/ArchiveDishModal";
import { CustomerMenuPreviewModal } from "@/components/menu/CustomerMenuPreviewModal";
import { cn } from "@/lib/cn";

export function MenuManagerView() {
  const restaurants = useRestaurantStore((s) => s.restaurants);
  const activeRestaurantId = useRestaurantStore((s) => s.activeRestaurantId);
  const activeRestaurant =
    restaurants.find((r) => r.id === activeRestaurantId) ?? restaurants[0];

  const categories = useMenuStore((s) => s.categories);
  const items = useMenuStore((s) => s.items);
  const toggleDishAvailability = useMenuStore(
    (s) => s.toggleDishAvailability
  );
  const archiveDish = useMenuStore((s) => s.archiveDish);
  const restoreDish = useMenuStore((s) => s.restoreDish);
  const pushToast = useNotificationStore((s) => s.pushToast);

  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [availabilityFilter, setAvailabilityFilter] = useState<
    "all" | "available" | "unavailable" | "archived"
  >("all");
  const [dietaryFilter, setDietaryFilter] = useState<"all" | DietaryType>("all");
  const [viewMode, setViewMode] = useState<"cards" | "table">("cards");

  const [archiveTarget, setArchiveTarget] = useState<MenuItem | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);

  const restaurantCategories = useMemo(
    () =>
      categories
        .filter((c) => c.restaurantId === activeRestaurant.id && !c.isArchived)
        .sort((a, b) => a.sortOrder - b.sortOrder),
    [categories, activeRestaurant.id]
  );

  const categoryMap = useMemo(
    () => new Map(categories.map((c) => [c.id, c])),
    [categories]
  );

  const restaurantDishes = useMemo(
    () => items.filter((i) => i.restaurantId === activeRestaurant.id),
    [items, activeRestaurant.id]
  );

  const activeDishes = useMemo(
    () => restaurantDishes.filter((i) => !i.isArchived),
    [restaurantDishes]
  );

  const stats = useMemo(
    () => ({
      total: activeDishes.length,
      available: activeDishes.filter((d) => d.isAvailable).length,
      outOfStock: activeDishes.filter((d) => !d.isAvailable).length,
      categories: restaurantCategories.length,
    }),
    [activeDishes, restaurantCategories.length]
  );

  const filteredDishes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return restaurantDishes.filter((dish) => {
      if (availabilityFilter === "archived") {
        if (!dish.isArchived) return false;
      } else {
        if (dish.isArchived) return false;
        if (availabilityFilter === "available" && !dish.isAvailable)
          return false;
        if (availabilityFilter === "unavailable" && dish.isAvailable)
          return false;
      }

      if (categoryFilter !== "all" && dish.categoryId !== categoryFilter) {
        return false;
      }

      if (dietaryFilter !== "all" && dish.dietary.type !== dietaryFilter) {
        return false;
      }

      if (q) {
        const catName = categoryMap.get(dish.categoryId)?.name ?? "";
        const haystack = [
          dish.name,
          dish.bengaliName ?? "",
          dish.shortDescription,
          catName,
          ...dish.tags,
        ]
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }

      return true;
    });
  }, [
    restaurantDishes,
    availabilityFilter,
    categoryFilter,
    dietaryFilter,
    searchQuery,
    categoryMap,
  ]);

  const handleToggleAvailability = (dish: MenuItem) => {
    const next = toggleDishAvailability(dish.id);
    if (next === null) return;
    pushToast({
      title: `${dish.name} marked ${next ? "Available (ON)" : "Out of Stock (OFF)"}`,
      description: next
        ? "Visible as orderable in customer menu preview."
        : "Kept on menu with Out of Stock badge.",
      tone: next ? "success" : "warning",
      durationMs: 2600,
    });
  };

  const handleConfirmArchive = (dishId: string) => {
    const target = restaurantDishes.find((d) => d.id === dishId);
    archiveDish(dishId);
    if (target) {
      pushToast({
        title: `Archived "${target.name}"`,
        description: "Hidden from active menu while historical orders remain intact.",
        tone: "info",
      });
    }
  };

  const handleRestore = (dish: MenuItem) => {
    restoreDish(dish.id);
    pushToast({
      title: `Restored "${dish.name}"`,
      description: "Dish returned to active menu (toggle ON when ready to serve).",
      tone: "success",
    });
  };

  return (
    <div className="space-y-5">
      {/* C1. MENU OVERVIEW STATS + ACTIONS */}
      <FadeUp>
        <section className="rounded-[24px] border border-[var(--qruchi-border)] bg-[var(--qruchi-card)] p-4 sm:p-6 shadow-[var(--qruchi-shadow)] space-y-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-[var(--qruchi-text-primary)]">
                Digital Menu Catalogue
              </h2>
              <p className="mt-0.5 text-xs text-[var(--qruchi-text-secondary)]">
                Flip dish availability ON/OFF instantly, edit pricing &amp; customisations, and preview the customer menu.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <BlobButton
                variant="card"
                onClick={() => setPreviewOpen(true)}
                className="h-10 rounded-xl px-4 text-xs sm:text-sm font-semibold"
              >
                <Eye className="h-4 w-4 text-[#FF9500]" aria-hidden="true" />
                <span>Customer Menu Preview</span>
              </BlobButton>

              <BlobLink
                href="/menu/categories"
                variant="secondary"
                className="h-10 rounded-xl px-4 text-xs sm:text-sm font-semibold"
              >
                <FolderKanban className="h-4 w-4" aria-hidden="true" />
                <span>Categories</span>
              </BlobLink>

              <BlobLink
                href="/menu/new"
                variant="primary"
                className="h-10 rounded-xl px-4 text-xs sm:text-sm font-semibold"
              >
                <PlusCircle className="h-4 w-4" aria-hidden="true" />
                <span>Add New Dish</span>
              </BlobLink>
            </div>
          </div>

          {/* Summary KPI Strip */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-2xl border border-[var(--qruchi-border)] bg-[var(--qruchi-bg)] p-3.5">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--qruchi-text-secondary)]">
                Total Dishes
              </span>
              <p className="mt-1 text-2xl font-extrabold text-[var(--qruchi-text-primary)]">
                {stats.total}
              </p>
            </div>
            <div className="rounded-2xl border border-[#218653]/25 bg-[#E5EFE7]/70 p-3.5 dark:bg-[#163325]">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#218653] dark:text-[#6EE7A8]">
                Available (ON)
              </span>
              <p className="mt-1 text-2xl font-extrabold text-[#0B4D2E] dark:text-[#6EE7A8]">
                {stats.available}
              </p>
            </div>
            <div className="rounded-2xl border border-[#D97706]/25 bg-[#FFF0D6]/70 p-3.5 dark:bg-[#382811]">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#B45309] dark:text-[#FBBF24]">
                Out of Stock (OFF)
              </span>
              <p className="mt-1 text-2xl font-extrabold text-[#8C4E00] dark:text-[#FFB84D]">
                {stats.outOfStock}
              </p>
            </div>
            <div className="rounded-2xl border border-[var(--qruchi-border)] bg-[var(--qruchi-bg)] p-3.5">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--qruchi-text-secondary)]">
                Categories
              </span>
              <p className="mt-1 text-2xl font-extrabold text-[var(--qruchi-text-primary)]">
                {stats.categories}
              </p>
            </div>
          </div>

          {/* Search & Filters */}
          <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-1 flex-wrap items-center gap-2">
              <div className="relative flex-1 min-w-[200px] max-w-xs">
                <Search
                  className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--qruchi-text-secondary)]"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search dish, Bengali name, tags..."
                  aria-label="Search menu items"
                  className="h-10 w-full rounded-xl border border-[var(--qruchi-border)] bg-[var(--qruchi-input)] pr-3 pl-9 text-xs font-medium"
                />
              </div>

              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                aria-label="Filter by category"
                className="h-10 rounded-xl border border-[var(--qruchi-border)] bg-[var(--qruchi-input)] px-3 text-xs font-semibold"
              >
                <option value="all">All Categories</option>
                {restaurantCategories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>

              <select
                value={availabilityFilter}
                onChange={(e) =>
                  setAvailabilityFilter(
                    e.target.value as typeof availabilityFilter
                  )
                }
                aria-label="Filter by availability"
                className="h-10 rounded-xl border border-[var(--qruchi-border)] bg-[var(--qruchi-input)] px-3 text-xs font-semibold"
              >
                <option value="all">All Active Dishes</option>
                <option value="available">Available Only (ON)</option>
                <option value="unavailable">Out of Stock (OFF)</option>
                <option value="archived">Archived Dishes</option>
              </select>

              <select
                value={dietaryFilter}
                onChange={(e) =>
                  setDietaryFilter(e.target.value as typeof dietaryFilter)
                }
                aria-label="Filter by dietary type"
                className="h-10 rounded-xl border border-[var(--qruchi-border)] bg-[var(--qruchi-input)] px-3 text-xs font-semibold"
              >
                <option value="all">All Dietary</option>
                <option value="veg">Veg</option>
                <option value="vegan">Vegan</option>
                <option value="non-veg">Non-Veg</option>
                <option value="egg">Contains Egg</option>
              </select>
            </div>

            <div
              role="group"
              aria-label="Menu view mode"
              className="inline-flex self-end rounded-xl border border-[var(--qruchi-border)] bg-[var(--qruchi-bg)] p-1"
            >
              <button
                type="button"
                onClick={() => setViewMode("cards")}
                aria-label="Card grid view"
                aria-pressed={viewMode === "cards"}
                className={cn(
                  "inline-flex h-8 w-8 items-center justify-center rounded-lg cursor-pointer",
                  viewMode === "cards"
                    ? "bg-[#0B4D2E] text-[#FAF6EF]"
                    : "text-[var(--qruchi-text-secondary)]"
                )}
              >
                <LayoutGrid className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode("table")}
                aria-label="Table list view"
                aria-pressed={viewMode === "table"}
                className={cn(
                  "inline-flex h-8 w-8 items-center justify-center rounded-lg cursor-pointer",
                  viewMode === "table"
                    ? "bg-[#0B4D2E] text-[#FAF6EF]"
                    : "text-[var(--qruchi-text-secondary)]"
                )}
              >
                <List className="h-4 w-4" />
              </button>
            </div>
          </div>
        </section>
      </FadeUp>

      {/* C2 & C3. DISH PRESENTATION */}
      {filteredDishes.length === 0 ? (
        <div className="rounded-[24px] border border-dashed border-[var(--qruchi-border)] bg-[var(--qruchi-card)] p-10 text-center">
          <p className="font-display text-lg font-bold text-[var(--qruchi-text-primary)]">
            No dishes match these filters
          </p>
          <p className="mt-1 text-xs text-[var(--qruchi-text-secondary)]">
            Adjust search or filters, or add a new dish to your menu.
          </p>
        </div>
      ) : viewMode === "cards" ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filteredDishes.map((dish) => {
            const cat = categoryMap.get(dish.categoryId);
            return (
              <article
                key={dish.id}
                className={cn(
                  "flex flex-col justify-between rounded-[24px] border border-[var(--qruchi-border)] bg-[var(--qruchi-card)] p-4 shadow-[var(--qruchi-shadow)] transition-all duration-200 hover:shadow-[var(--qruchi-shadow-hover)]",
                  !dish.isAvailable && "bg-[var(--qruchi-card)]/85"
                )}
              >
                <div className="flex gap-3.5">
                  <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-[18px] bg-[var(--qruchi-surface-secondary)]">
                    <DishImage
                      src={dish.imageUrl}
                      alt={dish.name}
                      sizes="96px"
                      className={cn(
                        "transition-all duration-300",
                        !dish.isAvailable && "grayscale-[65%] opacity-75"
                      )}
                    />
                    {!dish.isAvailable && (
                      <div className="absolute inset-0 flex items-center justify-center bg-black/45 p-1 text-center">
                        <span className="rounded-full bg-white/95 px-2 py-0.5 text-[10px] font-extrabold text-[#18221C]">
                          Out of Stock
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <DietaryBadge type={dish.dietary.type} compact />
                      <span className="rounded-full bg-[var(--qruchi-bg)] px-2 py-0.5 text-[10px] font-bold text-[var(--qruchi-text-secondary)]">
                        {cat?.name ?? "Menu"}
                      </span>
                    </div>

                    <h3 className="truncate text-base font-bold text-[var(--qruchi-text-primary)]">
                      {dish.name}
                    </h3>

                    {dish.bengaliName && (
                      <p className="font-bengali truncate text-xs text-[var(--qruchi-text-secondary)]">
                        {dish.bengaliName}
                      </p>
                    )}

                    <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                      <span className="text-base font-extrabold text-[var(--qruchi-price)]">
                        {formatMinorPrice(
                          dish.priceMinor,
                          activeRestaurant.currency
                        )}
                      </span>
                      {dish.isBestseller && <PromoBadge variant="bestseller" />}
                      {dish.isChefSpecial && (
                        <PromoBadge variant="chef-special" />
                      )}
                      {dish.isFeatured &&
                        !dish.isBestseller &&
                        !dish.isChefSpecial && (
                          <span className="rounded-full bg-[var(--qruchi-surface-secondary)] px-2 py-0.5 text-[10px] font-bold text-[var(--qruchi-price)]">
                            Featured
                          </span>
                        )}
                    </div>
                  </div>
                </div>

                {/* Bottom Controls */}
                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--qruchi-border)]/80 pt-3">
                  {dish.isArchived ? (
                    <span className="rounded-full bg-slate-200 px-2.5 py-1 text-[11px] font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                      Archived
                    </span>
                  ) : (
                    <AvailabilitySwitch
                      size="sm"
                      checked={dish.isAvailable}
                      onChange={() => handleToggleAvailability(dish)}
                      label={`Toggle availability for ${dish.name}`}
                    />
                  )}

                  <div className="flex items-center gap-1.5">
                    <Link
                      href={`/menu/${dish.id}/edit`}
                      aria-label={`Edit ${dish.name}`}
                      className="inline-flex h-9 items-center gap-1 rounded-xl border border-[var(--qruchi-border)] bg-[var(--qruchi-bg)] px-3 text-xs font-bold text-[var(--qruchi-text-primary)] hover:bg-[var(--qruchi-surface-secondary)]"
                    >
                      <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Edit</span>
                    </Link>

                    {dish.isArchived ? (
                      <button
                        type="button"
                        onClick={() => handleRestore(dish)}
                        className="inline-flex h-9 items-center gap-1 rounded-xl bg-[#0B4D2E] px-3 text-xs font-bold text-white cursor-pointer"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        <span>Restore</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setArchiveTarget(dish)}
                        aria-label={`Archive ${dish.name}`}
                        title="Archive dish"
                        className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--qruchi-border)] bg-[var(--qruchi-bg)] text-[var(--qruchi-text-secondary)] hover:border-[#D97706]/40 hover:text-[#D97706] cursor-pointer"
                      >
                        <Archive className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="overflow-hidden rounded-[24px] border border-[var(--qruchi-border)] bg-[var(--qruchi-card)] shadow-[var(--qruchi-shadow)]">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[var(--qruchi-border)] bg-[var(--qruchi-bg)] text-[11px] font-bold uppercase tracking-wider text-[var(--qruchi-text-secondary)]">
                  <th className="px-4 py-3">Dish</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Dietary</th>
                  <th className="px-4 py-3">Price</th>
                  <th className="px-4 py-3">Availability</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--qruchi-border)]/70">
                {filteredDishes.map((dish) => {
                  const cat = categoryMap.get(dish.categoryId);
                  return (
                    <tr
                      key={dish.id}
                      className="transition-colors hover:bg-[var(--qruchi-bg)]/60"
                    >
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-xl bg-[var(--qruchi-surface-secondary)]">
                            <DishImage
                              src={dish.imageUrl}
                              alt={dish.name}
                              sizes="44px"
                              className={cn(!dish.isAvailable && "grayscale-[60%] opacity-75")}
                            />
                          </div>
                          <div className="min-w-0">
                            <p className="font-bold text-[var(--qruchi-text-primary)]">
                              {dish.name}
                            </p>
                            {dish.bengaliName && (
                              <p className="font-bengali text-[11px] text-[var(--qruchi-text-secondary)]">
                                {dish.bengaliName}
                              </p>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-xs font-semibold text-[var(--qruchi-text-secondary)]">
                        {cat?.name ?? "Menu"}
                      </td>
                      <td className="px-4 py-3">
                        <DietaryBadge type={dish.dietary.type} />
                      </td>
                      <td className="px-4 py-3 font-extrabold text-[var(--qruchi-price)]">
                        {formatMinorPrice(
                          dish.priceMinor,
                          activeRestaurant.currency
                        )}
                      </td>
                      <td className="px-4 py-3">
                        {dish.isArchived ? (
                          <span className="text-xs font-bold text-slate-500">
                            Archived
                          </span>
                        ) : (
                          <AvailabilitySwitch
                            size="sm"
                            checked={dish.isAvailable}
                            onChange={() => handleToggleAvailability(dish)}
                            label={`Toggle availability for ${dish.name}`}
                          />
                        )}
                      </td>
                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <Link
                            href={`/menu/${dish.id}/edit`}
                            className="inline-flex h-8 items-center gap-1 rounded-lg border border-[var(--qruchi-border)] bg-[var(--qruchi-bg)] px-2.5 text-xs font-bold"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                            <span>Edit</span>
                          </Link>
                          {dish.isArchived ? (
                            <button
                              type="button"
                              onClick={() => handleRestore(dish)}
                              className="inline-flex h-8 items-center gap-1 rounded-lg bg-[#0B4D2E] px-2.5 text-xs font-bold text-white cursor-pointer"
                            >
                              Restore
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setArchiveTarget(dish)}
                              aria-label={`Archive ${dish.name}`}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--qruchi-border)] text-[var(--qruchi-text-secondary)] hover:text-[#D97706] cursor-pointer"
                            >
                              <Archive className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <ArchiveDishModal
        dish={archiveTarget}
        open={Boolean(archiveTarget)}
        onClose={() => setArchiveTarget(null)}
        onConfirmArchive={handleConfirmArchive}
      />

      <CustomerMenuPreviewModal
        open={previewOpen}
        onClose={() => setPreviewOpen(false)}
        restaurant={activeRestaurant}
        categories={categories}
        items={items}
      />
    </div>
  );
}
