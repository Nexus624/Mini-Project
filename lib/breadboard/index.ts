import type { ComponentSpec, PlacedBreadboard, PlacedComponent } from "@/types/components";

/**
 * Solderless breadboard model.
 *
 * A standard 830-point board: 63 columns x 10 terminal rows (630 points) plus
 * four power rails of 50 points each (200 points). The terminal rows are split
 * into two five-hole strips by the centre channel; every strip is one
 * electrical node. The board is the single source of truth for hole positions,
 * hole identifiers and node membership, so the renderer, the insertion logic
 * and the net builder all speak the same language.
 *
 * Scene scale: 1 unit = 1 inch (25.4 mm), so the 2.54 mm hole pitch is 0.1.
 */

export const PITCH = 0.1;
export const COLUMNS = 63;
export const RAIL_POINTS = 50;
export const BOARD_WIDTH = 6.7;
export const BOARD_DEPTH = 2.24;
export const BOARD_THICKNESS = 0.1;
/** Top face of the board; leads and jumper wires start here. */
export const BOARD_TOP = BOARD_THICKNESS;
export const HOLE_RADIUS = 0.026;
/** A lead may bend by up to half a pitch to reach the nearest hole. */
export const SNAP_TOLERANCE = PITCH * 0.55;

export const TOP_ROWS = ["A", "B", "C", "D", "E"] as const;
export const BOTTOM_ROWS = ["F", "G", "H", "I", "J"] as const;

const ROW_Z: Record<string, number> = {
  A: -0.5,
  B: -0.4,
  C: -0.3,
  D: -0.2,
  E: -0.1,
  F: 0.1,
  G: 0.2,
  H: 0.3,
  I: 0.4,
  J: 0.5,
};

export const RAIL_Z = {
  /** top positive (red) */
  TP: -0.92,
  /** top negative (blue) */
  TN: -0.76,
  /** bottom negative (blue) */
  BN: 0.76,
  /** bottom positive (red) */
  BP: 0.92,
} as const;

export type RailId = keyof typeof RAIL_Z;
export type HoleKind = "terminal" | "rail";

export interface Hole {
  /** Stable identifier, e.g. "C12", "+T7", "-B22". */
  id: string;
  kind: HoleKind;
  /** Terminal row letter, or "+"/"−" for a rail hole. */
  row: string;
  /** Terminal column 1..63, or rail position 1..50. */
  column: number;
  rail?: RailId;
  /** Local board coordinates. */
  x: number;
  z: number;
}

function columnX(column: number) {
  return (column - (COLUMNS + 1) / 2) * PITCH;
}

function railX(index: number) {
  return (index - (RAIL_POINTS + 1) / 2) * PITCH;
}

const RAIL_HOLES: Hole[] = (Object.keys(RAIL_Z) as RailId[]).flatMap((rail) => {
  const sign = rail === "TP" || rail === "BP" ? "+" : "-";
  const layer = rail[0] === "T" ? "T" : "B";
  return Array.from({ length: RAIL_POINTS }, (_, i) => {
    const column = i + 1;
    return {
      id: `${sign}${layer}${column}`,
      kind: "rail" as const,
      row: sign,
      column,
      rail,
      x: railX(column),
      z: RAIL_Z[rail],
    };
  });
});

const TERMINAL_HOLES: Hole[] = [...TOP_ROWS, ...BOTTOM_ROWS].flatMap((row) =>
  Array.from({ length: COLUMNS }, (_, i) => {
    const column = i + 1;
    return {
      id: `${row}${column}`,
      kind: "terminal" as const,
      row,
      column,
      x: columnX(column),
      z: ROW_Z[row],
    };
  }),
);

/** All 830 holes, in drawing order. */
export const HOLES: Hole[] = [...TERMINAL_HOLES, ...RAIL_HOLES];

const HOLE_BY_ID = new Map(HOLES.map((hole) => [hole.id, hole]));

export const HOLE_COUNT = HOLES.length;
export const TERMINAL_HOLE_COUNT = TERMINAL_HOLES.length;
export const RAIL_HOLE_COUNT = RAIL_HOLES.length;

export function getHole(id: string): Hole | undefined {
  return HOLE_BY_ID.get(id);
}

export function isBoardRef(componentId: string, boards: PlacedBreadboard[]): boolean {
  return boards.some((b) => b.id === componentId);
}

export function getBoard(id: string, boards: PlacedBreadboard[]): PlacedBreadboard | undefined {
  return boards.find((b) => b.id === id);
}

/**
 * Electrical node of a hole.
 *
 * Terminal strips: the five holes A..E of one column share a node, and F..J of
 * the same column share a different node. The centre channel separates them.
 * Rails: one node per rail, or two when the rail is split at the centre.
 */
export function holeNodeId(hole: Hole, board: PlacedBreadboard): string {
  if (hole.kind === "terminal") {
    const side = TOP_ROWS.includes(hole.row as (typeof TOP_ROWS)[number]) ? "u" : "l";
    return `${board.id}:strip-${hole.column}-${side}`;
  }
  const rail = hole.rail as RailId;
  if (!board.splitRails) return `${board.id}:rail-${rail}`;
  const half = hole.column <= RAIL_POINTS / 2 ? "a" : "b";
  return `${board.id}:rail-${rail}-${half}`;
}

/** Holes that are electrically the same node as the given hole. */
export function holesOnSameNode(hole: Hole, board: PlacedBreadboard): Hole[] {
  const node = holeNodeId(hole, board);
  return HOLES.filter((other) => holeNodeId(other, board) === node);
}

export interface NodeSummary {
  id: string;
  holes: string[];
  kind: HoleKind;
  label: string;
}

/** Every node of one board, used by the inspector and the net builder. */
export function boardNodes(board: PlacedBreadboard): NodeSummary[] {
  const map = new Map<string, NodeSummary>();
  for (const hole of HOLES) {
    const id = holeNodeId(hole, board);
    const existing = map.get(id);
    if (existing) {
      existing.holes.push(hole.id);
      continue;
    }
    map.set(id, {
      id,
      holes: [hole.id],
      kind: hole.kind,
      label:
        hole.kind === "terminal"
          ? `${hole.row === "A" ? "Rows A–E" : "Rows F–J"} column ${hole.column}`
          : `${hole.rail === "TP" ? "Top + rail" : hole.rail === "TN" ? "Top − rail" : hole.rail === "BP" ? "Bottom + rail" : "Bottom − rail"}${
              board.splitRails ? (hole.column <= RAIL_POINTS / 2 ? " (left)" : " (right)") : ""
            }`,
    });
  }
  return [...map.values()];
}

export function nodeCount(board: PlacedBreadboard): number {
  return boardNodes(board).length;
}

/** World position of a hole on the bench. */
export function holeWorld(
  board: PlacedBreadboard,
  hole: Hole,
  height = BOARD_TOP + 0.02,
): [number, number, number] {
  const cos = Math.cos(board.rotation);
  const sin = Math.sin(board.rotation);
  const x = hole.x;
  const z = hole.z;
  return [
    board.position[0] + x * cos + z * sin,
    board.position[1] + height,
    board.position[2] - x * sin + z * cos,
  ];
}

export function localToWorld(
  board: PlacedBreadboard,
  point: [number, number, number],
): [number, number, number] {
  const cos = Math.cos(board.rotation);
  const sin = Math.sin(board.rotation);
  return [
    board.position[0] + point[0] * cos + point[2] * sin,
    board.position[1] + point[1],
    board.position[2] - point[0] * sin + point[2] * cos,
  ];
}

export function worldToLocal(
  board: PlacedBreadboard,
  point: [number, number, number],
): [number, number, number] {
  const cos = Math.cos(board.rotation);
  const sin = Math.sin(board.rotation);
  const dx = point[0] - board.position[0];
  const dz = point[2] - board.position[2];
  return [dx * cos - dz * sin, point[1] - board.position[1], dx * sin + dz * cos];
}

/** Distance from a point to the board outline, 0 when inside. */
export function insideBoard(board: PlacedBreadboard, point: [number, number, number]): boolean {
  const [x, , z] = worldToLocal(board, point);
  return Math.abs(x) <= BOARD_WIDTH / 2 && Math.abs(z) <= BOARD_DEPTH / 2;
}

export function nearestHole(
  board: PlacedBreadboard,
  point: [number, number, number],
  options: { kind?: HoleKind; exclude?: Set<string>; tolerance?: number } = {},
): Hole | null {
  const [x, , z] = worldToLocal(board, point);
  const tolerance = options.tolerance ?? SNAP_TOLERANCE;
  let best: Hole | null = null;
  let bestDistance = Infinity;
  for (const hole of HOLES) {
    if (options.kind && hole.kind !== options.kind) continue;
    if (options.exclude?.has(hole.id)) continue;
    const distance = Math.hypot(hole.x - x, hole.z - z);
    if (distance < bestDistance) {
      bestDistance = distance;
      best = hole;
    }
  }
  return best && bestDistance <= tolerance ? best : null;
}

export interface InsertionPlan {
  ok: boolean;
  /** New component position, so the leads sit in the chosen holes. */
  position?: [number, number, number];
  rotation?: number;
  /** pinId -> holeId */
  holes?: Record<string, string>;
  warnings: string[];
  error?: string;
}

/**
 * Place a component so that each of its pins lands on a hole.
 *
 * The first pin is fixed to the hole under the cursor; the four 90° headings
 * are tried and the best one (most pins landing on holes, then least lead bend)
 * is kept. This is how a real part is pushed into a breadboard: one lead goes
 * in first and the body is turned until the other leads find holes.
 */
export function planInsertion(
  spec: ComponentSpec,
  board: PlacedBreadboard,
  anchorPoint: [number, number, number],
  preferRotation = 0,
): InsertionPlan {
  const warnings: string[] = [];
  const pins = spec.pins;
  if (pins.length === 0) return { ok: false, warnings, error: "This part has no pins." };

  const anchor = nearestHole(board, anchorPoint);
  if (!anchor) {
    return { ok: false, warnings, error: "Move the part over a connection hole." };
  }

  // Work in world coordinates so a turned board is handled the same way.
  const [ax, , az] = holeWorld(board, anchor);
  const rotations = [0, Math.PI / 2, Math.PI, (Math.PI * 3) / 2].sort((a, b) => {
    const da = Math.abs(angleDistance(a, preferRotation));
    const db = Math.abs(angleDistance(b, preferRotation));
    return da - db;
  });

  let best: InsertionPlan | null = null;
  let bestScore = -Infinity;

  for (const rotation of rotations) {
    const cos = Math.cos(rotation);
    const sin = Math.sin(rotation);
    const anchorOffset = pins[0].offset;
    // position = anchor - R * offset0
    const px = ax - (anchorOffset[0] * cos + anchorOffset[2] * sin);
    const pz = az - (-anchorOffset[0] * sin + anchorOffset[2] * cos);

    const holes: Record<string, string> = {};
    let hits = 0;
    let bend = 0;
    let bad = false;
    for (const pin of pins) {
      const worldX = px + (pin.offset[0] * cos + pin.offset[2] * sin);
      const worldZ = pz + (-pin.offset[0] * sin + pin.offset[2] * cos);
      const hole = nearestHole(board, [worldX, board.position[1] + BOARD_TOP, worldZ]);
      if (!hole) {
        bad = true;
        break;
      }
      if (Object.values(holes).includes(hole.id)) {
        bad = true;
        break;
      }
      holes[pin.id] = hole.id;
      hits += 1;
      // measure the lead bend in world space, like the pin position
      const [holeX, , holeZ] = holeWorld(board, hole);
      bend += Math.hypot(holeX - worldX, holeZ - worldZ);
    }
    if (bad) continue;

    const score = hits * 10 - bend * 100;
    // Equal plans must not be separated by float noise: the smallest turn wins.
    if (score > bestScore + 1e-6) {
      bestScore = score;
      best = {
        ok: true,
        position: [px, board.position[1] + BOARD_TOP, pz],
        rotation,
        holes,
        warnings,
      };
    }
  }

  if (!best) {
    return {
      ok: false,
      warnings,
      error: "The leads of this part do not span two holes. Try another position or a different orientation.",
    };
  }

  // Warn about electrically ineffective placements, but do not block them: a
  // deliberate short is a valid teaching mistake.
  const nodes = new Set(Object.values(best.holes!).map((id) => holeNodeId(getHole(id)!, board)));
  if (nodes.size < Object.keys(best.holes!).length) {
    warnings.push("Two or more leads share one node. That part is shorted out by the board.");
  }
  const railPresent = Object.values(best.holes!).some((id) => getHole(id)!.kind === "rail");
  if (railPresent) warnings.push("A lead is in a power-rail hole.");
  return best;
}

function angleDistance(a: number, b: number) {
  const twoPi = Math.PI * 2;
  let d = (a - b) % twoPi;
  if (d > Math.PI) d -= twoPi;
  if (d < -Math.PI) d += twoPi;
  return d;
}

/** Which holes are taken by the leads of mounted components. */
export function occupiedHoles(
  components: PlacedComponent[],
  boards: PlacedBreadboard[],
): Map<string, { componentId: string; pinId: string; holeId: string }> {
  const taken = new Map<string, { componentId: string; pinId: string; holeId: string }>();
  for (const component of components) {
    if (!component.mount) continue;
    if (!boards.some((b) => b.id === component.mount!.breadboardId)) continue;
    for (const [pinId, holeId] of Object.entries(component.mount.holes)) {
      taken.set(`${component.mount.breadboardId}:${holeId}`, {
        componentId: component.id,
        pinId,
        holeId,
      });
    }
  }
  return taken;
}

/** Hole and node statistics for the inspector. */
export function boardStats(board: PlacedBreadboard, components: PlacedComponent[]) {
  const taken = occupiedHoles(components, [board]);
  return {
    holes: HOLE_COUNT,
    nodes: nodeCount(board),
    terminals: TERMINAL_HOLE_COUNT,
    rails: RAIL_HOLE_COUNT,
    occupied: [...taken.keys()].filter((key) => key.startsWith(`${board.id}:`)).length,
  };
}

export function describeHole(hole: Hole): string {
  if (hole.kind === "rail") {
    const name =
      hole.rail === "TP"
        ? "Top + rail"
        : hole.rail === "TN"
          ? "Top − rail"
          : hole.rail === "BP"
            ? "Bottom + rail"
            : "Bottom − rail";
    return `${name} — point ${hole.column}`;
  }
  return `Row ${hole.row} — Column ${hole.column}`;
}

/** Short label used on the printed board silkscreen. */
export function columnLabel(column: number): string {
  return column % 5 === 0 ? String(column) : "";
}
