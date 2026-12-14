"use client";

import React from "react";
import { RoundedBox } from "@react-three/drei";
import { Knob, MAT, Pcb, Screen, Silk, Terminal } from "./parts";

type Size = [number, number, number];

/** Small OLED-style readout module (binary display, logic output, digital monitor). */
export function DisplayModel({
  size,
  accent = "#22c55e",
  text = "10110010",
  bezel = "#0b1220",
}: {
  size: Size;
  accent?: string;
  text?: string;
  bezel?: string;
}) {
  const [w, h, d] = size;
  return (
    <group>
      <Pcb w={w} h={h * 0.5} d={d} color="#0d2b22" />
      <RoundedBox args={[w * 0.94, h * 0.5, d * 0.9]} radius={0.02} smoothness={2} position={[0, h * 0.68, 0]} castShadow>
        <meshStandardMaterial color={bezel} roughness={0.58} metalness={0.15} />
      </RoundedBox>
      <Screen width={w * 0.74} depth={d * 0.6} position={[0, h * 0.93, -d * 0.02]} color="#04120c" glow={accent} intensity={0.35} />
      <Silk
        text={text}
        position={[0, h * 0.936, -d * 0.02]}
        width={w * 0.62}
        color={accent}
        opacity={0.95}
      />
      <Silk text="RX" position={[-w * 0.36, h * 0.52, d * 0.42]} width={w * 0.1} opacity={0.8} />
      <Silk text="VCC" position={[0, h * 0.52, d * 0.42]} width={w * 0.14} opacity={0.65} />
      <Silk text="GND" position={[w * 0.36, h * 0.52, d * 0.42]} width={w * 0.14} opacity={0.65} />
    </group>
  );
}

/** Bench instrument: painted metal case, screen, two knobs and a BNC input. */
export function InstrumentModel({
  size,
  accent = "#22d3ee",
  title = "METER",
  readout = "0.00",
  knobs = 2,
  bnc = false,
}: {
  size: Size;
  accent?: string;
  title?: string;
  readout?: string;
  knobs?: number;
  bnc?: boolean;
}) {
  const [w, h, d] = size;
  return (
    <group>
      <RoundedBox args={[w, h, d]} radius={0.025} smoothness={3} position={[0, h / 2, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#20262e" roughness={0.62} metalness={0.34} />
      </RoundedBox>
      <mesh position={[0, h + 0.001, d * 0.06]} raycast={() => null}>
        <boxGeometry args={[w * 0.86, 0.008, d * 0.62]} />
        <meshStandardMaterial color="#0c1118" roughness={0.45} metalness={0.25} />
      </mesh>
      <Screen width={w * 0.62} depth={d * 0.42} position={[0, h + 0.006, d * 0.1]} color="#04141a" glow={accent} intensity={0.3} />
      <Silk text={readout} position={[0, h + 0.009, d * 0.11]} width={w * 0.34} color={accent} />
      <Silk text={title} position={[0, h + 0.009, -d * 0.14]} width={w * 0.34} color="#8fa3b5" opacity={0.85} />
      {Array.from({ length: knobs }).map((_, i) => (
        <Knob key={i} position={[-w * 0.3 + i * 0.16, h + 0.026, -d * 0.24]} radius={Math.min(w, d) * 0.055} />
      ))}
      {bnc && (
        <group position={[w * 0.32, h + 0.02, -d * 0.2]}>
          <mesh castShadow raycast={() => null}>
            <cylinderGeometry args={[0.06, 0.06, 0.06, 18]} />
            <meshStandardMaterial {...MAT.metal} />
          </mesh>
          <mesh position={[0, 0.045, 0]} raycast={() => null}>
            <cylinderGeometry args={[0.02, 0.02, 0.05, 12]} />
            <meshStandardMaterial {...MAT.gold} />
          </mesh>
        </group>
      )}
      <mesh position={[0, 0.006, d * 0.5 - 0.02]} raycast={() => null}>
        <boxGeometry args={[w * 0.94, 0.006, 0.02]} />
        <meshStandardMaterial color="#39414b" roughness={0.7} metalness={0.3} />
      </mesh>
      {[-1, 1].map((side) => (
        <mesh key={side} position={[side * w * 0.42, 0.012, d * 0.44]} castShadow raycast={() => null}>
          <cylinderGeometry args={[0.03, 0.03, 0.02, 12]} />
          <meshStandardMaterial color="#0b0f14" roughness={0.9} />
        </mesh>
      ))}
    </group>
  );
}

/** Bench voltmeter / ammeter: boxed case with two binding posts. */
export function MeterModel({ size, accent = "#f59e0b", readout = "2.61 V" }: { size: Size; accent?: string; readout?: string }) {
  const [w, h, d] = size;
  return (
    <group>
      <RoundedBox args={[w, h, d]} radius={0.02} smoothness={3} position={[0, h / 2, 0]} castShadow>
        <meshStandardMaterial color="#1a2029" roughness={0.66} metalness={0.3} />
      </RoundedBox>
      <mesh position={[0, h + 0.002, -d * 0.05]} rotation={[-Math.PI / 2, 0, 0]} raycast={() => null}>
        <planeGeometry args={[w * 0.66, d * 0.44]} />
        <meshStandardMaterial color="#0a1a10" emissive={accent} emissiveIntensity={0.18} roughness={0.25} />
      </mesh>
      <Silk text={readout} position={[0, h + 0.005, -d * 0.05]} width={w * 0.46} color={accent} />
      <Terminal position={[-w * 0.26, h, d * 0.24]} radius={0.04} height={0.1} color="#b91c1c" />
      <Terminal position={[w * 0.26, h, d * 0.24]} radius={0.04} height={0.1} color="#111827" />
      <Silk text="V" position={[0, h * 0.55, d * 0.5 - 0.002]} width={w * 0.12} color="#cbd5e1" opacity={0.7} />
    </group>
  );
}

/** Socketed clock oscillator: silver metal can with a DIP footprint. */
export function OscillatorCanModel({ size }: { size: Size }) {
  const [w, h, d] = size;
  return (
    <group>
      <mesh position={[0, h * 0.35, 0]} castShadow receiveShadow>
        <boxGeometry args={[w * 0.6, h * 0.3, d * 0.5]} />
        <meshStandardMaterial color="#11151b" roughness={0.6} metalness={0.1} />
      </mesh>
      <mesh position={[0, h * 0.7, 0]} castShadow>
        <boxGeometry args={[w * 0.5, h * 0.42, d * 0.42]} />
        <meshStandardMaterial color="#c2cad4" metalness={0.94} roughness={0.26} />
      </mesh>
      <Silk text="10.000" position={[0, h * 0.92, 0]} width={w * 0.3} color="#3b4654" />
      {[-1, 1].map((x) =>
        [-1, 1].map((z) => (
          <mesh key={`${x}-${z}`} position={[x * w * 0.34, h * 0.2, z * d * 0.28]} castShadow raycast={() => null}>
            <boxGeometry args={[0.02, h * 0.4, 0.02]} />
            <meshStandardMaterial {...MAT.solder} />
          </mesh>
        )),
      )}
    </group>
  );
}

/** Logic gate in a DIP-14 package with printed part number. */
export function GateModel({ size, label }: { size: Size; label: string }) {
  const [w, h, d] = size;
  return (
    <group>
      <RoundedBox args={[w * 0.72, h * 0.8, d * 0.62]} radius={0.02} smoothness={2} position={[0, h * 0.52, 0]} castShadow>
        <meshStandardMaterial color="#161b22" roughness={0.5} metalness={0.08} />
      </RoundedBox>
      <mesh position={[-w * 0.3, h * 0.93, -d * 0.2]} rotation={[-Math.PI / 2, 0, 0]} raycast={() => null}>
        <circleGeometry args={[0.025, 14]} />
        <meshStandardMaterial color="#05070a" roughness={0.9} />
      </mesh>
      <Silk text={label} position={[0, h * 0.94, d * 0.05]} width={w * 0.46} color="#9aa7b8" />
      {Array.from({ length: 7 }).map((_, i) => {
        const x = ((i - 3) / 6) * w * 0.56;
        return (
          <group key={i}>
            {[-1, 1].map((side) => (
              <group key={side}>
                <mesh position={[x, h * 0.42, side * d * 0.35]} raycast={() => null}>
                  <boxGeometry args={[0.024, 0.015, 0.09]} />
                  <meshStandardMaterial {...MAT.solder} />
                </mesh>
                <mesh position={[x, h * 0.18, side * d * 0.43]} raycast={() => null}>
                  <boxGeometry args={[0.024, h * 0.32, 0.015]} />
                  <meshStandardMaterial {...MAT.solder} />
                </mesh>
              </group>
            ))}
          </group>
        );
      })}
    </group>
  );
}
