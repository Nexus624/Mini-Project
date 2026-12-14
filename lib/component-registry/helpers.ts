import type { ComponentCategory, ComponentSpec, PinDef, PinType, PinDirection, ModelShape } from "@/types/components";

export function pin(
  id: string,
  label: string,
  type: PinType,
  direction: PinDirection,
  offset: [number, number, number],
  description: string,
): PinDef {
  return { id, label, type, direction, offset, description };
}

export function model(shape: ModelShape, size: [number, number, number], color: string, accent?: string) {
  return { shape, size, color, accent };
}

export const CATEGORY_ORDER: ComponentCategory[] = [
  "POWER",
  "RF SOURCES",
  "ANTENNAS",
  "RF ENERGY HARVESTING",
  "BACKSCATTER",
  "SEMICONDUCTORS",
  "PASSIVE",
  "DIGITAL",
  "RECEIVERS",
  "DISPLAY & OUTPUT",
  "MICROCONTROLLERS",
];

export type Spec = ComponentSpec;
