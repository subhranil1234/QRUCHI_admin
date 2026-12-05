"use client";

import { use } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { useMenuStore } from "@/stores/menu-store";
import { DishEditorForm } from "@/components/menu/DishEditorForm";

export default function EditDishPage({
  params,
}: {
  params: Promise<{ itemId: string }>;
}) {
  const { itemId } = use(params);
  const items = useMenuStore((s) => s.items);
  const dish = items.find((i) => i.id === itemId);

  if (!dish) {
    return (
      <div className="rounded-[24px] border border-[var(--qruchi-border)] bg-[var(--qruchi-card)] p-10 text-center space-y-4">
        <h2 className="font-display text-2xl font-bold">Dish not found</h2>
        <p className="text-sm text-[var(--qruchi-text-secondary)]">
          Could not locate dish ID ({itemId}) in the local menu store.
        </p>
        <Link
          href="/menu"
          className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#0B4D2E] px-4 text-xs font-bold text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Return to Menu Manager</span>
        </Link>
      </div>
    );
  }

  return <DishEditorForm key={dish.id} existingDish={dish} />;
}
