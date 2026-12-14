import { buildNets } from "@/simulation/nets";
import { getSpec } from "@/lib/component-registry";
import type { PlacedBreadboard, PlacedComponent, Wire } from "@/types/components";

/**
 * A small DC indicator solver for breadboard circuits.
 *
 * It follows the real nets built from holes, leads and jumpers, then looks for
 * one series path: supply + -> resistor chain -> LED anode, with the LED
 * cathode back on the supply return. Only series resistor chains are solved
 * (no parallel branches, no transistor drive) — the result is used to light the
 * LED, and is reported as an LED current, never as a full circuit simulation.
 */
export interface LedReading {
  componentId: string;
  currentMa: number;
  voltageV: number;
  seriesOhms: number;
  supplyV: number;
}

const SUPPLY_IDS = ["battery", "dc-source"];

export function solveBreadboardLeds(
  components: PlacedComponent[],
  wires: Wire[],
  breadboards: PlacedBreadboard[],
): Record<string, number> {
  const readings = solveLeds(components, wires, breadboards);
  return Object.fromEntries(readings.map((r) => [r.componentId, r.currentMa]));
}

export function solveLeds(
  components: PlacedComponent[],
  wires: Wire[],
  breadboards: PlacedBreadboard[],
): LedReading[] {
  if (breadboards.length === 0) return [];
  const nets = buildNets(components, wires, breadboards);
  const netOf = (componentId: string, pinId: string) => nets.get(`${componentId}:${pinId}`);

  const supplies = components.filter((c) => SUPPLY_IDS.includes(c.specId));
  const leds = components.filter((c) => Boolean(getSpec(c.specId)?.pins.find((p) => p.id === "ANODE")) && c.specId === "led");
  if (supplies.length === 0 || leds.length === 0) return [];

  const resistors = components.filter((c) => c.specId === "resistor" || c.specId === "pot");

  const readings: LedReading[] = [];

  for (const supply of supplies) {
    const positive = netOf(supply.id, "POS");
    const negative = netOf(supply.id, "NEG");
    if (!positive || !negative) continue;
    const supplyV = Number(supply.props.voltage ?? 5);

    // Breadth-first walk over resistors from the positive rail, so a chain of
    // up to three resistors still counts.
    const best = new Map<string, number>();
    const queue: { net: string; ohms: number; depth: number }[] = [{ net: positive, ohms: 0, depth: 0 }];
    while (queue.length > 0) {
      const current = queue.shift()!;
      if (current.depth > 3) continue;
      for (const resistor of resistors) {
        const a = netOf(resistor.id, "A");
        const b = netOf(resistor.id, "B");
        if (!a || !b) continue;
        let next: string | undefined;
        if (a === current.net && b !== current.net) next = b;
        else if (b === current.net && a !== current.net) next = a;
        if (!next) continue;
        const ohms = current.ohms + Number(resistor.props.resistance ?? 1000);
        if ((best.get(next) ?? Infinity) <= ohms) continue;
        best.set(next, ohms);
        queue.push({ net: next, ohms, depth: current.depth + 1 });
      }
    }

    for (const led of leds) {
      const anode = netOf(led.id, "ANODE");
      const cathode = netOf(led.id, "CATHODE");
      if (!anode || !cathode) continue;
      if (cathode !== negative) continue;
      // A part with both leads on one node is shorted by the board: no light.
      if (anode === cathode) continue;
      const seriesOhms = anode === positive ? 0 : best.get(anode);
      if (seriesOhms === undefined) continue;
      const vf = Number(led.props.vf ?? 2);
      if (seriesOhms <= 0) continue; // LED straight across the supply: not solved
      const currentMa = Math.max(0, ((supplyV - vf) / seriesOhms) * 1000);
      readings.push({
        componentId: led.id,
        currentMa,
        voltageV: supplyV,
        seriesOhms,
        supplyV,
      });
    }
  }

  return readings;
}
