"use client";

import React, { useEffect, useMemo, useRef } from "react";
import { RoundedBox } from "@react-three/drei";
import * as THREE from "three";

/** Shared PBR material presets. Kept as plain prop objects so meshes reuse them cheaply. */
export const MAT = {
  metal: { color: "#c9d1d9", metalness: 0.95, roughness: 0.26 },
  solder: { color: "#b8c2cc", metalness: 0.9, roughness: 0.32 },
  copper: { color: "#b87333", metalness: 0.85, roughness: 0.38 },
  gold: { color: "#d4af37", metalness: 0.95, roughness: 0.28 },
  plasticBlack: { color: "#15181d", metalness: 0.05, roughness: 0.62 },
  plasticGrey: { color: "#3a4453", metalness: 0.12, roughness: 0.55 },
  plasticWhite: { color: "#e5e7eb", metalness: 0.05, roughness: 0.6 },
  ceramic: { color: "#d9c6a5", metalness: 0.04, roughness: 0.78 },
  epoxy: { color: "#101418", metalness: 0.08, roughness: 0.44 },
  aluminium: { color: "#b6c1cd", metalness: 0.92, roughness: 0.3 },
  rubber: { color: "#22262c", metalness: 0.02, roughness: 0.95 },
} as const;

/** Silk-screen textures are cached by text so repeated labels share one GPU texture. */
const silkCache = new Map<string, THREE.CanvasTexture>();

export function silkTexture(text: string, color = "#eef4fb"): THREE.CanvasTexture {
  const key = `${text}|${color}`;
  const cached = silkCache.get(key);
  if (cached) return cached;
  const canvas = document.createElement("canvas");
  canvas.width = 320;
  canvas.height = 80;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = color;
    ctx.font = "600 40px ui-monospace, SFMono-Regular, Menlo, monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, canvas.width / 2, canvas.height / 2 + 2);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  silkCache.set(key, texture);
  return texture;
}

export function Silk({
  text,
  position = [0, 0, 0],
  rotation = [-Math.PI / 2, 0, 0],
  width = 0.4,
  color = "#eef4fb",
  opacity = 0.92,
}: {
  text: string;
  position?: [number, number, number];
  rotation?: [number, number, number];
  width?: number;
  color?: string;
  opacity?: number;
}) {
  const texture = useMemo(() => silkTexture(text, color), [text, color]);
  return (
    <mesh position={position} rotation={rotation} raycast={() => null}>
      <planeGeometry args={[width, width * 0.25]} />
      <meshBasicMaterial map={texture} transparent opacity={opacity} depthWrite={false} toneMapped={false} />
    </mesh>
  );
}

const pinLabelCache = new Map<string, THREE.CanvasTexture>();

/**
 * A row of pin names printed on a textured strip. One texture carries a whole
 * header, so 19 labels cost one draw call and stay crisp at close range. The
 * names are turned 90 degrees, like the silkscreen of a real development board.
 */
export function PinLabels({
  names,
  width,
  depth,
  position,
  flip = false,
  color = "#eef2f7",
}: {
  names: string[];
  width: number;
  depth: number;
  position: [number, number, number];
  flip?: boolean;
  color?: string;
}) {
  const texture = useMemo(() => {
    const key = `${flip ? "f" : "n"}|${color}|${names.join(",")}`;
    const cached = pinLabelCache.get(key);
    if (cached) return cached;
    const canvas = document.createElement("canvas");
    canvas.width = 2048;
    canvas.height = 256;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = color;
      const cell = canvas.width / Math.max(1, names.length);
      // The label must stay inside its own 2.54 mm column, so the type size
      // follows the cell width instead of a fixed number.
      ctx.font = `600 ${Math.round(Math.min(84, cell * 0.72))}px ui-monospace, SFMono-Regular, Menlo, monospace`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      names.forEach((name, index) => {
        ctx.save();
        ctx.translate(cell * (index + 0.5), canvas.height / 2);
        ctx.rotate(flip ? Math.PI / 2 : -Math.PI / 2);
        ctx.fillText(name, 0, 0);
        ctx.restore();
      });
    }
    const result = new THREE.CanvasTexture(canvas);
    result.anisotropy = 4;
    result.needsUpdate = true;
    pinLabelCache.set(key, result);
    return result;
  }, [names, flip, color]);

  return (
    <mesh position={position} rotation={[-Math.PI / 2, 0, 0]} raycast={() => null}>
      <planeGeometry args={[width, depth]} />
      <meshBasicMaterial map={texture} transparent opacity={0.95} depthWrite={false} toneMapped={false} />
    </mesh>
  );
}

/* Deterministic PRNG so every board keeps the same copper artwork. */
function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const pcbCache = new Map<string, THREE.CanvasTexture>();

/**
 * Solder-mask surface with copper traces, gold pads and vias baked into one
 * texture. Cheaper than thousands of trace meshes and it reads correctly from
 * every camera angle.
 */
export function pcbTexture(mask: string, seed: number): THREE.CanvasTexture {
  const key = `${mask}|${seed}`;
  const cached = pcbCache.get(key);
  if (cached) return cached;

  const size = 512;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = mask;
    ctx.fillRect(0, 0, size, size);

    // faint mask mottling
    const rand = mulberry32(seed);
    ctx.fillStyle = "rgba(255,255,255,0.022)";
    for (let i = 0; i < 90; i++) {
      const x = rand() * size;
      const y = rand() * size;
      ctx.fillRect(x, y, 2 + rand() * 40, 1 + rand() * 2);
    }

    // copper traces: axis-aligned runs with 45-degree jogs
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    for (let t = 0; t < 34; t++) {
      let x = 20 + rand() * (size - 40);
      let y = 20 + rand() * (size - 40);
      const step = 12 + rand() * 46;
      ctx.beginPath();
      ctx.moveTo(x, y);
      const segments = 2 + Math.floor(rand() * 4);
      for (let s = 0; s < segments; s++) {
        if (rand() > 0.45) x += (rand() > 0.5 ? 1 : -1) * step * (0.6 + rand());
        else y += (rand() > 0.5 ? 1 : -1) * step * (0.6 + rand());
        ctx.lineTo(Math.max(8, Math.min(size - 8, x)), Math.max(8, Math.min(size - 8, y)));
      }
      ctx.strokeStyle = "rgba(206,152,86,0.17)";
      ctx.lineWidth = 2 + rand() * 3;
      ctx.stroke();
      // a matching solder-mask shadow edge keeps the trace from glowing
      ctx.strokeStyle = "rgba(0,0,0,0.16)";
      ctx.lineWidth = ctx.lineWidth + 1.6;
      ctx.globalCompositeOperation = "destination-over";
      ctx.stroke();
      ctx.globalCompositeOperation = "source-over";
    }

    // gold pads and vias
    for (let p = 0; p < 46; p++) {
      const x = 14 + rand() * (size - 28);
      const y = 14 + rand() * (size - 28);
      const r = 2.4 + rand() * 3.4;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(198,158,74,0.6)";
      ctx.fill();
      ctx.beginPath();
      ctx.arc(x, y, Math.max(0.9, r * 0.34), 0, Math.PI * 2);
      ctx.fillStyle = "rgba(20,24,28,0.75)";
      ctx.fill();
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  pcbCache.set(key, texture);
  return texture;
}

export function Pcb({
  w,
  h,
  d,
  color = "#0e3b2e",
  edge,
  radius = 0.02,
}: {
  w: number;
  h: number;
  d: number;
  color?: string;
  edge?: string;
  radius?: number;
}) {
  const texture = useMemo(() => pcbTexture(color, Math.round(w * 100) + Math.round(d * 100)), [color, w, d]);

  return (
    <group>
      <RoundedBox args={[w, h, d]} radius={radius} smoothness={1} position={[0, h / 2, 0]} castShadow receiveShadow>
        <meshStandardMaterial color={color} roughness={0.82} metalness={0.08} />
      </RoundedBox>
      {/* exposed FR4 core between the two mask layers */}
      <mesh position={[0, h / 2, 0]} raycast={() => null}>
        <boxGeometry args={[w + 0.004, h * 0.26, d + 0.004]} />
        <meshStandardMaterial color={edge ?? "#6d6a4b"} roughness={0.95} metalness={0.04} />
      </mesh>
      <mesh position={[0, h + 0.0015, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow raycast={() => null}>
        <planeGeometry args={[w * 0.985, d * 0.985]} />
        <meshStandardMaterial map={texture} roughness={0.74} metalness={0.1} />
      </mesh>
    </group>
  );
}

export function Pad({
  position,
  size = [0.07, 0.012, 0.05],
}: {
  position: [number, number, number];
  size?: [number, number, number];
}) {
  return (
    <mesh position={position} raycast={() => null}>
      <boxGeometry args={size} />
      <meshStandardMaterial {...MAT.gold} />
    </mesh>
  );
}

export function Hole({
  position,
  radius = 0.05,
  depth = 0.02,
  top = 0,
}: {
  position: [number, number, number];
  radius?: number;
  depth?: number;
  top?: number;
}) {
  return (
    <group position={[position[0], top + 0.001, position[2]]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, 0]} raycast={() => null}>
        <ringGeometry args={[radius * 0.82, radius * 1.25, 18]} />
        <meshStandardMaterial {...MAT.gold} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.002, 0]} raycast={() => null}>
        <circleGeometry args={[radius * 0.82, 18]} />
        <meshStandardMaterial color="#05070a" roughness={1} metalness={0} />
      </mesh>
      <mesh position={[0, -depth / 2, 0]} raycast={() => null}>
        <cylinderGeometry args={[radius * 0.8, radius * 0.8, depth, 14, 1, true]} />
        <meshStandardMaterial color="#39404a" roughness={0.9} metalness={0.2} side={THREE.BackSide} />
      </mesh>
    </group>
  );
}

export function Header({
  count,
  position = [0, 0, 0],
  rotationY = 0,
  gap = 0.075,
  height = 0.1,
}: {
  count: number;
  position?: [number, number, number];
  rotationY?: number;
  gap?: number;
  height?: number;
}) {
  const width = (count - 1) * gap + 0.06;
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh position={[0, height / 2, 0]} castShadow>
        <boxGeometry args={[width, height, 0.06]} />
        <meshStandardMaterial {...MAT.plasticBlack} />
      </mesh>
      {Array.from({ length: count }).map((_, i) => (
        <group key={i} position={[(i - (count - 1) / 2) * gap, 0, 0]}>
          <mesh position={[0, height + 0.055, 0]} castShadow>
            <boxGeometry args={[0.024, 0.11, 0.024]} />
            <meshStandardMaterial {...MAT.gold} />
          </mesh>
          <mesh position={[0, height * 0.55, 0]}>
            <boxGeometry args={[0.02, height * 0.9, 0.02]} />
            <meshStandardMaterial {...MAT.gold} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

export function Leg({
  position,
  height = 0.2,
  radius = 0.011,
  rotation = [0, 0, 0],
}: {
  position: [number, number, number];
  height?: number;
  radius?: number;
  rotation?: [number, number, number];
}) {
  return (
    <mesh position={position} rotation={rotation} castShadow raycast={() => null}>
      <cylinderGeometry args={[radius, radius, height, 8]} />
      <meshStandardMaterial {...MAT.solder} />
    </mesh>
  );
}

/** Two-terminal lead frame: bends out of the body then down to the bench. */
export function AxialLeads({ halfSpan, y, z = 0, bodyHalf }: { halfSpan: number; y: number; z?: number; bodyHalf: number }) {
  const arm = Math.max(0.02, halfSpan - bodyHalf);
  return (
    <group>
      {[-1, 1].map((side) => (
        <group key={side}>
          <mesh position={[side * (bodyHalf + arm / 2), y, z]} rotation={[0, 0, Math.PI / 2]} castShadow raycast={() => null}>
            <cylinderGeometry args={[0.012, 0.012, arm, 8]} />
            <meshStandardMaterial {...MAT.solder} />
          </mesh>
          <mesh position={[side * halfSpan, y - Math.max(0.02, y * 0.45), z]} castShadow raycast={() => null}>
            <cylinderGeometry args={[0.011, 0.011, Math.max(0.04, y * 0.9), 8]} />
            <meshStandardMaterial {...MAT.solder} />
          </mesh>
          <mesh position={[side * (bodyHalf + 0.006), y, z]} raycast={() => null}>
            <sphereGeometry args={[0.017, 10, 8]} />
            <meshStandardMaterial {...MAT.solder} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

export function Smd({
  position,
  size = [0.06, 0.03, 0.04],
  tone = "#8b6f47",
}: {
  position: [number, number, number];
  size?: [number, number, number];
  tone?: string;
}) {
  return (
    <group position={position}>
      <mesh castShadow raycast={() => null}>
        <boxGeometry args={size} />
        <meshStandardMaterial color={tone} roughness={0.6} metalness={0.15} />
      </mesh>
      {[-1, 1].map((side) => (
        <mesh key={side} position={[side * (size[0] / 2 + 0.006), 0, 0]} raycast={() => null}>
          <boxGeometry args={[0.012, size[1] * 0.7, size[2] * 0.9]} />
          <meshStandardMaterial {...MAT.solder} />
        </mesh>
      ))}
    </group>
  );
}

export function Chip({
  w,
  h,
  d,
  position = [0, 0, 0],
  pins = 8,
  label,
  tone = "#12161c",
  labelColor = "#9aa7b8",
}: {
  w: number;
  h: number;
  d: number;
  position?: [number, number, number];
  pins?: number;
  label?: string;
  tone?: string;
  labelColor?: string;
}) {
  const perSide = Math.max(3, Math.ceil(pins / 2));
  return (
    <group position={position}>
      <RoundedBox args={[w, h, d]} radius={0.012} smoothness={2} position={[0, h / 2, 0]} castShadow receiveShadow>
        <meshStandardMaterial color={tone} roughness={0.5} metalness={0.08} />
      </RoundedBox>
      {/* pin-one dimple */}
      <mesh position={[-w * 0.33, h + 0.002, -d * 0.3]} rotation={[-Math.PI / 2, 0, 0]} raycast={() => null}>
        <circleGeometry args={[0.022, 14]} />
        <meshStandardMaterial color="#05070a" roughness={0.9} />
      </mesh>
      {label && (
        <Silk
          text={label}
          position={[0, h + 0.004, d * 0.05]}
          width={w * 0.7}
          color={labelColor}
          rotation={[-Math.PI / 2, 0, 0]}
        />
      )}
      {Array.from({ length: perSide }).map((_, i) => {
        const z = ((i - (perSide - 1) / 2) / Math.max(1, perSide - 1)) * d * 0.8;
        return (
          <group key={i}>
            {[-1, 1].map((side) => (
              <mesh key={side} position={[side * (w / 2 + 0.018), h * 0.16, z]} castShadow raycast={() => null}>
                <boxGeometry args={[0.036, 0.012, 0.026]} />
                <meshStandardMaterial {...MAT.solder} />
              </mesh>
            ))}
          </group>
        );
      })}
    </group>
  );
}

export function CanBody({
  radius,
  height,
  color,
  y = 0,
  stripeColor,
  stripes = 1,
}: {
  radius: number;
  height: number;
  color: string;
  y?: number;
  stripeColor?: string;
  stripes?: number;
}) {
  return (
    <group position={[0, y, 0]}>
      <mesh position={[0, height / 2, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[radius, radius, height, 36]} />
        <meshStandardMaterial color={color} roughness={0.34} metalness={0.55} />
      </mesh>
      <mesh position={[0, height + 0.002, 0]} rotation={[-Math.PI / 2, 0, 0]} raycast={() => null}>
        <circleGeometry args={[radius * 0.97, 36]} />
        <meshStandardMaterial color="#20262e" roughness={0.5} metalness={0.5} />
      </mesh>
      <mesh position={[0, height + 0.006, 0]} rotation={[-Math.PI / 2, 0, 0]} raycast={() => null}>
        <ringGeometry args={[radius * 0.55, radius * 0.68, 32]} />
        <meshStandardMaterial color="#7b8998" roughness={0.55} metalness={0.6} />
      </mesh>
      {stripeColor && (
        <mesh position={[-radius * 0.86, height * 0.5, 0]} raycast={() => null}>
          <boxGeometry args={[radius * 0.22, height * 0.94, radius * 1.5]} />
          <meshStandardMaterial color={stripeColor} roughness={0.5} metalness={0.1} />
        </mesh>
      )}
      {Array.from({ length: stripes }).map((_, i) => (
        <mesh
          key={i}
          position={[0, height * (0.28 + i * 0.22), radius * 0.99]}
          rotation={[0, 0, 0]}
          raycast={() => null}
        >
          <boxGeometry args={[radius * 1.1, 0.008, 0.004]} />
          <meshStandardMaterial color="#c8d2dd" roughness={0.65} metalness={0.2} />
        </mesh>
      ))}
    </group>
  );
}

export function Button({
  position,
  radius = 0.05,
  height = 0.05,
  color = "#1b2028",
  ringColor = "#8b98a8",
}: {
  position: [number, number, number];
  radius?: number;
  height?: number;
  color?: string;
  ringColor?: string;
}) {
  return (
    <group position={position}>
      <mesh raycast={() => null}>
        <cylinderGeometry args={[radius * 1.25, radius * 1.25, 0.018, 20]} />
        <meshStandardMaterial color={ringColor} metalness={0.7} roughness={0.4} />
      </mesh>
      <mesh position={[0, height / 2, 0]} castShadow raycast={() => null}>
        <cylinderGeometry args={[radius, radius, height, 20]} />
        <meshStandardMaterial color={color} roughness={0.45} metalness={0.15} />
      </mesh>
    </group>
  );
}

export function Terminal({
  position,
  radius = 0.05,
  height = 0.14,
  color = "#11151a",
  ring = true,
}: {
  position: [number, number, number];
  radius?: number;
  height?: number;
  color?: string;
  ring?: boolean;
}) {
  return (
    <group position={position}>
      <mesh position={[0, height / 2, 0]} castShadow raycast={() => null}>
        <cylinderGeometry args={[radius, radius * 0.92, height, 18]} />
        <meshStandardMaterial color={color} roughness={0.45} metalness={0.2} />
      </mesh>
      {ring && (
        <mesh position={[0, height - 0.005, 0]} rotation={[-Math.PI / 2, 0, 0]} raycast={() => null}>
          <ringGeometry args={[radius * 0.55, radius * 0.95, 20]} />
          <meshStandardMaterial {...MAT.metal} />
        </mesh>
      )}
    </group>
  );
}

export function Knob({ position, radius = 0.08 }: { position: [number, number, number]; radius?: number }) {
  return (
    <group position={position}>
      <mesh castShadow raycast={() => null}>
        <cylinderGeometry args={[radius, radius, 0.05, 22]} />
        <meshStandardMaterial color="#232a33" roughness={0.42} metalness={0.35} />
      </mesh>
      <mesh position={[0, 0.028, 0]} raycast={() => null}>
        <boxGeometry args={[radius * 0.16, 0.01, radius * 1.1]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.5} />
      </mesh>
    </group>
  );
}

export function Screen({
  width,
  depth,
  position = [0, 0, 0],
  color = "#0a2230",
  glow = "#22d3ee",
  intensity = 0.25,
}: {
  width: number;
  depth: number;
  position?: [number, number, number];
  color?: string;
  glow?: string;
  intensity?: number;
}) {
  return (
    <group position={position}>
      <mesh position={[0, 0.001, 0]} rotation={[-Math.PI / 2, 0, 0]} raycast={() => null}>
        <planeGeometry args={[width + 0.04, depth + 0.04]} />
        <meshStandardMaterial color="#0b1016" roughness={0.4} metalness={0.3} />
      </mesh>
      <mesh position={[0, 0.003, 0]} rotation={[-Math.PI / 2, 0, 0]} raycast={() => null}>
        <planeGeometry args={[width, depth]} />
        <meshStandardMaterial
          color={color}
          emissive={glow}
          emissiveIntensity={intensity}
          roughness={0.18}
          metalness={0.1}
        />
      </mesh>
    </group>
  );
}

/** Replaces every material in the subtree with one translucent ghost material. */
export function GhostWrap({ children, color }: { children: React.ReactNode; color: string }) {
  const ref = useRef<THREE.Group>(null);
  useEffect(() => {
    const group = ref.current;
    if (!group) return;
    const material = new THREE.MeshStandardMaterial({
      color,
      transparent: true,
      opacity: 0.34,
      depthWrite: false,
      metalness: 0,
      roughness: 1,
    });
    const touched: THREE.Mesh[] = [];
    group.traverse((object) => {
      const mesh = object as THREE.Mesh;
      if (mesh.isMesh) {
        touched.push(mesh);
        mesh.material = material;
      }
    });
    return () => {
      for (const mesh of touched) mesh.material = new THREE.MeshBasicMaterial();
      material.dispose();
    };
  }, [color]);
  return <group ref={ref}>{children}</group>;
}
