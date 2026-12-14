import type { ComponentCategory, ComponentSpec } from "@/types/components";
import { CATEGORY_ORDER } from "./helpers";
import { powerSpecs } from "./power";
import { semiconductorSpecs } from "./semiconductors";
import { rfSpecs } from "./rf";
import { digitalSpecs } from "./digital";
import { outputSpecs } from "./output";

export const COMPONENT_SPECS: ComponentSpec[] = [
  ...powerSpecs,
  ...semiconductorSpecs,
  ...rfSpecs,
  ...digitalSpecs,
  ...outputSpecs,
];

export { CATEGORY_ORDER };

export const SPEC_BY_ID: Record<string, ComponentSpec> = Object.fromEntries(
  COMPONENT_SPECS.map((s) => [s.id, s]),
);

export function getSpec(id: string): ComponentSpec | undefined {
  return SPEC_BY_ID[id];
}

export function searchSpecs(query: string, category: ComponentCategory | "ALL" | "MODULES"): ComponentSpec[] {
  const q = query.trim().toLowerCase();
  return COMPONENT_SPECS.filter((s) => {
    if (category === "MODULES" && s.kind !== "module") return false;
    if (category !== "ALL" && category !== "MODULES" && s.category !== category) return false;
    if (!q) return true;
    return (
      s.name.toLowerCase().includes(q) ||
      s.category.toLowerCase().includes(q) ||
      s.short.toLowerCase().includes(q) ||
      s.id.includes(q)
    );
  });
}

export function categoryCounts(): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const spec of COMPONENT_SPECS) {
    counts[spec.category] = (counts[spec.category] ?? 0) + 1;
  }
  counts.MODULES = COMPONENT_SPECS.filter((s) => s.kind === "module").length;
  return counts;
}

export const CATEGORY_FILTERS: (ComponentCategory | "ALL" | "MODULES")[] = ["ALL", "MODULES", ...CATEGORY_ORDER];

export const COMPONENT_COUNT = COMPONENT_SPECS.length;
