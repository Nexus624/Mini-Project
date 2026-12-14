import * as THREE from "three";
import { BOARD_DEPTH, BOARD_WIDTH, localToWorld, worldToLocal } from "@/lib/breadboard";
import type { PlacedBreadboard } from "@/types/components";


/**
 * Jumper router for the breadboard.
 *
 * A real jumper is short: it rises out of one hole, runs in straight horizontal
 * or vertical segments just above the plastic, then drops into the target hole.
 * This router works in the local frame of the board, so the rows and columns of
 * the board stay the axes of the route even when the board is turned.
 *
 * Rules kept here:
 * - both ends stay exactly on the hole or pin they are connected to,
 * - the last part of the route is vertical, so the wire enters the hole,
 * - one low lane per wire keeps parallel runs apart, and crossings are scored
 *   so a route that passes over a part is only taken when the other options
 *   are worse.
 */

const BASE_HEIGHT = 0.24;
const LANE_STEP = 0.03;
const BEND_RADIUS = 0.045;
const LANES = 6;
const PART_PENALTY = 7;
const CROSS_PENALTY = 4;
const OUTSIDE_PENALTY = 0.35;

export function jumperLane(index: number): number {
  return BASE_HEIGHT + (index % LANES) * LANE_STEP;
}

export interface JumperInput {
  /** Exact world position of the first end. */
  a: THREE.Vector3;
  /** Exact world position of the second end. */
  b: THREE.Vector3;
  /** Board that gives the route its axes. */
  board: PlacedBreadboard;
  /** Height above the board top for the horizontal run. */
  lane: number;
  /** Local board coordinates of holes that hold a lead (body of a part). */
  obstacles: Array<[number, number]>;
}

interface Segment {
  x1: number;
  z1: number;
  x2: number;
  z2: number;
  lane: number;
}

function segmentsOf(points: Array<[number, number]>, lane: number): Segment[] {
  const out: Segment[] = [];
  for (let i = 1; i < points.length; i++) {
    const [x1, z1] = points[i - 1];
    const [x2, z2] = points[i];
    if (Math.abs(x1 - x2) < 1e-6 && Math.abs(z1 - z2) < 1e-6) continue;
    out.push({ x1, z1, x2, z2, lane });
  }
  return out;
}

function crosses(a: Segment, b: Segment): boolean {
  // Axis-aligned segments only. A crossing is a horizontal segment that spans
  // the other's x and a vertical segment that spans the other's z.
  const aHorizontal = Math.abs(a.z1 - a.z2) < 1e-6;
  const bHorizontal = Math.abs(b.z1 - b.z2) < 1e-6;
  if (aHorizontal === bHorizontal) {
    // Collinear overlap on the same lane would hide one wire under the other.
    if (aHorizontal && Math.abs(a.z1 - b.z1) < 1e-6) {
      const [a0, a1] = [Math.min(a.x1, a.x2), Math.max(a.x1, a.x2)];
      const [b0, b1] = [Math.min(b.x1, b.x2), Math.max(b.x1, b.x2)];
      return Math.min(a1, b1) - Math.max(a0, b0) > 0.02;
    }
    if (!aHorizontal && Math.abs(a.x1 - b.x1) < 1e-6) {
      const [a0, a1] = [Math.min(a.z1, a.z2), Math.max(a.z1, a.z2)];
      const [b0, b1] = [Math.min(b.z1, b.z2), Math.max(b.z1, b.z2)];
      return Math.min(a1, b1) - Math.max(a0, b0) > 0.02;
    }
    return false;
  }
  const h = aHorizontal ? a : b;
  const v = aHorizontal ? b : a;
  const minX = Math.min(h.x1, h.x2);
  const maxX = Math.max(h.x1, h.x2);
  const minZ = Math.min(v.z1, v.z2);
  const maxZ = Math.max(v.z1, v.z2);
  return v.x1 > minX + 0.01 && v.x1 < maxX - 0.01 && h.z1 > minZ + 0.01 && h.z1 < maxZ - 0.01;
}

function distanceToSegment(px: number, pz: number, x1: number, z1: number, x2: number, z2: number): number {
  const dx = x2 - x1;
  const dz = z2 - z1;
  const lengthSq = dx * dx + dz * dz;
  const t = lengthSq === 0 ? 0 : Math.max(0, Math.min(1, ((px - x1) * dx + (pz - z1) * dz) / lengthSq));
  return Math.hypot(px - (x1 + t * dx), pz - (z1 + t * dz));
}

function pathCost(
  points: Array<[number, number]>,
  lane: number,
  obstacles: Array<[number, number]>,
  prior: Segment[],
): number {
  let cost = 0;
  const segments = segmentsOf(points, lane);
  for (const segment of segments) {
    cost += Math.abs(segment.x1 - segment.x2) + Math.abs(segment.z1 - segment.z2);
    for (const [ox, oz] of obstacles) {
      if (distanceToSegment(ox, oz, segment.x1, segment.z1, segment.x2, segment.z2) < 0.09) {
        cost += PART_PENALTY;
      }
    }
    for (const other of prior) {
      if (Math.abs(other.lane - lane) > 0.005) continue;
      if (crosses(segment, other)) cost += CROSS_PENALTY;
    }
    const beyondX = Math.max(0, Math.abs(segment.x1) - BOARD_WIDTH / 2, Math.abs(segment.x2) - BOARD_WIDTH / 2);
    const beyondZ = Math.max(0, Math.abs(segment.z1) - BOARD_DEPTH / 2, Math.abs(segment.z2) - BOARD_DEPTH / 2);
    cost += (beyondX + beyondZ) * OUTSIDE_PENALTY;
  }
  return cost;
}

/**
 * Route all board jumpers in one pass. Each wire is scored against the routes
 * already placed, so later wires avoid the lanes and the areas that are busy.
 */
/**
 * Small elbow at every corner. Unlike the bench router this never removes a
 * short segment, because a short vertical segment is exactly how a jumper
 * leaves its hole.
 */
function roundEverything(points: THREE.Vector3[], radius: number): THREE.Vector3[] {
  if (points.length < 3) return points;
  const out: THREE.Vector3[] = [points[0].clone()];
  for (let i = 1; i < points.length - 1; i++) {
    const prev = points[i - 1];
    const cur = points[i];
    const next = points[i + 1];
    const r = Math.min(radius, cur.distanceTo(prev) / 2.4, cur.distanceTo(next) / 2.4);
    if (r < 0.008) {
      out.push(cur.clone());
      continue;
    }
    const start = cur.clone().add(prev.clone().sub(cur).normalize().multiplyScalar(r));
    const end = cur.clone().add(next.clone().sub(cur).normalize().multiplyScalar(r));
    const curve = new THREE.QuadraticBezierCurve3(start, cur.clone(), end);
    out.push(start);
    for (let step = 1; step <= 3; step++) out.push(curve.getPoint(step / 4));
    out.push(end);
  }
  out.push(points[points.length - 1].clone());
  return out;
}

export function routeJumpers(inputs: JumperInput[]): Map<number, THREE.Vector3[]> {
  const routes = new Map<number, THREE.Vector3[]>();
  const placed: Segment[] = [];

  inputs.forEach((input, index) => {
    const board = input.board;
    const [ax, , az] = worldToLocal(board, [input.a.x, input.a.y, input.a.z]);
    const [bx, , bz] = worldToLocal(board, [input.b.x, input.b.y, input.b.z]);
    const lane = input.lane;

    const options: Array<Array<[number, number]>> = [
      [
        [ax, az],
        [bx, az],
        [bx, bz],
      ],
      [
        [ax, az],
        [ax, bz],
        [bx, bz],
      ],
    ];

    let best = options[0];
    let bestCost = Infinity;
    for (const option of options) {
      const cost = pathCost(option, lane, input.obstacles, placed);
      if (cost < bestCost - 1e-6) {
        bestCost = cost;
        best = option;
      }
    }

    // Local polyline: rise out of A, run on the lane, drop into B.
    const local: Array<[number, number, number]> = [
      [ax, input.a.y - board.position[1], az],
      [ax, lane, az],
      ...best.slice(1, -1).map(([x, z]) => [x, lane, z] as [number, number, number]),
      [bx, lane, bz],
      [bx, input.b.y - board.position[1], bz],
    ];

    // Drop repeated points but keep every corner: the two short vertical posts
    // at the ends are what make the wire leave and enter the hole straight up.
    const world: THREE.Vector3[] = [];
    for (const [x, y, z] of local) {
      const point = new THREE.Vector3(...localToWorld(board, [x, y, z]));
      if (world.length > 0 && point.distanceTo(world[world.length - 1]) < 0.004) continue;
      world.push(point);
    }
    // Keep the exact endpoint positions so the wire never floats near a hole.
    world[0].copy(input.a);
    world[world.length - 1].copy(input.b);

    routes.set(index, roundEverything(world, BEND_RADIUS));
    for (const segment of segmentsOf(best, lane)) placed.push(segment);
  });

  return routes;
}
