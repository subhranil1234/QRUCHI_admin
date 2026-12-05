"use client";

import { useState } from "react";
import { Info, Plus, SlidersHorizontal, X } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import type { MenuCategory, MenuItem, Restaurant } from "@/types";
import { formatMinorPrice } from "@/lib/currency";
import { DishImage } from "@/components/ui/DishImage";
import { DietaryBadge } from "@/components/ui/DietaryBadge";
import { PromoBadge } from "@/components/ui/PromoBadge";
import { BlobLayers } from "@/components/ui/BlobButton";
import { QruchiLogo } from "@/components/branding/QruchiLogo";
import { cn } from "@/lib/cn";

export function CustomerMenuPreviewModal({
  open,
  onClose,
  restaurant,
  categories,
  items,
}: {
  open: boolean;
  onClose: () => void;
  restaurant: Restaurant;
  categories: MenuCategory[];
  items: MenuItem[];
}) {
  const prefersReduced = useReducedMotion();
  const [selectedCatId, setSelectedCatId] = useState<string>("all");
  const [inspectedDish, setInspectedDish] = useState<MenuItem | null>(null);

  const visibleCategories = categories
    .filter((c) => c.restaurantId === restaurant.id && !c.isArchived)
    .sort((a, b) => a.sortOrder - b.sortOrder);

  const activeItems = items.filter(
    (i) =>
      i.restaurantId === restaurant.id &&
      !i.isArchived &&
      (selectedCatId === "all" || i.categoryId === selectedCatId)
  );

  return (
    <AnimatePresence>
      {open && (
        <div className="no-print fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-6">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/55 backdrop-blur-[1px]"
          />

          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Customer Menu Preview"
            initial={
              prefersReduced ? { opacity: 1 } : { opacity: 0, scale: 0.97, y: 12 }
            }
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={
              prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.97, y: 12 }
            }
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 flex h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-[28px] border border-[var(--qruchi-border)] bg-[var(--qruchi-bg)] shadow-2xl"
          >
            {/* Preview Top Bar */}
            <div className="flex items-center justify-between gap-3 border-b border-[var(--qruchi-border)] bg-[#062D1C] px-5 py-3.5 text-[#FAF6EF]">
              <div className="flex items-center gap-3 min-w-0">
                <QruchiLogo size="sm" animated={false} />
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h2 className="truncate font-display text-base sm:text-lg font-bold">
                      {restaurant.name} — Customer Menu Preview
                    </h2>
                    <span className="rounded-full bg-[#FF9500] px-2 py-0.5 text-[10px] font-extrabold text-[#062D1C]">
                      Local Preview
                    </span>
                  </div>
                  <p className="truncate text-[11px] text-[#B8C9BD]">
                    Reflects your local admin menu edits &amp; ON/OFF availability switches immediately
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close customer menu preview"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/10 text-[#FAF6EF] hover:bg-white/20 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Preview Notice */}
            <div className="flex items-center gap-2 border-b border-[var(--qruchi-border)] bg-[var(--qruchi-surface-accent)]/70 px-5 py-2 text-xs text-[var(--qruchi-badge-accent-text)]">
              <Info className="h-4 w-4 shrink-0 text-[#FF9500]" aria-hidden="true" />
              <span>
                Visual parity preview using local admin mock data. Does not deploy to the separate customer-facing application.
              </span>
            </div>

            {/* Category Pills */}
            <div className="border-b border-[var(--qruchi-border)] bg-[var(--qruchi-card)] px-4 py-3">
              <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
                <button
                  type="button"
                  onClick={() => setSelectedCatId("all")}
                  className={cn(
                    "shrink-0 rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors cursor-pointer",
                    selectedCatId === "all"
                      ? "bg-[#0B4D2E] text-white"
                      : "bg-[var(--qruchi-surface-secondary)] text-[var(--qruchi-text-primary)]"
                  )}
                >
                  All Categories ({items.filter((i) => i.restaurantId === restaurant.id && !i.isArchived).length})
                </button>
                {visibleCategories.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setSelectedCatId(cat.id)}
                    className={cn(
                      "shrink-0 rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors cursor-pointer",
                      selectedCatId === cat.id
                        ? "bg-[#0B4D2E] text-white"
                        : "bg-[var(--qruchi-surface-secondary)] text-[var(--qruchi-text-primary)]"
                    )}
                  >
                    {cat.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Customer Dish Cards Grid */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-5">
              {activeItems.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-[var(--qruchi-border)] p-10 text-center text-xs text-[var(--qruchi-text-secondary)]">
                  No active dishes in this category.
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
                  {activeItems.map((dish) => {
                    const promo = dish.isChefSpecial ? (
                      <PromoBadge variant="chef-special" />
                    ) : dish.isBestseller ? (
                      <PromoBadge variant="bestseller" />
                    ) : dish.offer ? (
                      <PromoBadge variant="offer" label={dish.offer.badgeText} />
                    ) : null;

                    return (
                      <article
                        key={dish.id}
                        onClick={() => setInspectedDish(dish)}
                        className={cn(
                          "group flex cursor-pointer gap-3.5 rounded-[20px] border border-[var(--qruchi-border)] bg-[var(--qruchi-card)] p-3.5 shadow-[var(--qruchi-shadow)] transition-all hover:shadow-[var(--qruchi-shadow-hover)]",
                          !dish.isAvailable && "opacity-75"
                        )}
                      >
                        <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-[16px] bg-[var(--qruchi-surface-secondary)]">
                          <DishImage
                            src={dish.imageUrl}
                            alt={dish.name}
                            sizes="96px"
                            className={cn(!dish.isAvailable && "grayscale-[45%]")}
                          />
                          {!dish.isAvailable && (
                            <div className="absolute inset-0 flex items-center justify-center bg-black/45 p-1 text-center">
                              <span className="rounded-full bg-white/95 px-2 py-0.5 text-[10px] font-bold text-[#18221C]">
                                Unavailable
                              </span>
                            </div>
                          )}
                        </div>

                        <div className="flex min-w-0 flex-1 flex-col justify-between">
                          <div>
                            <div className="flex items-center gap-1.5">
                              <DietaryBadge type={dish.dietary.type} compact />
                              <h3 className="truncate text-[15px] font-bold text-[var(--qruchi-text-primary)]">
                                {dish.name}
                              </h3>
                            </div>
                            {dish.bengaliName && (
                              <p className="font-bengali text-[11px] text-[var(--qruchi-text-secondary)]">
                                {dish.bengaliName}
                              </p>
                            )}
                            <p className="mt-0.5 line-clamp-2 text-xs text-[var(--qruchi-text-secondary)]">
                              {dish.shortDescription}
                            </p>
                          </div>

                          <div className="mt-2.5 flex items-center justify-between gap-2">
                            <div className="flex flex-wrap items-center gap-1.5">
                              {promo}
                              <span className="text-base font-extrabold text-[var(--qruchi-price)]">
                                {formatMinorPrice(
                                  dish.priceMinor,
                                  restaurant.currency
                                )}
                              </span>
                              {dish.originalPriceMinor &&
                                dish.originalPriceMinor > dish.priceMinor && (
                                  <span className="text-[11px] line-through text-[var(--qruchi-text-secondary)]">
                                    {formatMinorPrice(
                                      dish.originalPriceMinor,
                                      restaurant.currency
                                    )}
                                  </span>
                                )}
                              {dish.customisationGroups.length > 0 &&
                                dish.isAvailable && (
                                  <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-[var(--qruchi-text-secondary)]">
                                    <SlidersHorizontal className="h-3 w-3" />
                                    Customisable
                                  </span>
                                )}
                            </div>

                            {dish.isAvailable ? (
                              <span className="blob-btn blob-btn--primary inline-flex h-9 w-9 items-center justify-center rounded-xl text-white">
                                <span className="blob-btn__content">
                                  <Plus className="h-4 w-4" aria-hidden="true" />
                                </span>
                                <BlobLayers />
                              </span>
                            ) : (
                              <span className="rounded-xl border border-[var(--qruchi-border)] bg-[var(--qruchi-surface-secondary)] px-2.5 py-1 text-[11px] font-bold text-[var(--qruchi-text-secondary)]">
                                Sold Out
                              </span>
                            )}
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Customisation Inspector Strip when a dish card is clicked */}
            {inspectedDish && (
              <div className="border-t border-[var(--qruchi-border)] bg-[var(--qruchi-card)] px-5 py-3.5">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[var(--qruchi-price)]">
                      Inspecting Customisations: {inspectedDish.name}
                    </p>
                    {inspectedDish.customisationGroups.length === 0 ? (
                      <p className="text-[11px] text-[var(--qruchi-text-secondary)]">
                        No customisation groups configured for this dish.
                      </p>
                    ) : (
                      <p className="mt-0.5 text-[11px] text-[var(--qruchi-text-secondary)]">
                        {inspectedDish.customisationGroups
                          .map(
                            (g) =>
                              `${g.title} (${g.required ? "Required" : "Optional"}, ${g.options.length} options)`
                          )
                          .join(" • ")}
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => setInspectedDish(null)}
                    className="text-xs font-bold text-[var(--qruchi-text-secondary)] hover:text-[var(--qruchi-text-primary)] cursor-pointer"
                  >
                    Dismiss
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
