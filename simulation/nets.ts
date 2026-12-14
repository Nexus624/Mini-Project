import type { PinRef, PlacedBreadboard, PlacedComponent, Wire } from "@/types/components";
import { HOLES, holeNodeId } from "@/lib/breadboard";

/** Internal pass-through links inside a component (pin A is the same conductor as pin B). */
const INTERNAL_LINKS: Record<string, [string, string][]> = {
  switch: [["IN", "OUT"]],
  regulator: [["VIN", "VOUT"]],
  ammeter: [["IN", "OUT"]],
  "energy-monitor": [["VCC", "VOUT"]],
  "rf-input": [["IN", "OUT"]],
  "matching-network": [["IN", "OUT"]],
  "digital-control": [["IN", "OUT"]],
  "signal-conditioning": [["IN", "OUT"]],
  "logic-input": [],
};

export type NetMap = Map<string, string>;

export const pinKey = (ref: PinRef) => `${ref.componentId}:${ref.pinId}`;

export function buildNets(
  components: PlacedComponent[],
  wires: Wire[],
  breadboards: PlacedBreadboard[] = [],
): NetMap {
  const parent = new Map<string, string>();

  const find = (x: string): string => {
    let root = x;
    while (parent.get(root) !== root) {
      const p = parent.get(root);
      if (!p) {
        parent.set(root, root);
        return root;
      }
      root = p;
    }
    return root;
  };
  const ensure = (x: string) => {
    if (!parent.has(x)) parent.set(x, x);
  };
  const union = (a: string, b: string) => {
    ensure(a);
    ensure(b);
    const ra = find(a);
    const rb = find(b);
    if (ra !== rb) parent.set(rb, ra);
  };

  for (const c of components) {
    for (const [a, b] of INTERNAL_LINKS[c.specId] ?? []) {
      union(`${c.id}:${a}`, `${c.id}:${b}`);
    }
  }

  // A breadboard hole is addressed as a pin of the board itself:
  // { componentId: <board id>, pinId: "C12" }. The five holes of a terminal
  // strip (and the points of one rail) are one conductor, so they are merged
  // here. Holes across the centre channel stay apart.
  for (const board of breadboards) {
    const groups = new Map<string, string[]>();
    for (const hole of HOLES) {
      const node = holeNodeId(hole, board);
      const list = groups.get(node);
      if (list) list.push(hole.id);
      else groups.set(node, [hole.id]);
    }
    for (const holes of groups.values()) {
      const first = `${board.id}:${holes[0]}`;
      for (const holeId of holes.slice(1)) union(first, `${board.id}:${holeId}`);
    }
  }

  // A lead pushed into a hole is a real connection between the part and the
  // strip. This is what makes an inserted resistor or LED part of the circuit.
  for (const component of components) {
    if (!component.mount) continue;
    if (!breadboards.some((b) => b.id === component.mount!.breadboardId)) continue;
    for (const [pinId, holeId] of Object.entries(component.mount.holes)) {
      union(`${component.id}:${pinId}`, `${component.mount.breadboardId}:${holeId}`);
    }
  }

  for (const w of wires) {
    union(pinKey(w.from), pinKey(w.to));
  }

  const nets: NetMap = new Map();
  for (const key of parent.keys()) {
    nets.set(key, find(key));
  }
  return nets;
}

export function netOf(nets: NetMap, ref: PinRef | undefined): string | undefined {
  if (!ref) return undefined;
  return nets.get(pinKey(ref));
}

export function sameNet(nets: NetMap, a?: PinRef, b?: PinRef): boolean {
  const na = netOf(nets, a);
  const nb = netOf(nets, b);
  return Boolean(na && nb && na === nb);
}

export function pinHasWire(wires: Wire[], ref: PinRef): boolean {
  return wires.some(
    (w) =>
      (w.from.componentId === ref.componentId && w.from.pinId === ref.pinId) ||
      (w.to.componentId === ref.componentId && w.to.pinId === ref.pinId),
  );
}

export function componentsOnNet(nets: NetMap, components: PlacedComponent[], ref: PinRef, pinsOf: (c: PlacedComponent) => string[]): PlacedComponent[] {
  const target = netOf(nets, ref);
  if (!target) return [];
  return components.filter((c) => pinsOf(c).some((p) => nets.get(`${c.id}:${p}`) === target));
}

/** Does a wire (possibly reversed) exist between two pins? */
export function wireExists(wires: Wire[], a: PinRef, b: PinRef): boolean {
  return wires.some(
    (w) =>
      (w.from.componentId === a.componentId &&
        w.from.pinId === a.pinId &&
        w.to.componentId === b.componentId &&
        w.to.pinId === b.pinId) ||
      (w.to.componentId === a.componentId &&
        w.to.pinId === a.pinId &&
        w.from.componentId === b.componentId &&
        w.from.pinId === b.pinId),
  );
}
