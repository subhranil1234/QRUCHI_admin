"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  ImagePlus,
  Info,
  Save,
  Trash2,
} from "lucide-react";
import type {
  CustomisationGroup,
  DietaryType,
  MenuItem,
  SpiceLevel,
} from "@/types";
import { QRUCHI_BRAND } from "@/config/brand";
import { useMenuStore } from "@/stores/menu-store";
import { useRestaurantStore } from "@/stores/restaurant-store";
import { useNotificationStore } from "@/stores/notification-store";
import { FadeUp } from "@/components/animations/MotionPrimitives";
import { BlobButton } from "@/components/ui/BlobButton";
import { DishImage } from "@/components/ui/DishImage";
import { AvailabilitySwitch } from "@/components/ui/AvailabilitySwitch";
import { CustomisationGroupsEditor } from "@/components/menu/CustomisationGroupsEditor";

const PRESET_FOOD_IMAGES = [
  { label: "Bangla Chicken Steak", url: "/images/food/bangla-chicken-steak.jpg" },
  { label: "Kosha Mangsho Bowl", url: "/images/food/kosha-mangsho-bowl.jpg" },
  { label: "Herb Butter Fish", url: "/images/food/herb-butter-fish.jpg" },
  { label: "Crispy Chicken", url: "/images/food/crispy-chicken.jpg" },
  { label: "Paneer Veg Chop", url: "/images/food/paneer-vegetable-chop.jpg" },
  { label: "Creamy Alfredo Pasta", url: "/images/food/creamy-alfredo-pasta.jpg" },
  { label: "Cold Coffee", url: "/images/food/cold-coffee.jpg" },
  { label: "Gondhoraj Cooler", url: "/images/food/gondhoraj-cooler.jpg" },
  { label: "Mishti Doi Cheesecake", url: "/images/food/mishti-doi-cheesecake.jpg" },
  { label: "Chocolate Cake", url: "/images/food/chocolate-cake.jpg" },
  { label: "Butter Croissant", url: "/images/food/bakery-croissant.jpg" },
  { label: "Café Combo", url: "/images/food/cafe-combo.jpg" },
];

const MAX_FILE_BYTES = 2 * 1024 * 1024; // 2 MB for safe localStorage demo persistence
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];

export function DishEditorForm({
  existingDish,
}: {
  existingDish?: MenuItem;
}) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const restaurants = useRestaurantStore((s) => s.restaurants);
  const activeRestaurantId = useRestaurantStore((s) => s.activeRestaurantId);
  const activeRestaurant =
    restaurants.find((r) => r.id === activeRestaurantId) ?? restaurants[0];

  const categories = useMenuStore((s) => s.categories);
  const addDish = useMenuStore((s) => s.addDish);
  const updateDish = useMenuStore((s) => s.updateDish);
  const pushToast = useNotificationStore((s) => s.pushToast);

  const restaurantCategories = categories
    .filter(
      (c) =>
        c.restaurantId === (existingDish?.restaurantId ?? activeRestaurant.id) &&
        !c.isArchived
    )
    .sort((a, b) => a.sortOrder - b.sortOrder);

  const [name, setName] = useState(existingDish?.name ?? "");
  const [bengaliName, setBengaliName] = useState(
    existingDish?.bengaliName ?? ""
  );
  const [shortDescription, setShortDescription] = useState(
    existingDish?.shortDescription ?? ""
  );
  const [fullDescription, setFullDescription] = useState(
    existingDish?.fullDescription ?? ""
  );
  const [categoryId, setCategoryId] = useState(
    existingDish?.categoryId ?? restaurantCategories[0]?.id ?? ""
  );
  const [priceRupees, setPriceRupees] = useState(
    existingDish ? String(existingDish.priceMinor / 100) : "250"
  );
  const [originalPriceRupees, setOriginalPriceRupees] = useState(
    existingDish?.originalPriceMinor
      ? String(existingDish.originalPriceMinor / 100)
      : ""
  );
  const [imageUrl, setImageUrl] = useState(
    existingDish?.imageUrl ?? QRUCHI_BRAND.fallbackFoodImage
  );
  const [isLocalDemoImage, setIsLocalDemoImage] = useState(
    Boolean(existingDish?.isLocalDemoImage)
  );
  const [dietaryType, setDietaryType] = useState<DietaryType>(
    existingDish?.dietary.type ?? "veg"
  );
  const [spiceLevel, setSpiceLevel] = useState<SpiceLevel>(
    existingDish?.dietary.spiceLevel ?? "mild"
  );
  const [prepTime, setPrepTime] = useState(
    existingDish?.preparationTimeMinutes
      ? String(existingDish.preparationTimeMinutes)
      : "15"
  );
  const [isAvailable, setIsAvailable] = useState(
    existingDish ? existingDish.isAvailable : true
  );
  const [isFeatured, setIsFeatured] = useState(
    existingDish ? existingDish.isFeatured : false
  );
  const [isBestseller, setIsBestseller] = useState(
    existingDish ? existingDish.isBestseller : false
  );
  const [isChefSpecial, setIsChefSpecial] = useState(
    existingDish ? existingDish.isChefSpecial : false
  );
  const [tagsText, setTagsText] = useState(
    existingDish?.tags.join(", ") ?? ""
  );
  const [customisationGroups, setCustomisationGroups] = useState<
    CustomisationGroup[]
  >(existingDish?.customisationGroups ?? []);

  const [isDirty, setIsDirty] = useState(false);
  const [discardModalOpen, setDiscardModalOpen] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (!isDirty) return;
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [isDirty]);

  const markDirty = () => {
    if (!isDirty) setIsDirty(true);
  };

  const handleImageFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!ALLOWED_TYPES.includes(file.type)) {
      setErrors((prev) => ({
        ...prev,
        image: "Unsupported file type. Please choose JPG, PNG, or WebP.",
      }));
      return;
    }

    if (file.size > MAX_FILE_BYTES) {
      setErrors((prev) => ({
        ...prev,
        image: "Image file exceeds 2 MB limit for local browser demo storage.",
      }));
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setImageUrl(reader.result);
        setIsLocalDemoImage(true);
        markDirty();
        setErrors((prev) => {
          const next = { ...prev };
          delete next.image;
          return next;
        });
      }
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveImage = () => {
    setImageUrl(QRUCHI_BRAND.fallbackFoodImage);
    setIsLocalDemoImage(false);
    if (fileInputRef.current) fileInputRef.current.value = "";
    markDirty();
  };

  const validate = (): boolean => {
    const nextErrors: Record<string, string> = {};
    if (!name.trim()) nextErrors.name = "Dish name is required.";
    if (!shortDescription.trim())
      nextErrors.shortDescription = "Short description is required.";
    if (!categoryId) nextErrors.categoryId = "Please select a category.";

    const parsedPrice = Number(priceRupees);
    if (Number.isNaN(parsedPrice) || parsedPrice <= 0) {
      nextErrors.price = "Enter a valid positive price in ₹.";
    }

    if (originalPriceRupees.trim() !== "") {
      const parsedOrig = Number(originalPriceRupees);
      if (Number.isNaN(parsedOrig) || parsedOrig < 0) {
        nextErrors.originalPrice = "Original price cannot be negative.";
      }
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    const priceMinor = Math.round(Number(priceRupees) * 100);
    const originalPriceMinor = originalPriceRupees.trim()
      ? Math.round(Number(originalPriceRupees) * 100)
      : undefined;
    const prepNum = Math.max(1, Number(prepTime) || 15);
    const tags = tagsText
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);

    const payload = {
      restaurantId: existingDish?.restaurantId ?? activeRestaurant.id,
      categoryId,
      name: name.trim(),
      bengaliName: bengaliName.trim() || undefined,
      shortDescription: shortDescription.trim(),
      fullDescription:
        fullDescription.trim() || shortDescription.trim(),
      imageUrl: imageUrl || QRUCHI_BRAND.fallbackFoodImage,
      priceMinor,
      originalPriceMinor:
        originalPriceMinor && originalPriceMinor > priceMinor
          ? originalPriceMinor
          : undefined,
      isAvailable,
      dietary: {
        ...(existingDish?.dietary ?? {}),
        type: dietaryType,
        spiceLevel,
      },
      isFeatured,
      isBestseller,
      isChefSpecial,
      tags,
      customisationGroups,
      allowSpecialInstructions: true,
      preparationTimeMinutes: prepNum,
      isLocalDemoImage,
    };

    if (existingDish) {
      updateDish(existingDish.id, payload);
      pushToast({
        title: `Updated "${payload.name}"`,
        description: "Dish changes saved to local menu store.",
        tone: "success",
      });
    } else {
      addDish(payload);
      pushToast({
        title: `Added "${payload.name}"`,
        description: "New dish is live in your local Menu Manager & Preview.",
        tone: "success",
      });
    }

    setIsDirty(false);
    router.push("/menu");
  };

  const handleBack = () => {
    if (isDirty) {
      setDiscardModalOpen(true);
    } else {
      router.push("/menu");
    }
  };

  return (
    <FadeUp className="mx-auto max-w-4xl space-y-5">
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={handleBack}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--qruchi-border)] bg-[var(--qruchi-card)] px-3.5 py-2 text-xs font-bold text-[var(--qruchi-text-primary)] hover:bg-[var(--qruchi-surface-secondary)] cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Menu</span>
        </button>
        {isDirty && (
          <span className="rounded-full bg-[#FFF0D6] px-3 py-1 text-[11px] font-bold text-[#8C4E00] dark:bg-[#382811] dark:text-[#FFB84D]">
            Unsaved changes
          </span>
        )}
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-6 rounded-[26px] border border-[var(--qruchi-border)] bg-[var(--qruchi-card)] p-5 sm:p-7 shadow-[var(--qruchi-shadow)]"
      >
        <div className="border-b border-[var(--qruchi-border)] pb-4">
          <h2 className="font-display text-2xl font-bold text-[var(--qruchi-text-primary)]">
            {existingDish ? `Edit "${existingDish.name}"` : "Add New Dish"}
          </h2>
          <p className="mt-1 text-xs text-[var(--qruchi-text-secondary)]">
            Uses QRUCHI&apos;s `MenuItem` schema with integer minor currency units (`priceMinor`) for backend compatibility.
          </p>
        </div>

        {/* Basic Info */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <label className="block space-y-1.5">
            <span className="text-xs font-bold text-[var(--qruchi-text-primary)]">
              Dish Name *
            </span>
            <input
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                markDirty();
              }}
              placeholder="e.g., Gondhoraj Bhetki Fry"
              className="h-11 w-full rounded-xl border border-[var(--qruchi-border)] bg-[var(--qruchi-input)] px-3.5 text-sm font-semibold"
            />
            {errors.name && (
              <p className="text-xs font-semibold text-[#DC3545]">{errors.name}</p>
            )}
          </label>

          <label className="block space-y-1.5">
            <span className="text-xs font-bold text-[var(--qruchi-text-primary)]">
              Bengali Name{" "}
              <span className="font-normal text-[var(--qruchi-text-secondary)]">
                (Optional)
              </span>
            </span>
            <input
              type="text"
              value={bengaliName}
              onChange={(e) => {
                setBengaliName(e.target.value);
                markDirty();
              }}
              placeholder="e.g., গন্ধরাজ ভেটকি ফ্রাই"
              className="font-bengali h-11 w-full rounded-xl border border-[var(--qruchi-border)] bg-[var(--qruchi-input)] px-3.5 text-sm font-semibold"
            />
          </label>

          <label className="block space-y-1.5">
            <span className="text-xs font-bold text-[var(--qruchi-text-primary)]">
              Category *
            </span>
            <select
              value={categoryId}
              onChange={(e) => {
                setCategoryId(e.target.value);
                markDirty();
              }}
              className="h-11 w-full rounded-xl border border-[var(--qruchi-border)] bg-[var(--qruchi-input)] px-3 text-sm font-semibold"
            >
              {restaurantCategories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
            {errors.categoryId && (
              <p className="text-xs font-semibold text-[#DC3545]">
                {errors.categoryId}
              </p>
            )}
          </label>

          <div className="grid grid-cols-2 gap-3">
            <label className="block space-y-1.5">
              <span className="text-xs font-bold text-[var(--qruchi-text-primary)]">
                Price (₹) *
              </span>
              <input
                type="number"
                min="1"
                step="1"
                value={priceRupees}
                onChange={(e) => {
                  setPriceRupees(e.target.value);
                  markDirty();
                }}
                className="h-11 w-full rounded-xl border border-[var(--qruchi-border)] bg-[var(--qruchi-input)] px-3.5 text-sm font-bold"
              />
              {errors.price && (
                <p className="text-xs font-semibold text-[#DC3545]">
                  {errors.price}
                </p>
              )}
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-bold text-[var(--qruchi-text-primary)]">
                Strike MRP (₹)
              </span>
              <input
                type="number"
                min="0"
                step="1"
                value={originalPriceRupees}
                onChange={(e) => {
                  setOriginalPriceRupees(e.target.value);
                  markDirty();
                }}
                placeholder="Optional"
                className="h-11 w-full rounded-xl border border-[var(--qruchi-border)] bg-[var(--qruchi-input)] px-3.5 text-sm font-semibold"
              />
              {errors.originalPrice && (
                <p className="text-xs font-semibold text-[#DC3545]">
                  {errors.originalPrice}
                </p>
              )}
            </label>
          </div>
        </div>

        {/* Descriptions */}
        <div className="space-y-4">
          <label className="block space-y-1.5">
            <span className="text-xs font-bold text-[var(--qruchi-text-primary)]">
              Short Description (Menu Card Summary) *
            </span>
            <input
              type="text"
              value={shortDescription}
              onChange={(e) => {
                setShortDescription(e.target.value);
                markDirty();
              }}
              placeholder="Crisp Bengali-spiced plate served with house kasundi dip"
              className="h-11 w-full rounded-xl border border-[var(--qruchi-border)] bg-[var(--qruchi-input)] px-3.5 text-sm"
            />
            {errors.shortDescription && (
              <p className="text-xs font-semibold text-[#DC3545]">
                {errors.shortDescription}
              </p>
            )}
          </label>

          <label className="block space-y-1.5">
            <span className="text-xs font-bold text-[var(--qruchi-text-primary)]">
              Full Dish Story / Tasting Notes
            </span>
            <textarea
              rows={3}
              value={fullDescription}
              onChange={(e) => {
                setFullDescription(e.target.value);
                markDirty();
              }}
              placeholder="Detailed ingredients, preparation method, and pairing suggestions..."
              className="w-full rounded-xl border border-[var(--qruchi-border)] bg-[var(--qruchi-input)] p-3.5 text-sm"
            />
          </label>
        </div>

        {/* Local Image Management (C6) */}
        <div className="rounded-2xl border border-[var(--qruchi-border)] bg-[var(--qruchi-bg)] p-4 space-y-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-[var(--qruchi-text-primary)]">
                Dish Photography
              </h3>
              <p className="text-xs text-[var(--qruchi-text-secondary)]">
                Upload JPG, PNG, or WebP (max 2 MB) or choose a QRUCHI preset image.
              </p>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full bg-[var(--qruchi-surface-accent)] px-2.5 py-1 text-[10px] font-bold text-[var(--qruchi-badge-accent-text)]">
              <Info className="h-3 w-3" aria-hidden="true" />
              Local Demo Asset Only
            </span>
          </div>

          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <div className="relative h-28 w-28 shrink-0 overflow-hidden rounded-2xl border border-[var(--qruchi-border)] bg-[var(--qruchi-card)]">
              <DishImage src={imageUrl} alt={name || "Dish preview"} sizes="112px" />
            </div>

            <div className="flex-1 space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleImageFile}
                  className="hidden"
                />
                <BlobButton
                  variant="secondary"
                  onClick={() => fileInputRef.current?.click()}
                  className="h-10 rounded-xl px-4 text-xs font-bold"
                >
                  <ImagePlus className="h-4 w-4" aria-hidden="true" />
                  <span>{isLocalDemoImage ? "Replace Image" : "Upload from Device"}</span>
                </BlobButton>

                <button
                  type="button"
                  onClick={handleRemoveImage}
                  className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-[var(--qruchi-border)] bg-[var(--qruchi-card)] px-3.5 text-xs font-semibold text-[var(--qruchi-text-secondary)] hover:text-[#DC3545] cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Reset / Remove</span>
                </button>
              </div>

              <label className="block space-y-1">
                <span className="text-[11px] font-semibold text-[var(--qruchi-text-secondary)]">
                  Or select from existing QRUCHI photo library:
                </span>
                <select
                  value={
                    PRESET_FOOD_IMAGES.some((p) => p.url === imageUrl)
                      ? imageUrl
                      : ""
                  }
                  onChange={(e) => {
                    if (!e.target.value) return;
                    setImageUrl(e.target.value);
                    setIsLocalDemoImage(false);
                    markDirty();
                  }}
                  className="h-9 w-full max-w-xs rounded-xl border border-[var(--qruchi-border)] bg-[var(--qruchi-input)] px-3 text-xs font-semibold"
                >
                  <option value="">Custom / Uploaded Image</option>
                  {PRESET_FOOD_IMAGES.map((img) => (
                    <option key={img.url} value={img.url}>
                      {img.label}
                    </option>
                  ))}
                </select>
              </label>

              {errors.image && (
                <p className="text-xs font-semibold text-[#DC3545]">
                  {errors.image}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Dietary, Spice, Prep Time & Availability */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <label className="block space-y-1.5">
            <span className="text-xs font-bold text-[var(--qruchi-text-primary)]">
              Dietary Classification
            </span>
            <select
              value={dietaryType}
              onChange={(e) => {
                setDietaryType(e.target.value as DietaryType);
                markDirty();
              }}
              className="h-11 w-full rounded-xl border border-[var(--qruchi-border)] bg-[var(--qruchi-input)] px-3 text-sm font-semibold"
            >
              <option value="veg">Veg</option>
              <option value="vegan">Vegan</option>
              <option value="non-veg">Non-Veg</option>
              <option value="egg">Contains Egg</option>
            </select>
          </label>

          <label className="block space-y-1.5">
            <span className="text-xs font-bold text-[var(--qruchi-text-primary)]">
              Spice Level
            </span>
            <select
              value={spiceLevel}
              onChange={(e) => {
                setSpiceLevel(e.target.value as SpiceLevel);
                markDirty();
              }}
              className="h-11 w-full rounded-xl border border-[var(--qruchi-border)] bg-[var(--qruchi-input)] px-3 text-sm font-semibold"
            >
              <option value="none">None / Sweet</option>
              <option value="mild">Mild</option>
              <option value="medium">Medium</option>
              <option value="spicy">Spicy</option>
            </select>
          </label>

          <label className="block space-y-1.5">
            <span className="text-xs font-bold text-[var(--qruchi-text-primary)]">
              Prep Time (mins)
            </span>
            <input
              type="number"
              min="1"
              max="180"
              value={prepTime}
              onChange={(e) => {
                setPrepTime(e.target.value);
                markDirty();
              }}
              className="h-11 w-full rounded-xl border border-[var(--qruchi-border)] bg-[var(--qruchi-input)] px-3.5 text-sm font-bold"
            />
          </label>
        </div>

        {/* Visibility & Highlight Flags */}
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[var(--qruchi-border)] bg-[var(--qruchi-bg)] p-4">
          <div className="space-y-1">
            <span className="block text-xs font-bold text-[var(--qruchi-text-primary)]">
              Menu Availability (`isAvailable`)
            </span>
            <AvailabilitySwitch
              checked={isAvailable}
              onChange={(val) => {
                setIsAvailable(val);
                markDirty();
              }}
              label="Dish availability"
            />
          </div>

          <div className="flex flex-wrap gap-4 text-xs font-semibold text-[var(--qruchi-text-primary)]">
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={isFeatured}
                onChange={(e) => {
                  setIsFeatured(e.target.checked);
                  markDirty();
                }}
                className="h-4 w-4 accent-[#0B4D2E]"
              />
              <span>Featured</span>
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={isBestseller}
                onChange={(e) => {
                  setIsBestseller(e.target.checked);
                  markDirty();
                }}
                className="h-4 w-4 accent-[#FF9500]"
              />
              <span>Bestseller</span>
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={isChefSpecial}
                onChange={(e) => {
                  setIsChefSpecial(e.target.checked);
                  markDirty();
                }}
                className="h-4 w-4 accent-[#0B4D2E]"
              />
              <span>Chef&apos;s Special</span>
            </label>
          </div>
        </div>

        <label className="block space-y-1.5">
          <span className="text-xs font-bold text-[var(--qruchi-text-primary)]">
            Search Tags{" "}
            <span className="font-normal text-[var(--qruchi-text-secondary)]">
              (Comma separated)
            </span>
          </span>
          <input
            type="text"
            value={tagsText}
            onChange={(e) => {
              setTagsText(e.target.value);
              markDirty();
            }}
            placeholder="bengali-classic, kasundi, signature"
            className="h-11 w-full rounded-xl border border-[var(--qruchi-border)] bg-[var(--qruchi-input)] px-3.5 text-sm"
          />
        </label>

        {/* Customisation Groups */}
        <div className="border-t border-[var(--qruchi-border)] pt-5">
          <CustomisationGroupsEditor
            groups={customisationGroups}
            onChange={(next) => {
              setCustomisationGroups(next);
              markDirty();
            }}
          />
        </div>

        {/* Submit Actions */}
        <div className="flex flex-wrap items-center justify-end gap-3 border-t border-[var(--qruchi-border)] pt-5">
          <button
            type="button"
            onClick={handleBack}
            className="h-11 rounded-xl border border-[var(--qruchi-border)] bg-[var(--qruchi-bg)] px-5 text-xs font-bold text-[var(--qruchi-text-primary)] hover:bg-[var(--qruchi-surface-secondary)] cursor-pointer"
          >
            Cancel
          </button>
          <BlobButton
            type="submit"
            variant="primary"
            className="h-11 rounded-xl px-6 text-sm font-semibold"
          >
            <Save className="h-4 w-4" aria-hidden="true" />
            <span>{existingDish ? "Save Dish Changes" : "Create Dish"}</span>
          </BlobButton>
        </div>
      </form>

      {/* Unsaved Changes Warning Modal */}
      {discardModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            onClick={() => setDiscardModalOpen(false)}
            className="fixed inset-0 bg-black/50"
          />
          <div
            role="dialog"
            aria-modal="true"
            className="relative z-10 w-full max-w-sm rounded-[24px] border border-[var(--qruchi-border)] bg-[var(--qruchi-card)] p-5 shadow-2xl space-y-4"
          >
            <div className="flex items-start gap-3">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#D97706]" />
              <div>
                <h3 className="font-display text-lg font-bold">
                  Discard unsaved changes?
                </h3>
                <p className="mt-1 text-xs text-[var(--qruchi-text-secondary)]">
                  Your edits to this dish have not been saved yet.
                </p>
              </div>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setDiscardModalOpen(false)}
                className="flex-1 rounded-xl border border-[var(--qruchi-border)] px-3 py-2 text-xs font-bold cursor-pointer"
              >
                Keep Editing
              </button>
              <button
                type="button"
                onClick={() => router.push("/menu")}
                className="flex-1 rounded-xl bg-[#DC3545] px-3 py-2 text-xs font-bold text-white cursor-pointer"
              >
                Discard Changes
              </button>
            </div>
          </div>
        </div>
      )}
    </FadeUp>
  );
}
