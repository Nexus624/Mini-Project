"use client";

import React, { useMemo } from "react";
import { RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import type { PlacedBreadboard } from "@/types/components";
import {
  BOARD_DEPTH,
  BOARD_THICKNESS,
  BOARD_TOP,
  BOARD_WIDTH,
  COLUMNS,
  HOLES,
  PITCH,
  RAIL_Z,
  TOP_ROWS,
} from "@/lib/breadboard";

/* ------------------------------ silkscreen ------------------------------- */

const INK = "#b8b4a8";
const RED = "#c0392b";
const BLUE = "#2b5f9e";

function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Printed artwork for the top of the board: rail stripes, +/− marks, row
 * letters and column numbers. Drawn to a canvas so the ink sits in the plastic
 * surface instead of floating above it.
 */
function breadboardTexture(): THREE.CanvasTexture {
  const width = 2048;
  const height = Math.round((width * BOARD_DEPTH) / BOARD_WIDTH);
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d")!;

  const px = (x: number) => ((x + BOARD_WIDTH / 2) / BOARD_WIDTH) * width;
  const pz = (z: number) => ((z + BOARD_DEPTH / 2) / BOARD_DEPTH) * height;

  ctx.fillStyle = "#efece2";
  ctx.fillRect(0, 0, width, height);

  // subtle moulding grain
  const rnd = mulberry32(7);
  ctx.globalAlpha = 0.05;
  for (let i = 0; i < 2600; i++) {
    ctx.fillStyle = rnd() > 0.5 ? "#ffffff" : "#b8b2a2";
    ctx.fillRect(rnd() * width, rnd() * height, 2, 2);
  }
  ctx.globalAlpha = 1;

  // centre channel: recessed divider between the two terminal strips
  const gapTop = pz(-0.04);
  const gapBottom = pz(0.04);
  const gradient = ctx.createLinearGradient(0, gapTop, 0, gapBottom);
  gradient.addColorStop(0, "#cfcabc");
  gradient.addColorStop(0.5, "#b9b4a5");
  gradient.addColorStop(1, "#cfcabc");
  ctx.fillStyle = gradient;
  ctx.fillRect(px(-BOARD_WIDTH / 2 + 0.08), gapTop, px(BOARD_WIDTH / 2 - 0.08) - px(-BOARD_WIDTH / 2 + 0.08), gapBottom - gapTop);
  ctx.strokeStyle = "rgba(90,86,76,0.35)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(px(-BOARD_WIDTH / 2 + 0.08), gapTop);
  ctx.lineTo(px(BOARD_WIDTH / 2 - 0.08), gapTop);
  ctx.moveTo(px(-BOARD_WIDTH / 2 + 0.08), gapBottom);
  ctx.lineTo(px(BOARD_WIDTH / 2 - 0.08), gapBottom);
  ctx.stroke();

  // power rail stripes
  const railLine = (z: number, color: string) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = 3;
    ctx.globalAlpha = 0.85;
    ctx.beginPath();
    ctx.moveTo(px(-BOARD_WIDTH / 2 + 0.14), pz(z));
    ctx.lineTo(px(BOARD_WIDTH / 2 - 0.14), pz(z));
    ctx.stroke();
    ctx.globalAlpha = 1;
  };
  railLine(RAIL_Z.TP, RED);
  railLine(RAIL_Z.TN, BLUE);
  railLine(RAIL_Z.BN, BLUE);
  railLine(RAIL_Z.BP, RED);

  // + / − marks beside the rail holes
  const railMark = (z: number, sign: string, color: string) => {
    ctx.fillStyle = color;
    ctx.font = `600 ${Math.round(height * 0.026)}px "Inter", system-ui, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    for (let i = 1; i <= 50; i += 5) {
      const x = (i - 25.5) * PITCH;
      ctx.fillText(sign, px(x), pz(z) - height * 0.026);
    }
  };
  railMark(RAIL_Z.TP, "+", RED);
  railMark(RAIL_Z.TN, "−", BLUE);
  railMark(RAIL_Z.BN, "−", BLUE);
  railMark(RAIL_Z.BP, "+", RED);

  // row letters on both sides
  ctx.fillStyle = "#55514a";
  ctx.font = `600 ${Math.round(height * 0.042)}px "Inter", system-ui, sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const letterZ = [-0.5, -0.4, -0.3, -0.2, -0.1, 0.1, 0.2, 0.3, 0.4, 0.5];
  const letters = ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J"];
  letters.forEach((letter, index) => {
    ctx.fillText(letter, px(-BOARD_WIDTH / 2 + 0.085), pz(letterZ[index]));
    ctx.fillText(letter, px(BOARD_WIDTH / 2 - 0.085), pz(letterZ[index]));
  });

  // column numbers every five holes, above and below the strips
  ctx.font = `600 ${Math.round(height * 0.028)}px "Inter", system-ui, sans-serif`;
  ctx.fillStyle = "#67624f";
  for (let column = 5; column <= COLUMNS; column += 5) {
    const x = (column - (COLUMNS + 1) / 2) * PITCH;
    ctx.fillText(String(column), px(x), pz(-0.575));
    ctx.fillText(String(column), px(x), pz(0.575));
  }

  // moulded corner marks
  ctx.strokeStyle = "rgba(120,115,102,0.35)";
  ctx.lineWidth = 2;
  ctx.strokeRect(px(-BOARD_WIDTH / 2 + 0.05), pz(-BOARD_DEPTH / 2 + 0.05), px(BOARD_WIDTH - 0.1) - px(0), pz(BOARD_DEPTH - 0.1) - pz(0));

  const texture = new THREE.CanvasTexture(canvas);
  texture.anisotropy = 8;
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/* -------------------------------- model ---------------------------------- */

const holePositions = HOLES.map((hole) => [hole.x, hole.z] as [number, number]);

/** Write one translate/rotate per hole into an instanced mesh. */
function fillHoleMatrices(mesh: THREE.InstancedMesh, tilt: number) {
  const matrix = new THREE.Matrix4();
  const quaternion = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), tilt);
  const scale = new THREE.Vector3(1, 1, 1);
  holePositions.forEach(([x, z], index) => {
    matrix.compose(new THREE.Vector3(x, 0, z), quaternion, scale);
    mesh.setMatrixAt(index, matrix);
  });
  mesh.instanceMatrix.needsUpdate = true;
  mesh.computeBoundingSphere();
}

export interface BreadboardModelProps {
  board: PlacedBreadboard;
  /** Hole ids to draw a highlight ring around (hovered group / node). */
  highlight?: string[];
  /** Hole ids that hold a lead. */
  occupied?: string[];
  showInternal?: boolean;
  onHoleOver?: (holeId: string | null) => void;
  onHoleClick?: (holeId: string) => void;
  onHoleDown?: (holeId: string) => void;
}

export function BreadboardModel({
  board,
  highlight = [],
  occupied = [],
  showInternal = false,
  onHoleOver,
  onHoleClick,
  onHoleDown,
}: BreadboardModelProps) {
  const texture = useMemo(() => breadboardTexture(), []);

  const holeGeometry = useMemo(() => new THREE.CylinderGeometry(0.027, 0.027, 0.038, 12), []);
  const contactGeometry = useMemo(() => new THREE.CylinderGeometry(0.014, 0.011, 0.03, 10), []);
  const rimGeometry = useMemo(() => new THREE.TorusGeometry(0.0265, 0.0045, 4, 14), []);

  const highlightSet = useMemo(() => new Set(highlight), [highlight]);
  const highlightHoles = useMemo(
    () => HOLES.filter((hole) => highlightSet.has(hole.id)),
    [highlightSet],
  );

  const handleMove = (event: { instanceId?: number; stopPropagation: () => void }) => {
    event.stopPropagation();
    if (event.instanceId === undefined) return;
    onHoleOver?.(HOLES[event.instanceId]?.id ?? null);
  };

  const pick = (event: { instanceId?: number; stopPropagation: () => void }, action?: "click" | "down") => {
    event.stopPropagation();
    if (event.instanceId === undefined) return;
    const hole = HOLES[event.instanceId];
    if (!hole) return;
    if (action === "down") onHoleDown?.(hole.id);
    else onHoleClick?.(hole.id);
  };

  return (
    <group>
      {/* body: white plastic with softened edges */}
      <RoundedBox
        args={[BOARD_WIDTH, BOARD_THICKNESS, BOARD_DEPTH]}
        radius={0.035}
        smoothness={3}
        position={[0, BOARD_THICKNESS / 2, 0]}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial color="#eeece4" roughness={0.52} metalness={0.02} />
      </RoundedBox>

      {/* moulded feet so the board stands like a real part */}
      {[-1, 1].map((side) => (
        <RoundedBox
          key={side}
          args={[BOARD_WIDTH * 0.9, 0.012, 0.24]}
          radius={0.005}
          smoothness={2}
          position={[0, 0.006, side * (BOARD_DEPTH / 2 - 0.3)]}
          castShadow
        >
          <meshStandardMaterial color="#dcd9cf" roughness={0.7} />
        </RoundedBox>
      ))}

      {/* recessed centre channel walls */}
      {[-1, 1].map((side) => (
        <mesh key={side} position={[0, BOARD_TOP + 0.002, side * 0.041]} receiveShadow>
          <boxGeometry args={[BOARD_WIDTH - 0.16, 0.012, 0.008]} />
          <meshStandardMaterial color="#b5b0a1" roughness={0.8} />
        </mesh>
      ))}

      {/* printed ink */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, BOARD_TOP + 0.0006, 0]} receiveShadow>
        <planeGeometry args={[BOARD_WIDTH, BOARD_DEPTH]} />
        <meshStandardMaterial map={texture} roughness={0.6} metalness={0.02} />
      </mesh>

      {/* 830 individual holes: recessed socket, metal contact, moulded rim */}
      <instancedMesh
        ref={(mesh) => {
          if (mesh) fillHoleMatrices(mesh, 0);
        }}
        args={[holeGeometry, undefined, HOLES.length]}
        position={[0, BOARD_TOP - 0.014, 0]}
        onPointerMove={handleMove}
        onPointerOut={() => onHoleOver?.(null)}
        onPointerDown={(event) => pick(event, "down")}
        onClick={(event) => pick(event, "click")}
        castShadow={false}
      >
        <meshStandardMaterial color="#2b2822" roughness={0.9} metalness={0.08} attach="material" />
      </instancedMesh>

      <instancedMesh
        ref={(mesh) => {
          if (mesh) fillHoleMatrices(mesh, 0);
        }}
        args={[contactGeometry, undefined, HOLES.length]}
        position={[0, BOARD_TOP - 0.021, 0]}
        raycast={() => null}
      >
        <meshStandardMaterial color="#6b5f4a" roughness={0.38} metalness={0.85} attach="material" />
      </instancedMesh>

      <instancedMesh
        ref={(mesh) => {
          if (mesh) fillHoleMatrices(mesh, -Math.PI / 2);
        }}
        args={[rimGeometry, undefined, HOLES.length]}
        position={[0, BOARD_TOP + 0.001, 0]}
        raycast={() => null}
      >
        <meshStandardMaterial color="#fffdf5" roughness={0.45} attach="material" />
      </instancedMesh>

      {/* leads that are already inserted sit in the hole */}
      {occupied.map((holeId) => {
        const hole = HOLES.find((h) => h.id === holeId);
        if (!hole) return null;
        return (
          <mesh key={holeId} position={[hole.x, BOARD_TOP + 0.004, hole.z]} raycast={() => null}>
            <cylinderGeometry args={[0.02, 0.016, 0.02, 8]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.9} roughness={0.35} />
          </mesh>
        );
      })}

      {/* highlight rings for the hovered node */}
      {highlightHoles.map((hole) => (
        <mesh
          key={hole.id}
          position={[hole.x, BOARD_TOP + 0.0035, hole.z]}
          rotation={[-Math.PI / 2, 0, 0]}
          raycast={() => null}
        >
          <ringGeometry args={[0.026, 0.038, 18]} />
          <meshBasicMaterial
            color={hole.kind === "rail" ? "#f59e0b" : "#22d3ee"}
            transparent
            opacity={0.75}
            depthWrite={false}
          />
        </mesh>
      ))}

      {/* teaching overlay: every strip and rail in one colour */}
      {showInternal && (
        <InternalConnections splitRails={board.splitRails} />
      )}
    </group>
  );
}

/**
 * Draws one translucent bar per node so students can see what is connected.
 * Terminal strips share a colour per column; rails show their split point.
 */
function InternalConnections({ splitRails }: { splitRails: boolean }) {
  const strips = useMemo(() => {
    const items: { key: string; x: number; z: number; width: number; color: string }[] = [];
    for (let column = 1; column <= COLUMNS; column++) {
      const x = (column - (COLUMNS + 1) / 2) * PITCH;
      const color = column % 2 === 0 ? "#22d3ee" : "#38bdf8";
      items.push({ key: `u${column}`, x, z: -0.3, width: 0.085, color });
      items.push({ key: `l${column}`, x, z: 0.3, width: 0.085, color });
    }
    return items;
  }, []);

  return (
    <group>
      {strips.map((strip) => (
        <mesh
          key={strip.key}
          rotation={[-Math.PI / 2, 0, 0]}
          position={[strip.x, BOARD_TOP + 0.0012, strip.z]}
          raycast={() => null}
        >
          <planeGeometry args={[strip.width, 0.5]} />
          <meshBasicMaterial color={strip.color} transparent opacity={0.35} depthWrite={false} />
        </mesh>
      ))}
      {(Object.keys(RAIL_Z) as (keyof typeof RAIL_Z)[]).map((rail) => {
        const color = rail === "TP" || rail === "BP" ? "#f87171" : "#60a5fa";
        const halfWidth = BOARD_WIDTH / 2 - 0.25;
        const parts = splitRails ? [-1, 1] : [0];
        return parts.map((side) => (
          <mesh
            key={`${rail}-${side}`}
            rotation={[-Math.PI / 2, 0, 0]}
            position={[splitRails ? (side * halfWidth) / 2 : 0, BOARD_TOP + 0.0012, RAIL_Z[rail]]}
            raycast={() => null}
          >
            <planeGeometry args={[splitRails ? halfWidth : halfWidth * 2, 0.06]} />
            <meshBasicMaterial color={color} transparent opacity={0.38} depthWrite={false} />
          </mesh>
        ));
      })}
    </group>
  );
}

/** Approximate outline used when the board is an obstacle for wire routing. */
export const BREADBOARD_FOOTPRINT: [number, number] = [BOARD_WIDTH, BOARD_DEPTH];
export const BREADBOARD_HEIGHT = BOARD_TOP;
export const TERMINAL_ROW_COUNT = TOP_ROWS.length;
