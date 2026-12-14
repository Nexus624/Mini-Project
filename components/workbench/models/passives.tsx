"use client";

import React from "react";
import { RoundedBox } from "@react-three/drei";
import { AxialLeads, MAT, Silk } from "./parts";

type P = { size: [number, number, number]; accent?: string };

const BAND_COLORS = [
  "#111827", // black 0
  "#6b4423", // brown 1
  "#c62828", // red 2
  "#e06c00", // orange 3
  "#e8c11c", // yellow 4
  "#2f8f4e", // green 5
  "#1d4ed8", // blue 6
  "#7c3aed", // violet 7
  "#8b8f96", // grey 8
  "#f1f5f9", // white 9
];

/**
 * Four-band resistor colour code straight from the value, the way a real part
 * is marked: two digits, the multiplier, then a gold or silver tolerance band.
 */
export function resistorBands(value: number): string[] {
  const v = Math.max(0.1, Number.isFinite(value) ? value : 0);
  const exponent = Math.floor(Math.log10(v)) - 1;
  const mantissa = Math.max(10, Math.min(99, Math.round(v / Math.pow(10, exponent))));
  const first = Math.floor(mantissa / 10) % 10;
  const second = mantissa % 10;
  const multiplier = Math.max(-1, Math.min(9, exponent));
  const multiplierColor = multiplier < 0 ? "#c9a227" : BAND_COLORS[multiplier];
  return [BAND_COLORS[first], BAND_COLORS[second], multiplierColor, "#c9a227"];
}

function ohmLabel(value: number): string {
  if (!Number.isFinite(value) || value <= 0) return "—";
  if (value >= 1e6) return `${(value / 1e6).toFixed(value % 1e6 === 0 ? 0 : 1)}M`;
  if (value >= 1e3) return `${(value / 1e3).toFixed(value % 1e3 === 0 ? 0 : 1)}k`;
  return `${Math.round(value)}R`;
}

/** Through-hole resistor: ceramic cylinder, four colour bands, axial leads. */
export function ResistorModel({ size, accent = "#3f2f1e", value = 10000 }: P & { value?: number }) {
  const [w, h, d] = size;
  const radius = Math.min(h * 0.72, d * 0.42);
  const bodyLength = w * 0.52;
  const y = h * 0.55;
  const bands = resistorBands(value);
  return (
    <group>
      <mesh position={[0, y, 0]} rotation={[0, 0, Math.PI / 2]} castShadow receiveShadow>
        <cylinderGeometry args={[radius, radius, bodyLength, 24]} />
        <meshStandardMaterial color="#d9c7a3" roughness={0.72} metalness={0.05} />
      </mesh>
      {bands.map((color, i) => (
        <mesh
          key={i}
          position={[(-0.5 + i * 0.16) * bodyLength, y, 0]}
          rotation={[0, 0, Math.PI / 2]}
          raycast={() => null}
        >
          <cylinderGeometry args={[radius * 1.012, radius * 1.012, bodyLength * 0.075, 24, 1, true]} />
          <meshStandardMaterial color={color} roughness={0.6} metalness={0.1} side={2} />
        </mesh>
      ))}
      <AxialLeads halfSpan={w / 2} y={y} bodyHalf={bodyLength / 2} />
      <Silk text={ohmLabel(value)} position={[0, 0.002, d * 0.36]} width={0.3} opacity={0.55} />
    </group>
  );
}

/** Blue trimpot with brass adjustment screw and three legs. */
export function PotModel({ size }: P) {
  const [w, h, d] = size;
  return (
    <group>
      <RoundedBox args={[w * 0.62, h * 0.8, d * 0.78]} radius={0.02} smoothness={2} position={[0, h * 0.45, 0]} castShadow>
        <meshStandardMaterial color="#1e5aa8" roughness={0.55} metalness={0.12} />
      </RoundedBox>
      <mesh position={[0, h * 0.86, d * 0.06]} castShadow raycast={() => null}>
        <cylinderGeometry args={[d * 0.16, d * 0.16, 0.05, 22]} />
        <meshStandardMaterial {...MAT.gold} />
      </mesh>
      <mesh position={[0, h * 0.9, d * 0.06]} raycast={() => null}>
        <boxGeometry args={[d * 0.26, 0.008, 0.012]} />
        <meshStandardMaterial color="#1f2937" roughness={0.7} />
      </mesh>
      <Silk text="W" position={[0, h * 0.83, -d * 0.3]} width={0.16} color="#dbeafe" />
      {[-1, 1].map((side) => (
        <mesh key={side} position={[side * w * 0.32, h * 0.22, 0]} castShadow raycast={() => null}>
          <boxGeometry args={[0.02, h * 0.44, 0.02]} />
          <meshStandardMaterial {...MAT.solder} />
        </mesh>
      ))}
      <mesh position={[0, h * 0.22, d * 0.3]} castShadow raycast={() => null}>
        <boxGeometry args={[0.02, h * 0.44, 0.02]} />
        <meshStandardMaterial {...MAT.solder} />
      </mesh>
    </group>
  );
}

/** Ceramic disc capacitor: flat ceramic disc with a dipped coating and two radial leads. */
export function CeramicCapModel({ size, accent = "#c7d2fe" }: P) {
  const [w, h, d] = size;
  const radius = Math.min(w * 0.34, h * 0.55);
  return (
    <group>
      <mesh position={[0, h * 0.6, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[radius, radius, Math.max(0.03, d * 0.16), 28]} />
        <meshStandardMaterial color="#c2691c" roughness={0.72} metalness={0.04} />
      </mesh>
      <mesh position={[0, h * 0.6, d * 0.09]} rotation={[Math.PI / 2, 0, 0]} raycast={() => null}>
        <cylinderGeometry args={[radius * 0.72, radius * 0.72, 0.004, 24]} />
        <meshStandardMaterial color={accent} roughness={0.55} metalness={0.18} />
      </mesh>
      <Silk text="104" position={[0, h * 0.6 + radius * 0.55, d * 0.1]} width={w * 0.3} color="#2b1a0b" />
      {[-1, 1].map((side) => (
        <mesh key={side} position={[side * w * 0.22, h * 0.27, 0]} castShadow raycast={() => null}>
          <cylinderGeometry args={[0.011, 0.011, h * 0.54, 8]} />
          <meshStandardMaterial {...MAT.solder} />
        </mesh>
      ))}
    </group>
  );
}

/** Aluminium electrolytic can with polarity stripe and pressure vent. */
export function ElectrolyticModel({ size, accent = "#e2e8f0", label = "100µF" }: P & { label?: string }) {
  const [w, h, d] = size;
  const radius = Math.min(w, d) * 0.44;
  return (
    <group>
      <mesh position={[0, h / 2, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[radius, radius, h * 0.96, 32]} />
        <meshStandardMaterial color="#1c3d8f" roughness={0.32} metalness={0.6} />
      </mesh>
      <mesh position={[0, h * 0.98, 0]} rotation={[-Math.PI / 2, 0, 0]} raycast={() => null}>
        <circleGeometry args={[radius * 0.98, 32]} />
        <meshStandardMaterial color="#aab6c2" roughness={0.4} metalness={0.75} />
      </mesh>
      <mesh position={[0, h * 0.99, 0]} rotation={[-Math.PI / 2, 0, 0]} raycast={() => null}>
        <ringGeometry args={[radius * 0.55, radius * 0.66, 28]} />
        <meshStandardMaterial color="#7d8894" roughness={0.5} metalness={0.4} />
      </mesh>
      {/* score lines on the vent */}
      <mesh position={[0, h * 1.0, 0]} rotation={[-Math.PI / 2, 0, 0]} raycast={() => null}>
        <boxGeometry args={[radius * 1.1, 0.004, 0.008]} />
        <meshStandardMaterial color="#5c6672" roughness={0.7} />
      </mesh>
      {/* polarity stripe */}
      <mesh position={[-radius * 0.92, h * 0.5, 0]} raycast={() => null}>
        <boxGeometry args={[radius * 0.2, h * 0.9, radius * 1.2]} />
        <meshStandardMaterial color={accent === "#e2e8f0" ? "#dbeafe" : accent} roughness={0.55} metalness={0.2} />
      </mesh>
      <mesh position={[0, h * 0.55, radius * 1.0]} rotation={[0, 0, 0]} raycast={() => null}>
        <planeGeometry args={[radius * 1.2, h * 0.16]} />
        <meshBasicMaterial color="#e8eef6" transparent opacity={0.75} />
      </mesh>
      <Silk
        text={label}
        position={[0, h * 0.32, radius * 1.005]}
        rotation={[0, 0, 0]}
        width={radius * 1.4}
        color="#f1f5f9"
      />
      <Silk
        text="16V"
        position={[0, h * 0.2, radius * 1.005]}
        rotation={[0, 0, 0]}
        width={radius * 1.1}
        color="#f1f5f9"
      />
      {[-1, 1].map((side) => (
        <mesh key={side} position={[side * w * 0.4, h * 0.42, 0]} castShadow raycast={() => null}>
          <cylinderGeometry args={[0.012, 0.012, h * 0.84, 8]} />
          <meshStandardMaterial {...MAT.solder} />
        </mesh>
      ))}
    </group>
  );
}

/** Larger electric double-layer capacitor, visibly different from an electrolytic. */
export function SupercapModel({ size, accent = "#e9d5ff" }: P) {
  const [w, h, d] = size;
  const radius = Math.min(w, d) * 0.45;
  return (
    <group>
      <mesh position={[0, h / 2, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[radius, radius, h * 0.94, 36]} />
        <meshStandardMaterial color="#4c1d95" roughness={0.42} metalness={0.35} />
      </mesh>
      <mesh position={[0, h * 0.96, 0]} rotation={[-Math.PI / 2, 0, 0]} raycast={() => null}>
        <circleGeometry args={[radius * 0.97, 36]} />
        <meshStandardMaterial color="#2a1a3d" roughness={0.6} metalness={0.3} />
      </mesh>
      <mesh position={[0, h * 0.5, radius * 0.99]} rotation={[0, 0, 0]} raycast={() => null}>
        <planeGeometry args={[radius * 1.5, h * 0.42]} />
        <meshStandardMaterial color="#c4b5fd" roughness={0.55} metalness={0.15} />
      </mesh>
      <Silk text="0.33F" position={[0, h * 0.56, radius * 1.0]} rotation={[0, 0, 0]} width={radius * 1.2} color="#2e1065" />
      <Silk text="5.5V" position={[0, h * 0.44, radius * 1.0]} rotation={[0, 0, 0]} width={radius * 0.9} color="#2e1065" />
      <mesh position={[0, h * 0.72, radius * 1.001]} rotation={[0, 0, 0]} raycast={() => null}>
        <boxGeometry args={[radius * 0.5, 0.01, 0.004]} />
        <meshStandardMaterial color="#2e1065" roughness={0.8} />
      </mesh>
      <mesh position={[-radius * 0.95, h * 0.5, 0]} raycast={() => null}>
        <boxGeometry args={[radius * 0.22, h * 0.9, radius * 1.1]} />
        <meshStandardMaterial color={accent} roughness={0.5} metalness={0.2} />
      </mesh>
      {[-1, 1].map((side) => (
        <mesh key={side} position={[side * w * 0.38, h * 0.4, 0]} castShadow raycast={() => null}>
          <cylinderGeometry args={[0.013, 0.013, h * 0.8, 8]} />
          <meshStandardMaterial {...MAT.solder} />
        </mesh>
      ))}
    </group>
  );
}

/** Axial glass/epoxy diode with a silver cathode band. */
export function DiodeModel({ size, accent = "#d1d5db", schottky = false }: P & { schottky?: boolean }) {
  const [w, h, d] = size;
  const radius = Math.min(h * 0.6, d * 0.5);
  const y = h * 0.55;
  const bodyLength = w * 0.5;
  return (
    <group>
      <mesh position={[0, y, 0]} rotation={[0, 0, Math.PI / 2]} castShadow receiveShadow>
        <cylinderGeometry args={[radius, radius, bodyLength, 22]} />
        <meshStandardMaterial color={schottky ? "#141a22" : "#0f1419"} roughness={0.42} metalness={0.18} />
      </mesh>
      <mesh position={[bodyLength * 0.28, y, 0]} rotation={[0, 0, Math.PI / 2]} raycast={() => null}>
        <cylinderGeometry args={[radius * 1.03, radius * 1.03, bodyLength * 0.14, 22, 1, true]} />
        <meshStandardMaterial color={accent} roughness={0.3} metalness={0.75} side={2} />
      </mesh>
      {schottky && (
        <mesh position={[-bodyLength * 0.2, y, 0]} rotation={[0, 0, Math.PI / 2]} raycast={() => null}>
          <cylinderGeometry args={[radius * 1.02, radius * 1.02, bodyLength * 0.06, 22, 1, true]} />
          <meshStandardMaterial color="#f59e0b" roughness={0.4} metalness={0.4} side={2} />
        </mesh>
      )}
      <AxialLeads halfSpan={w / 2} y={y} bodyHalf={bodyLength / 2} />
    </group>
  );
}

/** 5 mm LED: tinted epoxy dome, internal anvil, two legs. */
export function LedModel({ size, accent = "#fca5a5" }: P) {
  const [w, h, d] = size;
  const radius = Math.min(w, d) * 0.32;
  const bodyY = h * 0.42;
  return (
    <group>
      <mesh position={[0, bodyY, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[radius, radius * 0.92, h * 0.62, 26]} />
        <meshPhysicalMaterial
          color="#b91c1c"
          transmission={0.45}
          thickness={0.3}
          roughness={0.18}
          metalness={0}
          transparent
          opacity={0.92}
          emissive="#ef4444"
          emissiveIntensity={0.35}
        />
      </mesh>
      <mesh position={[0, bodyY + h * 0.3, 0]} castShadow>
        <sphereGeometry args={[radius, 26, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshPhysicalMaterial
          color="#dc2626"
          transmission={0.5}
          thickness={0.35}
          roughness={0.14}
          metalness={0}
          transparent
          opacity={0.9}
          emissive="#f87171"
          emissiveIntensity={0.45}
        />
      </mesh>
      {/* internal die + anvil */}
      <mesh position={[0, bodyY + 0.01, 0]} raycast={() => null}>
        <boxGeometry args={[radius * 0.5, radius * 0.3, radius * 0.5]} />
        <meshStandardMaterial color="#3f3f46" roughness={0.5} metalness={0.6} />
      </mesh>
      <mesh position={[radius * 0.35, bodyY - 0.02, 0]} raycast={() => null}>
        <boxGeometry args={[radius * 0.5, radius * 0.7, radius * 0.18]} />
        <meshStandardMaterial color={accent} roughness={0.35} metalness={0.7} />
      </mesh>
      {[-1, 1].map((side) => (
        <mesh
          key={side}
          position={[side * radius * 0.6, h * 0.3, 0]}
          rotation={[0, 0, side * 0.08]}
          castShadow
          raycast={() => null}
        >
          <cylinderGeometry args={[0.011, 0.011, h * 0.6, 8]} />
          <meshStandardMaterial {...MAT.solder} />
        </mesh>
      ))}
    </group>
  );
}
