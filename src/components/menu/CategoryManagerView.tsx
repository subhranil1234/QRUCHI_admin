"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  Archive,
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Pencil,
  Plus,
  X,
} from "lucide-react";
import type { MenuCategory } from "@/types";
import { useRestaurantStore } from "@/stores/restaurant-store";
import { useMenuStore } from "@/stores/menu-store";
import { useNotificationStore } from "@/stores/notification-store";
import { FadeUp } from "@/components/animations/MotionPrimitives";
import { BlobButton } from "@/components/ui/BlobButton";
import { DishImage } from "@/components/ui/DishImage";

const CATEGORY_IMAGE_PRESETS = [
  { label: "Starters", url: "/images/categories/starters.jpg" },
  { label: "Mains", url: "/images/categories/mains.jpg" },
  { label: "Beverages", url: "/images/categories/beverages.jpg" },
  { label: "Desserts", url: "/images/categories/desserts.jpg" },
  { label: "Bakery", url: "/images/categories/bakery.jpg" },
  { label: "Combos", url: "/images/categories/combos.jpg" },
];

export function CategoryManagerView() {
  const restaurants = useRestaurantStore((s) => s.restaurants);
  const activeRestaurantId = useRestaurantStore((s) => s.activeRestaurantId);
  const activeRestaurant =
    restaurants.find((r) => r.id === activeRestaurantId) ?? restaurants[0];

  const categories = useMenuStore((s) => s.categories);
  const items = useMenuStore((s) => s.items);
  const addCategory = useMenuStore((s) => s.addCategory);
  const updateCategory = useMenuStore((s) => s.updateCategory);
  const reorderCategory = useMenuStore((s) => s.reorderCategory);
  const archiveCategory = useMenuStore((s) => s.archiveCategory);
  const pushToast = useNotificationStore((s) => s.pushToast);

  const [newName, setNewName] = useState("");
  const [newBengali, setNewBengali] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const [newImage, setNewImage] = useState(CATEGORY_IMAGE_PRESETS[0].url);

  const [editingCat, setEditingCat] = useState<MenuCategory | null>(null);
  const [editName, setEditName] = useState("");
  const [editBengali, setEditBengali] = useState("");
  const [editDesc, setEditDesc] = useState("");
  const [editImage, setEditImage] = useState("");

  const [archiveTarget, setArchiveTarget] = useState<MenuCategory | null>(null);
  const [reassignToId, setReassignToId] = useState<string>("");

  const activeCategories = useMemo(
    () =>
      categories
        .filter((c) => c.restaurantId === activeRestaurant.id && !c.isArchived)
        .sort((a, b) => a.sortOrder - b.sortOrder),
    [categories, activeRestaurant.id]
  );

  const dishCountByCategory = useMemo(() => {
    const map = new Map<string, number>();
    for (const item of items) {
      if (item.restaurantId === activeRestaurant.id && !item.isArchived) {
        map.set(item.categoryId, (map.get(item.categoryId) ?? 0) + 1);
      }
    }
    return map;
  }, [items, activeRestaurant.id]);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    addCategory({
      restaurantId: activeRestaurant.id,
      name: newName.trim(),
      bengaliName: newBengali.trim() || undefined,
      description:
        newDesc.trim() || `Curated ${newName.trim()} dishes from our kitchen`,
      imageUrl: newImage,
    });
    pushToast({
      title: `Created category "${newName.trim()}"`,
      tone: "success",
    });
    setNewName("");
    setNewBengali("");
    setNewDesc("");
  };

  const openEditModal = (cat: MenuCategory) => {
    setEditingCat(cat);
    setEditName(cat.name);
    setEditBengali(cat.bengaliName ?? "");
    setEditDesc(cat.description);
    setEditImage(cat.imageUrl);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCat || !editName.trim()) return;
    updateCategory(editingCat.id, {
      name: editName.trim(),
      bengaliName: editBengali.trim() || undefined,
      description: editDesc.trim(),
      imageUrl: editImage,
    });
    pushToast({
      title: `Updated "${editName.trim()}"`,
      tone: "success",
    });
    setEditingCat(null);
  };

  const openArchiveModal = (cat: MenuCategory) => {
    setArchiveTarget(cat);
    const other = activeCategories.find((c) => c.id !== cat.id);
    setReassignToId(other?.id ?? "");
  };

  const handleConfirmArchive = () => {
    if (!archiveTarget) return;
    const count = dishCountByCategory.get(archiveTarget.id) ?? 0;
    if (count > 0 && !reassignToId) {
      pushToast({
        title: "Select a destination category",
        description:
          "Please reassign existing dishes before archiving this category.",
        tone: "warning",
      });
      return;
    }

    const res = archiveCategory(archiveTarget.id, {
      reassignToCategoryId: count > 0 ? reassignToId : undefined,
    });
    pushToast({
      title: `Archived "${archiveTarget.name}"`,
      description:
        res.reassignedCount > 0
          ? `${res.reassignedCount} dish(es) safely reassigned.`
          : "Category archived.",
      tone: "info",
    });
    setArchiveTarget(null);
  };

  return (
    <FadeUp className="mx-auto max-w-5xl space-y-6">
      <div className="flex items-center justify-between gap-3">
        <Link
          href="/menu"
          className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--qruchi-border)] bg-[var(--qruchi-card)] px-3.5 py-2 text-xs font-bold text-[var(--qruchi-text-primary)] hover:bg-[var(--qruchi-surface-secondary)]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Menu Manager</span>
        </Link>
      </div>

      {/* Create New Category */}
      <section className="rounded-[24px] border border-[var(--qruchi-border)] bg-[var(--qruchi-card)] p-5 shadow-[var(--qruchi-shadow)]">
        <h2 className="font-display text-xl font-bold text-[var(--qruchi-text-primary)]">
          Add Menu Category
        </h2>
        <form
          onSubmit={handleCreate}
          className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4"
        >
          <input
            type="text"
            required
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="Category Name *"
            aria-label="New category name"
            className="h-11 rounded-xl border border-[var(--qruchi-border)] bg-[var(--qruchi-input)] px-3.5 text-sm font-semibold"
          />
          <input
            type="text"
            value={newBengali}
            onChange={(e) => setNewBengali(e.target.value)}
            placeholder="Bengali Name (Optional)"
            aria-label="New category Bengali name"
            className="font-bengali h-11 rounded-xl border border-[var(--qruchi-border)] bg-[var(--qruchi-input)] px-3.5 text-sm"
          />
          <input
            type="text"
            value={newDesc}
            onChange={(e) => setNewDesc(e.target.value)}
            placeholder="Short Description"
            aria-label="New category description"
            className="h-11 rounded-xl border border-[var(--qruchi-border)] bg-[var(--qruchi-input)] px-3.5 text-sm"
          />
          <div className="flex gap-2">
            <select
              value={newImage}
              onChange={(e) => setNewImage(e.target.value)}
              aria-label="Select category cover image"
              className="h-11 flex-1 rounded-xl border border-[var(--qruchi-border)] bg-[var(--qruchi-input)] px-2.5 text-xs font-semibold"
            >
              {CATEGORY_IMAGE_PRESETS.map((img) => (
                <option key={img.url} value={img.url}>
                  {img.label}
                </option>
              ))}
            </select>
            <BlobButton
              type="submit"
              variant="primary"
              className="h-11 shrink-0 rounded-xl px-4 text-xs font-bold"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Add</span>
            </BlobButton>
          </div>
        </form>
      </section>

      {/* Existing Categories List */}
      <section className="rounded-[24px] border border-[var(--qruchi-border)] bg-[var(--qruchi-card)] p-5 shadow-[var(--qruchi-shadow)] space-y-4">
        <div>
          <h2 className="font-display text-xl font-bold text-[var(--qruchi-text-primary)]">
            Active Categories ({activeCategories.length})
          </h2>
          <p className="mt-0.5 text-xs text-[var(--qruchi-text-secondary)]">
            Reorder categories to control display sequence. Archiving a category with dishes requires safe reassignment.
          </p>
        </div>

        <ul className="space-y-3">
          {activeCategories.map((cat, idx) => {
            const dishCount = dishCountByCategory.get(cat.id) ?? 0;
            return (
              <li
                key={cat.id}
                className="flex flex-col gap-3 rounded-2xl border border-[var(--qruchi-border)] bg-[var(--qruchi-bg)] p-3.5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-[var(--qruchi-surface-secondary)]">
                    <DishImage
                      src={cat.imageUrl}
                      alt={cat.name}
                      sizes="56px"
                    />
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-[var(--qruchi-surface-secondary)] px-2 py-0.5 text-[10px] font-extrabold text-[var(--qruchi-price)]">
                        #{idx + 1}
                      </span>
                      <h3 className="text-sm sm:text-base font-bold text-[var(--qruchi-text-primary)]">
                        {cat.name}
                      </h3>
                      {cat.bengaliName && (
                        <span className="font-bengali text-xs text-[var(--qruchi-text-secondary)]">
                          {cat.bengaliName}
                        </span>
                      )}
                      <span className="rounded-full bg-[var(--qruchi-card)] px-2 py-0.5 text-[11px] font-semibold text-[var(--qruchi-text-secondary)] border border-[var(--qruchi-border)]">
                        {dishCount} {dishCount === 1 ? "dish" : "dishes"}
                      </span>
                    </div>
                    <p className="mt-0.5 truncate text-xs text-[var(--qruchi-text-secondary)]">
                      {cat.description}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 self-end sm:self-center shrink-0">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() =>
                      reorderCategory(activeRestaurant.id, cat.id, "up")
                    }
                    aria-label={`Move ${cat.name} up`}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--qruchi-border)] bg-[var(--qruchi-card)] text-[var(--qruchi-text-primary)] disabled:opacity-35 cursor-pointer"
                  >
                    <ArrowUp className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === activeCategories.length - 1}
                    onClick={() =>
                      reorderCategory(activeRestaurant.id, cat.id, "down")
                    }
                    aria-label={`Move ${cat.name} down`}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--qruchi-border)] bg-[var(--qruchi-card)] text-[var(--qruchi-text-primary)] disabled:opacity-35 cursor-pointer"
                  >
                    <ArrowDown className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => openEditModal(cat)}
                    aria-label={`Edit ${cat.name}`}
                    className="inline-flex h-9 items-center gap-1 rounded-xl border border-[var(--qruchi-border)] bg-[var(--qruchi-card)] px-3 text-xs font-bold cursor-pointer"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    disabled={activeCategories.length <= 1}
                    onClick={() => openArchiveModal(cat)}
                    aria-label={`Archive ${cat.name}`}
                    title={
                      activeCategories.length <= 1
                        ? "Cannot archive the last remaining category"
                        : "Archive category"
                    }
                    className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--qruchi-border)] bg-[var(--qruchi-card)] text-[var(--qruchi-text-secondary)] hover:text-[#D97706] disabled:opacity-35 cursor-pointer"
                  >
                    <Archive className="h-4 w-4" />
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      {/* Edit Category Modal */}
      {editingCat && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            onClick={() => setEditingCat(null)}
            className="fixed inset-0 bg-black/50"
          />
          <div
            role="dialog"
            aria-modal="true"
            className="relative z-10 w-full max-w-md rounded-[24px] border border-[var(--qruchi-border)] bg-[var(--qruchi-card)] p-5 shadow-2xl"
          >
            <div className="flex items-center justify-between pb-3 border-b border-[var(--qruchi-border)]">
              <h3 className="font-display text-lg font-bold">
                Edit Category
              </h3>
              <button
                type="button"
                onClick={() => setEditingCat(null)}
                className="inline-flex h-8 w-8 items-center justify-center rounded-xl hover:bg-[var(--qruchi-surface-secondary)] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleSaveEdit} className="mt-4 space-y-3.5">
              <label className="block space-y-1">
                <span className="text-xs font-bold">Name *</span>
                <input
                  type="text"
                  required
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="h-10 w-full rounded-xl border border-[var(--qruchi-border)] bg-[var(--qruchi-input)] px-3 text-sm font-semibold"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-xs font-bold">Bengali Name</span>
                <input
                  type="text"
                  value={editBengali}
                  onChange={(e) => setEditBengali(e.target.value)}
                  className="font-bengali h-10 w-full rounded-xl border border-[var(--qruchi-border)] bg-[var(--qruchi-input)] px-3 text-sm"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-xs font-bold">Description</span>
                <textarea
                  rows={2}
                  value={editDesc}
                  onChange={(e) => setEditDesc(e.target.value)}
                  className="w-full rounded-xl border border-[var(--qruchi-border)] bg-[var(--qruchi-input)] p-3 text-xs"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-xs font-bold">Category Image</span>
                <select
                  value={editImage}
                  onChange={(e) => setEditImage(e.target.value)}
                  className="h-10 w-full rounded-xl border border-[var(--qruchi-border)] bg-[var(--qruchi-input)] px-3 text-xs font-semibold"
                >
                  {CATEGORY_IMAGE_PRESETS.map((img) => (
                    <option key={img.url} value={img.url}>
                      {img.label}
                    </option>
                  ))}
                </select>
              </label>
              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingCat(null)}
                  className="flex-1 rounded-xl border border-[var(--qruchi-border)] py-2.5 text-xs font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <BlobButton
                  type="submit"
                  variant="primary"
                  className="flex-1 h-10 rounded-xl text-xs font-bold"
                >
                  Save Changes
                </BlobButton>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Archive Category Modal with Safe Dish Reassignment */}
      {archiveTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            onClick={() => setArchiveTarget(null)}
            className="fixed inset-0 bg-black/50"
          />
          <div
            role="dialog"
            aria-modal="true"
            className="relative z-10 w-full max-w-md rounded-[24px] border border-[var(--qruchi-border)] bg-[var(--qruchi-card)] p-5 shadow-2xl space-y-4"
          >
            <div className="flex items-start gap-3">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#D97706]" />
              <div>
                <h3 className="font-display text-lg font-bold">
                  Archive &ldquo;{archiveTarget.name}&rdquo;?
                </h3>
                <p className="mt-1 text-xs text-[var(--qruchi-text-secondary)]">
                  {(dishCountByCategory.get(archiveTarget.id) ?? 0) > 0
                    ? `This category currently contains ${dishCountByCategory.get(archiveTarget.id)} active dish(es). Dishes will NOT be deleted — choose where to move them first.`
                    : "This category contains no active dishes and can be safely archived."}
                </p>
              </div>
            </div>

            {(dishCountByCategory.get(archiveTarget.id) ?? 0) > 0 && (
              <label className="block space-y-1.5">
                <span className="text-xs font-bold">
                  Reassign dishes to:
                </span>
                <select
                  value={reassignToId}
                  onChange={(e) => setReassignToId(e.target.value)}
                  className="h-10 w-full rounded-xl border border-[var(--qruchi-border)] bg-[var(--qruchi-input)] px-3 text-xs font-semibold"
                >
                  {activeCategories
                    .filter((c) => c.id !== archiveTarget.id)
                    .map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                </select>
              </label>
            )}

            <div className="flex gap-2 pt-1">
              <button
                type="button"
                onClick={() => setArchiveTarget(null)}
                className="flex-1 rounded-xl border border-[var(--qruchi-border)] py-2.5 text-xs font-bold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmArchive}
                className="flex-1 rounded-xl bg-[#D97706] py-2.5 text-xs font-bold text-white cursor-pointer"
              >
                Archive Category
              </button>
            </div>
          </div>
        </div>
      )}
    </FadeUp>
  );
}
