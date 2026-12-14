import * as THREE from "three";

/**
 * Orthogonal wire router for the 3D workbench.
 *
 * Wires are routed on a coarse grid over the bench so that every visible
 * segment is horizontal or vertical, bends are rounded, and component bodies
 * are avoided. A small per-wire height lane keeps parallel runs and the rare
 * unavoidable crossing visually separate. The electrical graph is never
 * changed here: the endpoints are the exact world positions of the two pins.
 */

export const GRID_STEP = 0.5;
const CLEARANCE = 0.22;
const TURN_COST = 0.55;
const CROSS_COST = 0.35;
const SOFT_PENALTY = 0.9;
const LANE_HEIGHT = 0.22;
const LANE_SPACING = 0.035;
const LANES = 5;

export interface RouterBox {
  id: string;
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  /** Tall parts (antennas, instruments) are never crossed, low parts may be. */
  hard: boolean;
}

/**
 * A wire runs in the air a few centimetres above the bench, so short parts can
 * be passed over. Antennas and tall instruments are real obstacles.
 */
export function footprint(
  id: string,
  position: [number, number, number],
  rotation: number,
  size: [number, number, number],
  tall: boolean,
): RouterBox {
  const [w, , d] = size;
  const cos = Math.abs(Math.cos(rotation));
  const sin = Math.abs(Math.sin(rotation));
  const hx = (w * cos + d * sin) / 2;
  const hz = (w * sin + d * cos) / 2;
  return {
    id,
    minX: position[0] - hx - CLEARANCE,
    maxX: position[0] + hx + CLEARANCE,
    minZ: position[2] - hz - CLEARANCE,
    maxZ: position[2] + hz + CLEARANCE,
    hard: tall,
  };
}

interface Grid {
  minX: number;
  minZ: number;
  cols: number;
  rows: number;
  blocked: Uint8Array;
  used: Uint8Array;
}

function makeGrid(boxes: RouterBox[], exempt: Set<string>): Grid {
  let minX = -14;
  let maxX = 14;
  let minZ = -8;
  let maxZ = 8;
  const cols = Math.ceil((maxX - minX) / GRID_STEP);
  const rows = Math.ceil((maxZ - minZ) / GRID_STEP);
  const blocked = new Uint8Array(cols * rows);
  const used = new Uint8Array(cols * rows);

  for (const box of boxes) {
    if (exempt.has(box.id)) continue;
    const i0 = Math.max(0, Math.floor((box.minX - minX) / GRID_STEP));
    const i1 = Math.min(cols - 1, Math.ceil((box.maxX - minX) / GRID_STEP));
    const j0 = Math.max(0, Math.floor((box.minZ - minZ) / GRID_STEP));
    const j1 = Math.min(rows - 1, Math.ceil((box.maxZ - minZ) / GRID_STEP));
    for (let j = j0; j <= j1; j++) {
      for (let i = i0; i <= i1; i++) {
        const cell = j * cols + i;
        blocked[cell] = box.hard ? 255 : Math.max(blocked[cell], SOFT_PENALTY);
      }
    }
  }

  return { minX, minZ, cols, rows, blocked, used };
}

const DIRS: Array<[number, number]> = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
];

interface HeapItem {
  key: number;
  state: number;
}

class MinHeap {
  private items: HeapItem[] = [];

  get size() {
    return this.items.length;
  }

  push(item: HeapItem) {
    const items = this.items;
    items.push(item);
    let i = items.length - 1;
    while (i > 0) {
      const parent = (i - 1) >> 1;
      if (items[parent].key <= items[i].key) break;
      [items[parent], items[i]] = [items[i], items[parent]];
      i = parent;
    }
  }

  pop(): HeapItem | undefined {
    const items = this.items;
    if (items.length === 0) return undefined;
    const top = items[0];
    const last = items.pop() as HeapItem;
    if (items.length > 0) {
      items[0] = last;
      let i = 0;
      for (;;) {
        const l = i * 2 + 1;
        const r = l + 1;
        let smallest = i;
        if (l < items.length && items[l].key < items[smallest].key) smallest = l;
        if (r < items.length && items[r].key < items[smallest].key) smallest = r;
        if (smallest === i) break;
        [items[smallest], items[i]] = [items[i], items[smallest]];
        i = smallest;
      }
    }
    return top;
  }
}

interface RouteResult {
  points: THREE.Vector3[];
  cells: number[];
}

/**
 * A* on a 4-connected grid. The state includes the travel direction, so the
 * search naturally produces long straight runs with a small number of bends.
 */
function search(grid: Grid, startCell: number, goalCell: number): number[] | null {
  const { cols, rows, blocked, used } = grid;
  const stateCount = cols * rows * 4;
  const gScore = new Float32Array(stateCount).fill(Infinity);
  const cameFrom = new Int32Array(stateCount).fill(-1);
  const closed = new Uint8Array(stateCount);
  const heap = new MinHeap();

  const si = startCell % cols;
  const sj = Math.floor(startCell / cols);
  const gi = goalCell % cols;
  const gj = Math.floor(goalCell / cols);

  const heuristic = (i: number, j: number) => Math.abs(i - gi) + Math.abs(j - gj);

  for (let dir = 0; dir < 4; dir++) {
    const [dx, dy] = DIRS[dir];
    // Leaving the pin in a direction that points away from the target creates
    // a pointless S-bend, so those headings start with a small penalty.
    const away = dx * (gi - si) + dy * (gj - sj) < 0 ? 1.4 : 0;
    const state = startCell * 4 + dir;
    gScore[state] = away;
    heap.push({ key: away + heuristic(si, sj), state });
  }

  let bestGoal = -1;
  let bestGoalCost = Infinity;

  while (heap.size > 0) {
    const item = heap.pop() as HeapItem;
    const state = item.state;
    if (closed[state]) continue;
    closed[state] = 1;

    const cell = state >> 2;
    const dir = state & 3;
    const cost = gScore[state];
    if (cell === goalCell && cost < bestGoalCost) {
      bestGoal = state;
      bestGoalCost = cost;
    }
    if (cost > bestGoalCost) continue;

    const i = cell % cols;
    const j = (cell - i) / cols;

    for (let nextDir = 0; nextDir < 4; nextDir++) {
      if (nextDir === (dir ^ 1)) continue; // no instant reversal
      const [dx, dy] = DIRS[nextDir];
      const ni = i + dx;
      const nj = j + dy;
      if (ni < 0 || nj < 0 || ni >= cols || nj >= rows) continue;
      const nextCell = nj * cols + ni;
      if (blocked[nextCell] === 255 && nextCell !== goalCell) continue;
      const turn = nextDir === dir ? 0 : TURN_COST;
      const busy = used[nextCell] * CROSS_COST;
      const nextState = nextCell * 4 + nextDir;
      const tentative = cost + 1 + turn + busy + blocked[nextCell];
      if (tentative < gScore[nextState]) {
        gScore[nextState] = tentative;
        cameFrom[nextState] = state;
        heap.push({ key: tentative + heuristic(ni, nj), state: nextState });
      }
    }
  }

  if (bestGoal < 0) return null;

  const cells: number[] = [];
  let state = bestGoal;
  while (state >= 0) {
    cells.push(state >> 2);
    state = cameFrom[state];
  }
  cells.reverse();
  return cells;
}

function cellCentre(grid: Grid, cell: number): [number, number] {
  const i = cell % grid.cols;
  const j = (cell - i) / grid.cols;
  return [grid.minX + (i + 0.5) * GRID_STEP, grid.minZ + (j + 0.5) * GRID_STEP];
}

function cellOf(grid: Grid, x: number, z: number): number {
  const i = Math.min(grid.cols - 1, Math.max(0, Math.round((x - grid.minX) / GRID_STEP - 0.5)));
  const j = Math.min(grid.rows - 1, Math.max(0, Math.round((z - grid.minZ) / GRID_STEP - 0.5)));
  return j * grid.cols + i;
}

/**
 * Remove points that continue in the same direction, and drop micro-steps
 * shorter than a quarter of the routing grid so the wire never staircases
 * next to a pin.
 */
function simplify(points: THREE.Vector3[]): THREE.Vector3[] {
  if (points.length < 3) return points;
  const out: THREE.Vector3[] = [points[0]];
  for (let i = 1; i < points.length - 1; i++) {
    const prev = out[out.length - 1];
    const cur = points[i];
    const next = points[i + 1];
    if (cur.distanceTo(prev) < 0.28) continue;
    const a = new THREE.Vector3().subVectors(cur, prev).normalize();
    const b = new THREE.Vector3().subVectors(next, cur).normalize();
    if (a.dot(b) > 0.999) continue;
    out.push(cur);
  }
  out.push(points[points.length - 1]);
  return out;
}

/** Build a rounded polyline: every corner becomes a small quadratic elbow. */
export function roundPath(points: THREE.Vector3[], radius = 0.16, segments = 5): THREE.Vector3[] {
  const pts = simplify(points);
  if (pts.length < 3) return pts;
  const out: THREE.Vector3[] = [pts[0].clone()];

  for (let i = 1; i < pts.length - 1; i++) {
    const prev = pts[i - 1];
    const cur = pts[i];
    const next = pts[i + 1];
    const dPrev = cur.distanceTo(prev);
    const dNext = cur.distanceTo(next);
    const r = Math.min(radius, dPrev / 2, dNext / 2);
    if (r < 0.01) {
      out.push(cur.clone());
      continue;
    }
    const a = cur.clone().add(prev.clone().sub(cur).normalize().multiplyScalar(r));
    const b = cur.clone().add(next.clone().sub(cur).normalize().multiplyScalar(r));
    const curve = new THREE.QuadraticBezierCurve3(a, cur.clone(), b);
    for (let s = 0; s <= segments; s++) out.push(curve.getPoint(s / segments));
  }

  out.push(pts[pts.length - 1].clone());
  return out;
}

export function laneHeight(index: number): number {
  return LANE_HEIGHT + (index % LANES) * LANE_SPACING;
}

export interface WireRouteInput {
  /** Exact world position of the source pin. */
  a: THREE.Vector3;
  /** Exact world position of the destination pin. */
  b: THREE.Vector3;
  /** Height lane for this wire, from laneHeight(). */
  lane: number;
  fromId: string;
  toId: string;
}

export interface WireRoute {
  points: THREE.Vector3[];
  /** Grid cells used, so later wires can spread away from earlier ones. */
  cells: number[];
}

/**
 * Route every wire in one pass, shortest first, so short local links get the
 * direct path and long links take the free space around them.
 */
export function routeWires(wires: WireRouteInput[], boxes: RouterBox[]): Map<number, WireRoute> {
  const order = wires
    .map((w, index) => ({ index, length: Math.abs(w.a.x - w.b.x) + Math.abs(w.a.z - w.b.z) }))
    .sort((p, q) => p.length - q.length);

  const results = new Map<number, WireRoute>();

  for (const { index } of order) {
    const wire = wires[index];
    const exempt = new Set([wire.fromId, wire.toId]);
    const grid = makeGrid(boxes, exempt);

    const startCell = cellOf(grid, wire.a.x, wire.a.z);
    const goalCell = cellOf(grid, wire.b.x, wire.b.z);
    grid.blocked[startCell] = 0;
    grid.blocked[goalCell] = 0;

    const cells = search(grid, startCell, goalCell);
    const lane = wire.lane;

    let points: THREE.Vector3[];
    if (!cells || cells.length === 0) {
      // No free path around the obstacles: a gentle arc over the bench reads as
      // a hand-formed lead, where a rectangular detour would look like a fault.
      const mid = wire.a.clone().add(wire.b).multiplyScalar(0.5);
      const arc = Math.min(1.6, 0.3 + wire.a.distanceTo(wire.b) * 0.18);
      points = [
        wire.a.clone(),
        new THREE.Vector3(mid.x, lane + arc, mid.z),
        wire.b.clone(),
      ];
    } else {
      const [, firstZ] = cellCentre(grid, cells[0]);
      points = [wire.a.clone(), new THREE.Vector3(wire.a.x, lane, wire.a.z)];
      if (Math.abs(firstZ - wire.a.z) > 0.02) {
        points.push(new THREE.Vector3(wire.a.x, lane, firstZ));
      }
      for (const cell of cells) {
        const [x, z] = cellCentre(grid, cell);
        points.push(new THREE.Vector3(x, lane, z));
      }
      points.push(new THREE.Vector3(wire.b.x, lane, wire.b.z));
      points.push(wire.b.clone());
    }

    const rounded = roundPath(roundPath(points, 0.14, 4), 0.14, 4);

    for (const cell of cells ?? []) grid.used[cell] += 1;
    results.set(index, { points: rounded, cells: cells ?? [] });
  }

  return results;
}

