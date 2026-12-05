import type { CustomisationGroup, SelectedCustomisation } from "@/types";

export function buildDefaultCustomisations(
  groups: CustomisationGroup[]
): SelectedCustomisation[] {
  return groups
    .map((group) => {
      const defaults = group.options.filter((o) => o.isDefault && o.isAvailable);
      const selected =
        defaults.length > 0
          ? group.type === "single"
            ? [defaults[0]]
            : defaults
          : group.required && group.options.length > 0
            ? [group.options.find((o) => o.isAvailable) ?? group.options[0]]
            : [];

      if (selected.length === 0) return null;

      return {
        groupId: group.id,
        groupTitle: group.title,
        selectedOptionIds: selected.map((o) => o.id),
        selectedLabels: selected.map((o) => o.label),
        priceDeltaMinor: selected.reduce((sum, o) => sum + o.priceDeltaMinor, 0),
      };
    })
    .filter((entry): entry is SelectedCustomisation => entry !== null);
}

export function formatTableDisplay(tableNumber: string | null): string {
  if (!tableNumber) return "Counter / Walk-in";
  const cleaned = tableNumber.trim();
  if (!cleaned) return "Counter / Walk-in";
  return `Table ${cleaned.padStart(2, "0")}`;
}

export function slugifyText(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
