"use client";

import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import type { CustomisationGroup, CustomisationOption } from "@/types";
import { BlobButton } from "@/components/ui/BlobButton";

export function CustomisationGroupsEditor({
  groups,
  onChange,
}: {
  groups: CustomisationGroup[];
  onChange: (next: CustomisationGroup[]) => void;
}) {
  const addGroup = () => {
    const newGroup: CustomisationGroup = {
      id: `grp-${Date.now().toString(36)}`,
      title: "Choose your size",
      type: "single",
      required: true,
      options: [
        {
          id: `opt-${Date.now().toString(36)}-1`,
          label: "Regular",
          priceDeltaMinor: 0,
          isDefault: true,
          isAvailable: true,
        },
        {
          id: `opt-${Date.now().toString(36)}-2`,
          label: "Large",
          priceDeltaMinor: 5000,
          isDefault: false,
          isAvailable: true,
        },
      ],
    };
    onChange([...groups, newGroup]);
  };

  const updateGroup = (
    idx: number,
    patch: Partial<CustomisationGroup>
  ) => {
    onChange(groups.map((g, i) => (i === idx ? { ...g, ...patch } : g)));
  };

  const removeGroup = (idx: number) => {
    onChange(groups.filter((_, i) => i !== idx));
  };

  const addOption = (groupIdx: number) => {
    const opt: CustomisationOption = {
      id: `opt-${Date.now().toString(36)}`,
      label: "New option",
      priceDeltaMinor: 0,
      isDefault: false,
      isAvailable: true,
    };
    onChange(
      groups.map((g, i) =>
        i === groupIdx ? { ...g, options: [...g.options, opt] } : g
      )
    );
  };

  const updateOption = (
    groupIdx: number,
    optIdx: number,
    patch: Partial<CustomisationOption>
  ) => {
    onChange(
      groups.map((g, i) => {
        if (i !== groupIdx) return g;
        return {
          ...g,
          options: g.options.map((o, j) => (j === optIdx ? { ...o, ...patch } : o)),
        };
      })
    );
  };

  const moveOption = (groupIdx: number, optIdx: number, dir: -1 | 1) => {
    onChange(
      groups.map((g, i) => {
        if (i !== groupIdx) return g;
        const target = optIdx + dir;
        if (target < 0 || target >= g.options.length) return g;
        const nextOpts = [...g.options];
        const [moved] = nextOpts.splice(optIdx, 1);
        nextOpts.splice(target, 0, moved);
        return { ...g, options: nextOpts };
      })
    );
  };

  const removeOption = (groupIdx: number, optIdx: number) => {
    onChange(
      groups.map((g, i) =>
        i === groupIdx
          ? { ...g, options: g.options.filter((_, j) => j !== optIdx) }
          : g
      )
    );
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-bold text-[var(--qruchi-text-primary)]">
            Customisation Groups &amp; Add-ons
          </h3>
          <p className="text-xs text-[var(--qruchi-text-secondary)]">
            Compatible with the QRUCHI customer customisation drawer (single/multi-select, min/max, price delta).
          </p>
        </div>
        <BlobButton
          variant="secondary"
          onClick={addGroup}
          className="h-9 rounded-xl px-3.5 text-xs font-bold"
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Add Customisation Group</span>
        </BlobButton>
      </div>

      {groups.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[var(--qruchi-border)] bg-[var(--qruchi-bg)] p-6 text-center text-xs text-[var(--qruchi-text-secondary)]">
          No customisation groups added yet. Click &ldquo;Add Customisation Group&rdquo; to configure sizes, spice levels, or paid add-ons.
        </div>
      ) : (
        <div className="space-y-4">
          {groups.map((group, gIdx) => (
            <div
              key={group.id}
              className="rounded-2xl border border-[var(--qruchi-border)] bg-[var(--qruchi-bg)] p-4 space-y-3.5"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="grid flex-1 grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  <label className="block space-y-1 sm:col-span-2">
                    <span className="text-[11px] font-bold text-[var(--qruchi-text-secondary)]">
                      Group Name
                    </span>
                    <input
                      type="text"
                      value={group.title}
                      onChange={(e) =>
                        updateGroup(gIdx, { title: e.target.value })
                      }
                      placeholder="e.g., Choose your size"
                      className="h-9 w-full rounded-xl border border-[var(--qruchi-border)] bg-[var(--qruchi-input)] px-3 text-xs font-semibold text-[var(--qruchi-text-primary)]"
                    />
                  </label>

                  <label className="block space-y-1">
                    <span className="text-[11px] font-bold text-[var(--qruchi-text-secondary)]">
                      Selection Mode
                    </span>
                    <select
                      value={group.type}
                      onChange={(e) =>
                        updateGroup(gIdx, {
                          type: e.target.value as "single" | "multiple",
                        })
                      }
                      className="h-9 w-full rounded-xl border border-[var(--qruchi-border)] bg-[var(--qruchi-input)] px-2.5 text-xs font-semibold text-[var(--qruchi-text-primary)]"
                    >
                      <option value="single">Single Choice</option>
                      <option value="multiple">Multiple Choice</option>
                    </select>
                  </label>

                  <div className="flex items-end pb-1.5">
                    <label className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--qruchi-text-primary)] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={group.required}
                        onChange={(e) =>
                          updateGroup(gIdx, { required: e.target.checked })
                        }
                        className="h-4 w-4 accent-[#0B4D2E]"
                      />
                      <span>Required selection</span>
                    </label>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => removeGroup(gIdx)}
                  aria-label={`Remove ${group.title} group`}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#DC3545]/30 bg-[#FEE2E2]/60 text-[#DC3545] hover:brightness-95 dark:bg-[#3D1519]/60 cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>

              {group.type === "multiple" && (
                <div className="flex flex-wrap gap-3">
                  <label className="flex items-center gap-2 text-xs">
                    <span className="font-semibold text-[var(--qruchi-text-secondary)]">
                      Min select:
                    </span>
                    <input
                      type="number"
                      min={0}
                      max={10}
                      value={group.minSelect ?? 0}
                      onChange={(e) =>
                        updateGroup(gIdx, {
                          minSelect: Math.max(0, Number(e.target.value) || 0),
                        })
                      }
                      className="h-8 w-16 rounded-lg border border-[var(--qruchi-border)] bg-[var(--qruchi-input)] px-2 text-xs font-bold"
                    />
                  </label>
                  <label className="flex items-center gap-2 text-xs">
                    <span className="font-semibold text-[var(--qruchi-text-secondary)]">
                      Max select:
                    </span>
                    <input
                      type="number"
                      min={1}
                      max={20}
                      value={group.maxSelect ?? 3}
                      onChange={(e) =>
                        updateGroup(gIdx, {
                          maxSelect: Math.max(1, Number(e.target.value) || 1),
                        })
                      }
                      className="h-8 w-16 rounded-lg border border-[var(--qruchi-border)] bg-[var(--qruchi-input)] px-2 text-xs font-bold"
                    />
                  </label>
                </div>
              )}

              {/* Options List */}
              <div className="space-y-2 border-t border-[var(--qruchi-border)] pt-3">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--qruchi-text-secondary)]">
                    Options ({group.options.length})
                  </span>
                  <button
                    type="button"
                    onClick={() => addOption(gIdx)}
                    className="inline-flex items-center gap-1 rounded-lg bg-[var(--qruchi-surface-secondary)] px-2.5 py-1 text-[11px] font-bold text-[var(--qruchi-price)] hover:brightness-95 cursor-pointer"
                  >
                    <Plus className="h-3 w-3" />
                    <span>Add Option</span>
                  </button>
                </div>

                {group.options.map((opt, oIdx) => (
                  <div
                    key={opt.id}
                    className="flex flex-wrap items-center gap-2 rounded-xl border border-[var(--qruchi-border)] bg-[var(--qruchi-card)] p-2.5"
                  >
                    <input
                      type="text"
                      value={opt.label}
                      onChange={(e) =>
                        updateOption(gIdx, oIdx, { label: e.target.value })
                      }
                      placeholder="Option label"
                      aria-label="Option name"
                      className="h-8 flex-1 min-w-[140px] rounded-lg border border-[var(--qruchi-border)] bg-[var(--qruchi-input)] px-2.5 text-xs font-semibold"
                    />

                    <div className="flex items-center gap-1">
                      <span className="text-xs font-bold text-[var(--qruchi-text-secondary)]">
                        +₹
                      </span>
                      <input
                        type="number"
                        min={0}
                        step={1}
                        value={Math.round(opt.priceDeltaMinor / 100)}
                        onChange={(e) => {
                          const major = Math.max(0, Number(e.target.value) || 0);
                          updateOption(gIdx, oIdx, {
                            priceDeltaMinor: Math.round(major * 100),
                          });
                        }}
                        aria-label="Additional price in rupees"
                        className="h-8 w-20 rounded-lg border border-[var(--qruchi-border)] bg-[var(--qruchi-input)] px-2 text-xs font-bold"
                      />
                    </div>

                    <label className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--qruchi-text-secondary)] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(opt.isDefault)}
                        onChange={(e) =>
                          updateOption(gIdx, oIdx, {
                            isDefault: e.target.checked,
                          })
                        }
                        className="accent-[#FF9500]"
                      />
                      <span>Default</span>
                    </label>

                    <label className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--qruchi-text-secondary)] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={opt.isAvailable}
                        onChange={(e) =>
                          updateOption(gIdx, oIdx, {
                            isAvailable: e.target.checked,
                          })
                        }
                        className="accent-[#0B4D2E]"
                      />
                      <span>Active</span>
                    </label>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={oIdx === 0}
                        onClick={() => moveOption(gIdx, oIdx, -1)}
                        aria-label="Move option up"
                        className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-[var(--qruchi-border)] text-[var(--qruchi-text-secondary)] disabled:opacity-35 cursor-pointer"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={oIdx === group.options.length - 1}
                        onClick={() => moveOption(gIdx, oIdx, 1)}
                        aria-label="Move option down"
                        className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-[var(--qruchi-border)] text-[var(--qruchi-text-secondary)] disabled:opacity-35 cursor-pointer"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeOption(gIdx, oIdx)}
                        aria-label="Remove option"
                        className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-[#DC3545] hover:bg-[#FEE2E2] cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
