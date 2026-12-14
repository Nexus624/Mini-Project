"use client";

import React from "react";
import { RoundedBox } from "@react-three/drei";
import { MAT, Silk, Terminal } from "./parts";

/** TO-92 transistor with a flat front face, printed part number and three formed legs. */
export function TransistorModel({ size, accent = "#94a3b8", pnp = false }: { size: [number, number, number]; accent?: string; pnp?: boolean }) {
  const [w, h, d] = size;
  const radius = Math.min(w, d) * 0.34;
  return (
    <group>
      <mesh position={[0, h * 0.52, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[radius, radius, h * 0.78, 22, 1, false, -Math.PI / 2, Math.PI]} />
        <meshStandardMaterial color="#14181f" roughness={0.55} metalness={0.06} />
      </mesh>
      <mesh position={[0, h * 0.52, -radius * 0.02]} raycast={() => null}>
        <boxGeometry args={[radius * 1.86, h * 0.76, 0.01]} />
        <meshStandardMaterial color="#0f1319" roughness={0.62} metalness={0.05} />
      </mesh>
      <Silk
        text={pnp ? "2N3906" : "2N3904"}
        position={[0, h * 0.58, radius * 0.92]}
        rotation={[0, 0, 0]}
        width={radius * 1.5}
        color="#9aa7b8"
      />
      <Silk text={pnp ? "PNP" : "NPN"} position={[0, h * 0.4, radius * 0.92]} rotation={[0, 0, 0]} width={radius * 0.9} color="#7c8b9d" />
      {[-1, 0, 1].map((i, index) => (
        <mesh
          key={index}
          position={[i * w * 0.28, h * 0.28, d * 0.14 + Math.abs(i) * 0.02]}
          rotation={[i * 0.06, 0, i * 0.12]}
          castShadow
          raycast={() => null}
        >
          <cylinderGeometry args={[0.011, 0.011, h * 0.58, 8]} />
          <meshStandardMaterial {...MAT.solder} />
        </mesh>
      ))}
      <mesh position={[0, h * 0.16, d * 0.24]} raycast={() => null}>
        <sphereGeometry args={[0.014, 8, 6]} />
        <meshStandardMaterial color={accent} roughness={0.4} metalness={0.3} />
      </mesh>
    </group>
  );
}

/** TO-220 package: black body, exposed metal tab, bent leads. */
export function MosfetModel({ size, accent = "#22d3ee", pnp = false }: { size: [number, number, number]; accent?: string; pnp?: boolean }) {
  const [w, h, d] = size;
  return (
    <group>
      <RoundedBox args={[w * 0.72, h * 0.72, d * 0.5]} radius={0.03} smoothness={2} position={[0, h * 0.5, -d * 0.06]} castShadow receiveShadow>
        <meshStandardMaterial color="#11161d" roughness={0.5} metalness={0.08} />
      </RoundedBox>
      {/* exposed copper tab with mounting hole */}
      <mesh position={[0, h * 0.54, -d * 0.3]} castShadow raycast={() => null}>
        <boxGeometry args={[w * 0.56, h * 0.62, 0.03]} />
        <meshStandardMaterial color="#a9b4bf" metalness={0.92} roughness={0.34} />
      </mesh>
      <mesh position={[0, h * 0.66, -d * 0.3]} rotation={[-Math.PI / 2, 0, 0]} raycast={() => null}>
        <ringGeometry args={[0.03, 0.048, 16]} />
        <meshStandardMaterial color="#e5e7eb" metalness={0.9} roughness={0.3} />
      </mesh>
      <Silk
        text={pnp ? "IRF9Z34" : "IRFZ44N"}
        position={[0, h * 0.56, d * 0.2]}
        rotation={[0, 0, 0]}
        width={w * 0.4}
        color="#9aa7b8"
      />
      {/* drain, gate, source leads reaching the logical pin anchors */}
      {[
        { x: -w * 0.34, z: d * 0.42 },
        { x: w * 0.34, z: d * 0.42 },
        { x: 0, z: -d * 0.42 },
      ].map((lead, i) => (
        <mesh key={i} position={[lead.x, h * 0.3, lead.z]} castShadow raycast={() => null}>
          <boxGeometry args={[0.028, h * 0.58, 0.028]} />
          <meshStandardMaterial {...MAT.solder} />
        </mesh>
      ))}
      <mesh position={[w * 0.34, h * 0.9, d * 0.42]} raycast={() => null}>
        <sphereGeometry args={[0.012, 8, 6]} />
        <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={0.4} />
      </mesh>
    </group>
  );
}

/** Black DIP package with legs, pin-one dimple and laser markings. */
export function DipModel({
  size,
  label,
  color = "#1f2937",
  accent = "#9ca3af",
  pins = 8,
}: {
  size: [number, number, number];
  label: string;
  color?: string;
  accent?: string;
  pins?: number;
}) {
  const [w, h, d] = size;
  const perSide = Math.max(3, Math.ceil(pins / 2));
  return (
    <group>
      <RoundedBox args={[w * 0.72, h * 0.78, d * 0.6]} radius={0.018} smoothness={2} position={[0, h * 0.52, 0]} castShadow receiveShadow>
        <meshStandardMaterial color={color} roughness={0.52} metalness={0.07} />
      </RoundedBox>
      <mesh position={[-w * 0.3, h * 0.91, -d * 0.2]} rotation={[-Math.PI / 2, 0, 0]} raycast={() => null}>
        <circleGeometry args={[0.025, 14]} />
        <meshStandardMaterial color="#05070a" roughness={0.9} />
      </mesh>
      <Silk text={label} position={[0, h * 0.92, d * 0.06]} width={w * 0.52} color={accent} />
      {Array.from({ length: perSide }).map((_, i) => {
        const x = ((i - (perSide - 1) / 2) / Math.max(1, perSide - 1)) * w * 0.56;
        return (
          <group key={i}>
            {[-1, 1].map((side) => (
              <group key={side}>
                <mesh position={[x, h * 0.42, side * d * 0.34]} castShadow raycast={() => null}>
                  <boxGeometry args={[0.026, 0.016, 0.1]} />
                  <meshStandardMaterial {...MAT.solder} />
                </mesh>
                <mesh position={[x, h * 0.18, side * d * 0.42]} castShadow raycast={() => null}>
                  <boxGeometry args={[0.026, h * 0.34, 0.016]} />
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

/** 9 V style battery: rounded case, snap terminals and a printed band. */
export function BatteryModel({ size, color = "#e0a92b" }: { size: [number, number, number]; color?: string }) {
  const [w, h, d] = size;
  return (
    <group>
      <RoundedBox args={[w, h, d]} radius={0.04} smoothness={3} position={[0, h / 2, 0]} castShadow receiveShadow>
        <meshStandardMaterial color={color} roughness={0.48} metalness={0.28} />
      </RoundedBox>
      <mesh position={[0, h * 0.62, 0]} raycast={() => null}>
        <boxGeometry args={[w * 1.005, h * 0.24, d * 1.005]} />
        <meshStandardMaterial color="#111827" roughness={0.6} metalness={0.1} />
      </mesh>
      <Silk text="9V" position={[0, h * 0.62, d * 0.505]} rotation={[0, 0, 0]} width={w * 0.4} color="#f8fafc" />
      <Silk text="ALKALINE" position={[0, h * 0.4, d * 0.505]} rotation={[0, 0, 0]} width={w * 0.5} color="#f8fafc" opacity={0.7} />
      {/* snap terminals sit at the logical pin anchors */}
      <group position={[-w * 0.26, h, d * 0.29]}>
        <mesh castShadow raycast={() => null}>
          <cylinderGeometry args={[0.07, 0.075, 0.06, 20]} />
          <meshStandardMaterial color="#d7dde4" metalness={0.95} roughness={0.24} />
        </mesh>
        <mesh position={[0, 0.032, 0]} rotation={[-Math.PI / 2, 0, 0]} raycast={() => null}>
          <ringGeometry args={[0.03, 0.055, 18]} />
          <meshStandardMaterial color="#9aa7b4" metalness={0.9} roughness={0.35} />
        </mesh>
      </group>
      <group position={[w * 0.26, h, d * 0.29]}>
        {Array.from({ length: 6 }).map((_, i) => (
          <mesh
            key={i}
            position={[Math.cos((i / 6) * Math.PI * 2) * 0.06, 0.02, Math.sin((i / 6) * Math.PI * 2) * 0.06]}
            rotation={[0, 0, Math.PI / 2]}
            raycast={() => null}
          >
            <cylinderGeometry args={[0.018, 0.018, 0.07, 8]} />
            <meshStandardMaterial color="#c7ced6" metalness={0.9} roughness={0.3} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

/** Bench supply: metal case, binding posts, digital readout. */
export function BenchSupplyModel({ size }: { size: [number, number, number] }) {
  const [w, h, d] = size;
  return (
    <group>
      <RoundedBox args={[w, h, d]} radius={0.025} smoothness={3} position={[0, h / 2, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#2f3b4b" roughness={0.6} metalness={0.32} />
      </RoundedBox>
      <mesh position={[0, h + 0.001, d * 0.08]} rotation={[-Math.PI / 2, 0, 0]} raycast={() => null}>
        <planeGeometry args={[w * 0.5, d * 0.34]} />
        <meshStandardMaterial color="#04141a" emissive="#22d3ee" emissiveIntensity={0.22} roughness={0.2} />
      </mesh>
      <Silk text="5.00V" position={[0, h + 0.004, d * 0.08]} width={w * 0.4} color="#67e8f9" />
      <group position={[-w * 0.28, h, d * 0.2]}>
        <Terminal position={[0, 0, 0]} color="#b91c1c" height={0.12} radius={0.05} />
      </group>
      <group position={[w * 0.28, h, d * 0.2]}>
        <Terminal position={[0, 0, 0]} color="#111827" height={0.12} radius={0.05} />
      </group>
      <Silk text="DC PSU" position={[0, h + 0.002, -d * 0.3]} width={w * 0.4} color="#94a3b8" />
    </group>
  );
}

/** Panel switch: plastic housing, metal bezel, rocker actuator, ON/OFF silkscreen. */
export function PanelSwitchModel({ size }: { size: [number, number, number] }) {
  const [w, h, d] = size;
  return (
    <group>
      <mesh position={[0, h * 0.35, 0]} castShadow receiveShadow>
        <boxGeometry args={[w, h * 0.7, d * 0.8]} />
        <meshStandardMaterial color="#3c4552" roughness={0.62} metalness={0.12} />
      </mesh>
      <mesh position={[0, h * 0.72, 0]} castShadow>
        <boxGeometry args={[w * 0.62, h * 0.1, d * 0.54]} />
        <meshStandardMaterial color="#151a21" roughness={0.55} metalness={0.2} />
      </mesh>
      <mesh position={[0, h * 0.82, -d * 0.04]} rotation={[0.28, 0, 0]} castShadow>
        <boxGeometry args={[w * 0.5, h * 0.16, d * 0.4]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.4} metalness={0.35} />
      </mesh>
      <Silk text="ON" position={[-w * 0.3, h * 0.705, 0]} width={w * 0.16} color="#22c55e" />
      <Silk text="OFF" position={[w * 0.3, h * 0.705, 0]} width={w * 0.18} color="#f59e0b" />
      {[-1, 1].map((side) => (
        <mesh key={side} position={[side * w * 0.4, h * 0.24, 0]} rotation={[0, 0, Math.PI / 2]} castShadow raycast={() => null}>
          <cylinderGeometry args={[0.012, 0.012, w * 0.2, 8]} />
          <meshStandardMaterial {...MAT.solder} />
        </mesh>
      ))}
    </group>
  );
}

/** Ground stud: brass post with a chamfered nut and a grounding symbol. */
export function GroundModel({ size }: { size: [number, number, number] }) {
  const [w, h, d] = size;
  return (
    <group>
      <mesh position={[0, h * 0.4, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[w * 0.34, w * 0.36, h * 0.8, 26]} />
        <meshStandardMaterial color="#b08d57" metalness={0.92} roughness={0.32} />
      </mesh>
      <mesh position={[0, h * 0.86, 0]} castShadow raycast={() => null}>
        <cylinderGeometry args={[w * 0.14, w * 0.14, h * 0.5, 18]} />
        <meshStandardMaterial color="#d8b06a" metalness={0.95} roughness={0.24} />
      </mesh>
      {[0.5, 0.62, 0.74].map((frac, i) => (
        <mesh key={i} position={[0, h * frac, w * 0.37]} rotation={[0, 0, 0]} raycast={() => null}>
          <boxGeometry args={[w * (0.36 - i * 0.09), 0.014, 0.004]} />
          <meshStandardMaterial color="#1f2937" roughness={0.7} />
        </mesh>
      ))}
    </group>
  );
}
