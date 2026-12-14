"use client";

import React, { useState } from "react";
import { Html, RoundedBox } from "@react-three/drei";
import { Button, Chip, Header, Hole, Leg, MAT, Pad, Pcb, PinLabels, Silk, Smd } from "./parts";
import { ESP32_J2, ESP32_J3 } from "@/lib/board-pins";

type Size = [number, number, number];

/** Small mounting posts used under antenna bases. */
function AntennaBase({ radius, height }: { radius: number; height: number }) {
  return (
    <group>
      <mesh position={[0, height / 2, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[radius, radius * 1.1, height, 24]} />
        <meshStandardMaterial color="#20262e" roughness={0.55} metalness={0.4} />
      </mesh>
      <mesh position={[0, height + 0.004, 0]} rotation={[-Math.PI / 2, 0, 0]} raycast={() => null}>
        <circleGeometry args={[radius * 0.92, 24]} />
        <meshStandardMaterial color="#0d1116" roughness={0.6} metalness={0.3} />
      </mesh>
    </group>
  );
}

/** Quarter-wave monopole with a loading coil and an SMA-style feed. */
export function AntennaModel({ size, accent = "#22d3ee" }: { size: Size; accent?: string }) {
  const [w, h] = size;
  return (
    <group>
      <AntennaBase radius={w * 0.3} height={0.1} />
      <mesh position={[0, 0.14, 0.16]} rotation={[0, 0, Math.PI / 2]} castShadow raycast={() => null}>
        <cylinderGeometry args={[0.035, 0.035, 0.12, 16]} />
        <meshStandardMaterial {...MAT.gold} />
      </mesh>
      <mesh position={[0, h * 0.48, 0]} castShadow>
        <cylinderGeometry args={[0.018, 0.022, h * 0.78, 12]} />
        <meshStandardMaterial color="#d5dde6" metalness={0.95} roughness={0.22} />
      </mesh>
      {Array.from({ length: 7 }).map((_, i) => (
        <mesh key={i} position={[0, h * 0.2 + i * 0.028, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow raycast={() => null}>
          <torusGeometry args={[0.03, 0.006, 6, 16]} />
          <meshStandardMaterial {...MAT.copper} />
        </mesh>
      ))}
      <mesh position={[0, h * 0.9, 0]} castShadow raycast={() => null}>
        <sphereGeometry args={[0.026, 12, 10]} />
        <meshStandardMaterial color="#e2e8f0" metalness={0.9} roughness={0.2} />
      </mesh>
      <mesh position={[0, 0.02, 0.22]} rotation={[-Math.PI / 2, 0, 0]} raycast={() => null}>
        <ringGeometry args={[0.05, 0.07, 20]} />
        <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={0.25} transparent opacity={0.8} />
      </mesh>
    </group>
  );
}

/** Sleeve dipole: two collinear elements on a small PCB balun. */
export function RxAntennaModel({ size, accent = "#a855f7" }: { size: Size; accent?: string }) {
  const [w, h, d] = size;
  return (
    <group>
      <AntennaBase radius={w * 0.32} height={0.09} />
      <Pcb w={w * 0.85} h={0.02} d={d * 0.72} color="#123a2e" />
      <mesh position={[0, 0.14, 0.14]} castShadow raycast={() => null}>
        <cylinderGeometry args={[0.028, 0.032, 0.09, 14]} />
        <meshStandardMaterial {...MAT.gold} />
      </mesh>
      <mesh position={[0, h * 0.46, 0]} castShadow>
        <cylinderGeometry args={[0.016, 0.018, h * 0.68, 12]} />
        <meshStandardMaterial color="#cfd8e2" metalness={0.94} roughness={0.24} />
      </mesh>
      <mesh position={[0, h * 0.78, 0]} castShadow>
        <cylinderGeometry args={[0.013, 0.015, h * 0.22, 12]} />
        <meshStandardMaterial color={accent} metalness={0.7} roughness={0.35} />
      </mesh>
      <mesh position={[0, h * 0.9, 0]} castShadow raycast={() => null}>
        <sphereGeometry args={[0.02, 10, 8]} />
        <meshStandardMaterial color="#e2e8f0" metalness={0.9} roughness={0.2} />
      </mesh>
      <Silk text="915" position={[0, 0.024, 0]} width={w * 0.4} opacity={0.7} />
      <mesh position={[0, 0.015, aimZ(d)]} raycast={() => null}>
        <ringGeometry args={[0.045, 0.062, 18]} />
        <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={0.3} transparent opacity={0.75} />
      </mesh>
    </group>
  );
}

function aimZ(d: number) {
  return d * 0.3;
}

/** Three-element Yagi-Uda: reflector, driven element, director on a boom. */
export function DirectionalAntennaModel({ size, accent = "#3b82f6" }: { size: Size; accent?: string }) {
  const [w, h, d] = size;
  return (
    <group>
      <AntennaBase radius={w * 0.28} height={0.11} />
      <mesh position={[0, h * 0.2, 0]} castShadow raycast={() => null}>
        <cylinderGeometry args={[0.02, 0.02, h * 0.55, 12]} />
        <meshStandardMaterial color="#cfd8e2" metalness={0.9} roughness={0.28} />
      </mesh>
      <mesh position={[0, h * 0.5, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow raycast={() => null}>
        <cylinderGeometry args={[0.016, 0.016, d * 0.86, 10]} />
        <meshStandardMaterial color="#b9c4d0" metalness={0.9} roughness={0.3} />
      </mesh>
      {[
        { z: -d * 0.34, span: w * 0.9 },
        { z: 0, span: w * 0.74 },
        { z: d * 0.28, span: w * 0.62 },
      ].map((el, i) => (
        <mesh key={i} position={[0, h * 0.5, el.z]} rotation={[0, 0, Math.PI / 2]} castShadow raycast={() => null}>
          <cylinderGeometry args={[0.014, 0.014, el.span, 10]} />
          <meshStandardMaterial color={i === 1 ? accent : "#c6d0dc"} metalness={0.92} roughness={0.26} />
        </mesh>
      ))}
      <mesh position={[0, h * 0.5, -d * 0.34]} rotation={[Math.PI / 2, 0, 0]} castShadow raycast={() => null}>
        <boxGeometry args={[0.06, 0.012, 0.03]} />
        <meshStandardMaterial {...MAT.gold} />
      </mesh>
      <mesh position={[0, h * 0.5, d * 0.5]} raycast={() => null}>
        <sphereGeometry args={[0.02, 10, 8]} />
        <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={0.4} />
      </mesh>
    </group>
  );
}

/** Theoretical isotropic radiator drawn as a small reference sphere on a rod. */
export function IsotropicAntennaModel({ size }: { size: Size }) {
  const [, h] = size;
  return (
    <group>
      <AntennaBase radius={size[0] * 0.3} height={0.08} />
      <mesh position={[0, h * 0.46, 0]} castShadow>
        <cylinderGeometry args={[0.012, 0.012, h * 0.8, 10]} />
        <meshStandardMaterial {...MAT.solder} />
      </mesh>
      <mesh position={[0, h * 0.87, 0]} castShadow raycast={() => null}>
        <sphereGeometry args={[0.09, 20, 16]} />
        <meshStandardMaterial color="#94a3b8" metalness={0.85} roughness={0.3} />
      </mesh>
      <mesh position={[0, h * 0.87, 0]} rotation={[0, 0, 0]} raycast={() => null}>
        <torusGeometry args={[0.16, 0.004, 4, 40]} />
        <meshStandardMaterial color="#64748b" metalness={0.6} roughness={0.4} />
      </mesh>
    </group>
  );
}

/** ESP32-style development board used by the binary controller. */
export function DevBoardModel({
  size,
  color = "#123a2e",
  accent = "#22d3ee",
  chipLabel = "ESP32-WROOM",
  title = "TAG CTRL",
  usb = true,
}: {
  size: Size;
  color?: string;
  accent?: string;
  chipLabel?: string;
  title?: string;
  usb?: boolean;
}) {
  const [w, h, d] = size;
  const headerZ = d * 0.42;
  return (
    <group>
      <Pcb w={w} h={h} d={d} color={color} />
      {/* castellated module with shield over the radio */}
      <mesh position={[-w * 0.04, h + 0.02, -d * 0.06]} castShadow raycast={() => null}>
        <boxGeometry args={[w * 0.44, 0.04, d * 0.38]} />
        <meshStandardMaterial color="#b9c4d0" metalness={0.92} roughness={0.32} />
      </mesh>
      <mesh position={[-w * 0.04, h + 0.045, -d * 0.06]} raycast={() => null}>
        <boxGeometry args={[w * 0.3, 0.006, d * 0.24]} />
        <meshStandardMaterial color="#8e9aa8" metalness={0.9} roughness={0.35} />
      </mesh>
      <Silk text={chipLabel} position={[-w * 0.04, h + 0.05, -d * 0.02]} width={w * 0.24} color="#5b6673" />
      {/* antenna keep-out area */}
      <mesh position={[w * 0.4, h + 0.004, -d * 0.18]} raycast={() => null}>
        <boxGeometry args={[w * 0.16, 0.006, d * 0.26]} />
        <meshStandardMaterial color="#c8a14a" metalness={0.8} roughness={0.4} />
      </mesh>
      {/* crystal + passives */}
      <mesh position={[w * 0.2, h + 0.012, d * 0.08]} castShadow raycast={() => null}>
        <boxGeometry args={[w * 0.1, 0.024, d * 0.08]} />
        <meshStandardMaterial color="#c9ced6" metalness={0.85} roughness={0.3} />
      </mesh>
      <Smd position={[w * 0.04, h + 0.012, d * 0.16]} size={[0.07, 0.024, 0.05]} tone="#6b4b2a" />
      <Smd position={[w * 0.14, h + 0.012, d * 0.2]} size={[0.05, 0.024, 0.04]} tone="#2d3748" />
      <Smd position={[w * 0.28, h + 0.012, d * 0.06]} size={[0.05, 0.024, 0.04]} tone="#2d3748" />
      <Smd position={[-w * 0.36, h + 0.012, d * 0.24]} size={[0.06, 0.024, 0.045]} tone="#805a35" />
      {/* USB connector sitting on the front edge of the board */}
      {usb && (
        <group position={[0, h + 0.018, d * 0.4]}>
          <mesh castShadow raycast={() => null}>
            <boxGeometry args={[w * 0.21, 0.05, d * 0.09]} />
            <meshStandardMaterial color="#c3ccd6" metalness={0.9} roughness={0.28} />
          </mesh>
          <mesh position={[0, 0, d * 0.05]} raycast={() => null}>
            <boxGeometry args={[w * 0.16, 0.03, 0.006]} />
            <meshStandardMaterial color="#10151b" roughness={0.7} metalness={0.2} />
          </mesh>
        </group>
      )}
      <Button position={[-w * 0.3, h + 0.04, d * 0.3]} radius={0.035} height={0.035} />
      <Button position={[-w * 0.16, h + 0.04, d * 0.3]} radius={0.035} height={0.035} />
      <Silk text="EN" position={[-w * 0.3, h + 0.002, d * 0.2]} width={w * 0.07} opacity={0.75} />
      <Silk text="BOOT" position={[-w * 0.16, h + 0.002, d * 0.2]} width={w * 0.08} opacity={0.75} />
      <Silk text={title} position={[w * 0.14, h + 0.002, -d * 0.33]} width={w * 0.26} color="#cbd5e1" />
      <Silk text="3V3" position={[-w * 0.4, h + 0.002, headerZ - d * 0.06]} width={w * 0.09} opacity={0.8} />
      <Silk text="GND" position={[-w * 0.24, h + 0.002, headerZ - d * 0.06]} width={w * 0.1} opacity={0.8} />
      <Silk text="BIT" position={[w * 0.3, h + 0.002, headerZ - d * 0.06]} width={w * 0.09} opacity={0.8} />
      <Header count={12} position={[-w * 0.18, h, headerZ]} gap={w * 0.058} height={0.09} />
      <Header count={12} position={[-w * 0.18, h, -headerZ]} gap={w * 0.058} height={0.09} />
      <Header count={4} position={[w * 0.34, h, headerZ]} gap={w * 0.052} height={0.09} />
      <Hole position={[-w * 0.44, 0, -d * 0.42]} radius={0.035} top={h} />
      <Hole position={[w * 0.44, 0, -d * 0.42]} radius={0.035} top={h} />
      <mesh position={[w * 0.36, h + 0.006, d * 0.34]} raycast={() => null}>
        <boxGeometry args={[0.05, 0.008, 0.03]} />
        <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={0.9} toneMapped={false} />
      </mesh>
    </group>
  );
}

/**
 * ESP32-DevKitC V4: black PCB, ESP32-WROOM module with its PCB antenna, micro
 * USB socket, CP2102 bridge, 3.3 V regulator, EN and BOOT buttons and two
 * 19-pin headers. The pin names match the Espressif pinout of the real board.
 */
export function Esp32DevKitModel({
  size,
  accent = "#22d3ee",
  pinsActive = false,
}: {
  size: Size;
  accent?: string;
  pinsActive?: boolean;
}) {
  const [w, h, d] = size;
  const [hover, setHover] = useState<{ name: string; fn: string; header: string; index: number; x: number; z: number } | null>(null);
  const pitch = 0.1;
  const span = (ESP32_J2.length - 1) * pitch;
  const x0 = -span / 2;
  const headerZ = d / 2 - 0.055;
  const labelZ = headerZ - 0.13;

  const hit = (pin: { name: string; fn: string }, index: number, side: -1 | 1) => {
    const x = x0 + index * pitch;
    const z = side * headerZ;
    return (
      <group key={`${side}-${index}`} position={[x, h + 0.085, z]}>
        <mesh
          onPointerDown={(event) => event.stopPropagation()}
          onPointerOver={(event) => {
            event.stopPropagation();
            setHover({ name: pin.name, fn: pin.fn, header: side < 0 ? "J2" : "J3", index: index + 1, x, z });
          }}
          onPointerOut={(event) => {
            event.stopPropagation();
            setHover(null);
          }}
        >
          <boxGeometry args={[0.088, 0.16, 0.09]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
      </group>
    );
  };

  return (
    <group>
      <Pcb w={w} h={h} d={d} color="#0f151c" edge="#6f6a48" radius={0.025} />

      {/* public silkscreen of the board */}
      <Silk text="ESP32-DEVKITC" position={[0.46, h + 0.0015, 0.07]} width={0.52} color="#e6ebf2" opacity={0.9} />
      <Silk text="V4" position={[0.83, h + 0.0015, 0.07]} width={0.09} color="#9fb0c2" opacity={0.85} />
      <mesh position={[-w / 2 + 0.09, h + 0.002, -d / 2 + 0.08]} rotation={[-Math.PI / 2, 0, 0]} raycast={() => null}>
        <circleGeometry args={[0.028, 16]} />
        <meshBasicMaterial color="#e6ebf2" transparent opacity={0.85} />
      </mesh>

      {/* ESP32-WROOM module: PCB, shield can, castellated pads, PCB antenna */}
      <group position={[-0.52, 0, 0]}>
        <RoundedBox args={[0.66, 0.045, 0.62]} radius={0.008} smoothness={1} position={[0, h + 0.022, 0]} castShadow receiveShadow raycast={() => null}>
          <meshStandardMaterial color="#1b2430" roughness={0.7} metalness={0.1} />
        </RoundedBox>
        {/* shield can over the radio and the flash */}
        <RoundedBox args={[0.4, 0.052, 0.32]} radius={0.01} smoothness={1} position={[0.05, h + 0.07, 0]} castShadow raycast={() => null}>
          <meshStandardMaterial color="#c2cbd6" metalness={0.92} roughness={0.3} />
        </RoundedBox>
        <mesh position={[0.05, h + 0.097, 0]} raycast={() => null}>
          <boxGeometry args={[0.3, 0.003, 0.24]} />
          <meshStandardMaterial color="#97a3b1" metalness={0.9} roughness={0.36} />
        </mesh>
        <Silk text="ESP32-WROOM-32E" position={[0.05, h + 0.0995, 0.02]} width={0.3} color="#59646f" opacity={0.95} />
        {/* antenna keep-out and meander trace */}
        <mesh position={[-0.27, h + 0.0235, 0]} raycast={() => null}>
          <boxGeometry args={[0.1, 0.003, 0.26]} />
          <meshStandardMaterial color="#b98f3e" metalness={0.75} roughness={0.45} />
        </mesh>
        {[0, 1, 2, 3].map((i) => (
          <mesh key={i} position={[-0.3 + i * 0.022, h + 0.0265, 0.02]} rotation={[-Math.PI / 2, 0, 0]} raycast={() => null}>
            <planeGeometry args={[0.008, 0.2]} />
            <meshStandardMaterial color="#d9a94e" metalness={0.8} roughness={0.35} />
          </mesh>
        ))}
        {[-1, 1].map((side) =>
          Array.from({ length: 7 }).map((_, i) => (
            <mesh key={`${side}-${i}`} position={[-0.24 + i * 0.08, h + 0.016, side * 0.31]} raycast={() => null}>
              <boxGeometry args={[0.045, 0.012, 0.014]} />
              <meshStandardMaterial {...MAT.gold} />
            </mesh>
          )),
        )}
      </group>

      {/* micro-USB socket on the right edge */}
      <group position={[w / 2 - 0.06, h, 0]}>
        <RoundedBox args={[0.26, 0.13, 0.23]} radius={0.012} smoothness={1} position={[0.06, 0.065, 0]} castShadow raycast={() => null}>
          <meshStandardMaterial color="#c5ced8" metalness={0.9} roughness={0.28} />
        </RoundedBox>
        <mesh position={[-0.075, 0.065, 0]} raycast={() => null}>
          <boxGeometry args={[0.012, 0.095, 0.185]} />
          <meshStandardMaterial color="#0a0e13" roughness={0.8} metalness={0.1} />
        </mesh>
        <mesh position={[-0.072, 0.065, 0]} raycast={() => null}>
          <boxGeometry args={[0.014, 0.05, 0.12]} />
          <meshStandardMaterial color="#d8dee6" roughness={0.6} metalness={0.1} />
        </mesh>
        {[-1, 1].map((side) => (
          <mesh key={side} position={[0.02, 0.006, side * 0.14]} raycast={() => null}>
            <boxGeometry args={[0.07, 0.012, 0.02]} />
            <meshStandardMaterial {...MAT.solder} />
          </mesh>
        ))}
      </group>

      {/* USB-UART bridge and its passives */}
      <Chip w={0.2} h={0.035} d={0.2} position={[0.5, h, -0.22]} pins={8} label="CP2102" labelColor="#8b98a8" />
      <Smd position={[0.72, h + 0.012, -0.36]} size={[0.05, 0.024, 0.04]} tone="#2d3748" />
      <Smd position={[0.72, h + 0.012, -0.28]} size={[0.045, 0.024, 0.035]} tone="#805a35" />
      <Smd position={[0.34, h + 0.012, -0.34]} size={[0.05, 0.024, 0.04]} tone="#2d3748" />

      {/* 3.3 V regulator with its tab and three leads */}
      <group position={[0.56, h, 0.26]}>
        <mesh position={[0, 0.016, 0]} castShadow raycast={() => null}>
          <boxGeometry args={[0.13, 0.032, 0.17]} />
          <meshStandardMaterial color="#161b22" roughness={0.5} metalness={0.12} />
        </mesh>
        <mesh position={[0, 0.033, 0]} raycast={() => null}>
          <boxGeometry args={[0.08, 0.006, 0.09]} />
          <meshStandardMaterial {...MAT.solder} />
        </mesh>
        {[-1, 0, 1].map((i) => (
          <mesh key={i} position={[0, 0.006, i * 0.05]} raycast={() => null}>
            <boxGeometry args={[0.09, 0.01, 0.016]} />
            <meshStandardMaterial {...MAT.solder} />
          </mesh>
        ))}
        <Silk text="1117" position={[0, 0.034, 0]} width={0.08} color="#7d8794" />
      </group>
      {[0, 1].map((i) => (
        <mesh key={i} position={[0.36 + i * 0.14, h + 0.018, 0.36]} castShadow raycast={() => null}>
          <boxGeometry args={[0.05, 0.036, 0.045]} />
          <meshStandardMaterial color="#8a7a55" roughness={0.6} metalness={0.1} />
        </mesh>
      ))}

      {/* EN and BOOT tact switches */}
      <Button position={[0.3, h + 0.01, 0.36]} radius={0.055} height={0.04} ringColor="#c8ccd2" />
      <Button position={[0.3, h + 0.01, -0.36]} radius={0.055} height={0.04} ringColor="#c8ccd2" />
      <Silk text="EN" position={[0.14, h + 0.0015, 0.36]} width={0.07} opacity={0.9} />
      <Silk text="BOOT" position={[0.11, h + 0.0015, -0.36]} width={0.1} opacity={0.9} />

      {/* power indicator */}
      <mesh position={[0.78, h + 0.008, 0.16]} raycast={() => null}>
        <boxGeometry args={[0.035, 0.016, 0.028]} />
        <meshStandardMaterial color="#22c55e" emissive="#22c55e" emissiveIntensity={0.9} toneMapped={false} />
      </mesh>

      {/* header blocks and the printed pin names */}
      <Header count={ESP32_J2.length} position={[0, h, -headerZ]} gap={pitch} height={0.085} />
      <Header count={ESP32_J3.length} position={[0, h, headerZ]} gap={pitch} height={0.085} />
      <PinLabels names={ESP32_J2.map((p) => p.name)} width={span + 0.1} depth={0.15} position={[0, h + 0.0018, -labelZ]} flip />
      <PinLabels names={ESP32_J3.map((p) => p.name)} width={span + 0.1} depth={0.15} position={[0, h + 0.0018, labelZ]} />
      {pinsActive &&
        [-1, 1].map((side) => (
          <mesh key={side} position={[0, h + 0.002, side * (headerZ + 0.05)]} rotation={[-Math.PI / 2, 0, 0]} raycast={() => null}>
            <planeGeometry args={[span + 0.14, 0.012]} />
            <meshBasicMaterial color={accent} transparent opacity={0.55} depthWrite={false} toneMapped={false} />
          </mesh>
        ))}

      {ESP32_J2.map((pin, i) => hit(pin, i, -1))}
      {ESP32_J3.map((pin, i) => hit(pin, i, 1))}

      {hover && (
        <Html
          center
          distanceFactor={5}
          position={[hover.x, h + 0.3, hover.z]}
          style={{ pointerEvents: "none" }}
        >
          <div className="w-[190px] rounded border border-line bg-bg/95 px-2 py-1.5 text-[10px] leading-tight text-ink shadow-lg">
            <div className="mono text-[11px] font-semibold text-rf">{hover.name}</div>
            <div className="mt-0.5 text-muted">{hover.fn}</div>
            <div className="mono mt-0.5 text-[9px] text-muted/80">
              ESP32-DevKitC V4 · header {hover.header} · pin {hover.index}/19
            </div>
          </div>
        </Html>
      )}
    </group>
  );
}

/** Arduino Uno R3: teal PCB, USB-B and barrel jack, DIP ATmega328P, labelled headers. */
export function ArduinoModel({ size, pinsActive = false }: { size: Size; pinsActive?: boolean }) {
  const [w, h, d] = size;
  const headerZ = d / 2 - 0.09;
  const labelZ = headerZ - 0.14;
  return (
    <group>
      <Pcb w={w} h={h} d={d} color="#0d6f63" edge="#6f6a48" radius={0.03} />

      <Silk text="ARDUINO UNO" position={[0.15, h + 0.0015, 0.2]} width={0.62} opacity={0.95} />
      <Silk text="R3" position={[0.62, h + 0.0015, 0.2]} width={0.09} color="#bfe8e1" opacity={0.9} />
      <Silk text="DIGITAL (PWM~)" position={[-0.1, h + 0.0015, headerZ - 0.29]} width={0.44} color="#d6efe9" opacity={0.85} />
      <Silk text="POWER" position={[-0.72, h + 0.0015, -headerZ + 0.29]} width={0.22} color="#d6efe9" opacity={0.85} />
      <Silk text="ANALOG IN" position={[0.85, h + 0.0015, -headerZ + 0.29]} width={0.24} color="#d6efe9" opacity={0.85} />

      {/* USB-B socket on the left edge */}
      <group position={[-w / 2 + 0.02, h, 0.42]}>
        <mesh position={[0.1, 0.1, 0]} castShadow raycast={() => null}>
          <boxGeometry args={[0.3, 0.2, 0.28]} />
          <meshStandardMaterial color="#c3ccd6" metalness={0.88} roughness={0.3} />
        </mesh>
        <mesh position={[-0.05, 0.1, 0]} raycast={() => null}>
          <boxGeometry args={[0.01, 0.13, 0.2]} />
          <meshStandardMaterial color="#0a0e13" roughness={0.85} metalness={0.1} />
        </mesh>
        <mesh position={[0.0, 0.1, 0]} raycast={() => null}>
          <boxGeometry args={[0.02, 0.06, 0.13]} />
          <meshStandardMaterial color="#e2e8f0" roughness={0.6} metalness={0.1} />
        </mesh>
      </group>

      {/* barrel jack on the left edge */}
      <group position={[-w / 2 + 0.16, h + 0.02, -0.55]} rotation={[0, 0, Math.PI / 2]}>
        <mesh castShadow raycast={() => null}>
          <cylinderGeometry args={[0.17, 0.17, 0.3, 22]} />
          <meshStandardMaterial color="#14181e" roughness={0.6} metalness={0.2} />
        </mesh>
        <mesh position={[0, 0.16, 0]} raycast={() => null}>
          <cylinderGeometry args={[0.06, 0.06, 0.02, 16]} />
          <meshStandardMaterial color="#05070a" roughness={0.9} />
        </mesh>
      </group>

      {/* ATmega328P in a DIP-28 package */}
      <group position={[0.0, h, -0.12]}>
        <RoundedBox args={[1.26, 0.085, 0.34]} radius={0.012} smoothness={1} position={[0, 0.043, 0]} castShadow raycast={() => null}>
          <meshStandardMaterial color="#14181d" roughness={0.55} metalness={0.08} />
        </RoundedBox>
        <mesh position={[-0.5, 0.087, 0]} rotation={[-Math.PI / 2, 0, 0]} raycast={() => null}>
          <ringGeometry args={[0.05, 0.06, 18, 1, 0, Math.PI]} />
          <meshStandardMaterial color="#05070a" roughness={0.9} />
        </mesh>
        <Silk text="ATmega328P" position={[0.06, 0.087, 0.04]} width={0.42} color="#8d97a4" />
        {Array.from({ length: 14 }).map((_, i) =>
          [-1, 1].map((side) => (
            <mesh key={`${side}-${i}`} position={[-0.565 + i * 0.086, 0.012, side * 0.185]} raycast={() => null}>
              <boxGeometry args={[0.035, 0.012, 0.06]} />
              <meshStandardMaterial {...MAT.solder} />
            </mesh>
          )),
        )}
      </group>

      {/* USB-serial bridge, crystal, regulator and bulk capacitors */}
      <Chip w={0.2} h={0.03} d={0.2} position={[-0.72, h, 0.42]} pins={8} label="MEGA16U2" labelColor="#8b98a8" />
      <mesh position={[0.5, h + 0.03, 0.5]} castShadow raycast={() => null}>
        <boxGeometry args={[0.13, 0.06, 0.07]} />
        <meshStandardMaterial color="#c9ced6" metalness={0.88} roughness={0.3} />
      </mesh>
      <Silk text="16MHz" position={[0.5, h + 0.0015, 0.62]} width={0.16} opacity={0.8} />
      <mesh position={[0.66, h + 0.03, -0.52]} castShadow raycast={() => null}>
        <boxGeometry args={[0.13, 0.06, 0.17]} />
        <meshStandardMaterial color="#161b22" roughness={0.5} metalness={0.12} />
      </mesh>
      {[0, 1].map((i) => (
        <mesh key={i} position={[-0.16 + i * 0.17, h + 0.01, -0.55]} castShadow raycast={() => null}>
          <cylinderGeometry args={[0.075, 0.075, 0.22, 18]} />
          <meshStandardMaterial color="#1b2330" roughness={0.45} metalness={0.3} />
        </mesh>
      ))}

      {/* reset button and the pin-13 LED */}
      <Button position={[-w / 2 + 0.26, h + 0.012, 0.78]} radius={0.05} height={0.04} ringColor="#c8ccd2" />
      <Silk text="RESET" position={[-w / 2 + 0.26, h + 0.0015, 0.63]} width={0.14} opacity={0.85} />
      <mesh position={[0.13, h + 0.008, 0.34]} raycast={() => null}>
        <boxGeometry args={[0.03, 0.018, 0.025]} />
        <meshStandardMaterial color="#f59e0b" emissive="#f59e0b" emissiveIntensity={0.8} toneMapped={false} />
      </mesh>
      <Silk text="L" position={[0.03, h + 0.0015, 0.34]} width={0.05} opacity={0.8} />

      {/* headers: digital block A and B on top, power and analog below */}
      <Header count={10} position={[-0.45, h, headerZ]} gap={0.1} height={0.09} />
      <Header count={8} position={[0.85, h, headerZ]} gap={0.1} height={0.09} />
      <Header count={7} position={[-0.72, h, -headerZ]} gap={0.1} height={0.09} />
      <Header count={6} position={[0.88, h, -headerZ]} gap={0.1} height={0.09} />
      <PinLabels
        names={["SCL", "SDA", "AREF", "GND", "13", "12", "11", "10", "9", "8"]}
        width={1.06}
        depth={0.12}
        position={[-0.45, h + 0.0018, labelZ]}
        flip
      />
      <PinLabels
        names={["7", "6", "5", "4", "3", "2", "1", "0"]}
        width={0.86}
        depth={0.12}
        position={[0.85, h + 0.0018, labelZ]}
        flip
      />
      <PinLabels
        names={["IOREF", "RESET", "3V3", "5V", "GND", "GND", "VIN"]}
        width={0.7}
        depth={0.12}
        position={[-0.72, h + 0.0018, -labelZ]}
      />
      <PinLabels
        names={["A0", "A1", "A2", "A3", "A4", "A5"]}
        width={0.6}
        depth={0.12}
        position={[0.88, h + 0.0018, -labelZ]}
      />
      {pinsActive &&
        [-1, 1].map((side) => (
          <mesh key={side} position={[0, h + 0.002, side * (headerZ + 0.05)]} rotation={[-Math.PI / 2, 0, 0]} raycast={() => null}>
            <planeGeometry args={[w * 0.88, 0.012]} />
            <meshBasicMaterial color="#22d3ee" transparent opacity={0.4} depthWrite={false} toneMapped={false} />
          </mesh>
        ))}

      <Hole position={[-w * 0.44, 0, -d * 0.4]} radius={0.035} top={h} />
      <Hole position={[w * 0.44, 0, d * 0.3]} radius={0.035} top={h} />
    </group>
  );
}

/**
 * Generic manufactured module PCB used by the RF source, harvester, modulator,
 * comparator and decoder modules — chip, passives, connector, headers, silk.
 */
export function ModuleBoardModel({
  size,
  color = "#12303a",
  accent = "#22d3ee",
  chipLabel = "IC",
  title = "MODULE",
  connector = "sma",
  pads = true,
}: {
  size: Size;
  color?: string;
  accent?: string;
  chipLabel?: string;
  title?: string;
  connector?: "sma" | "header" | "none";
  pads?: boolean;
}) {
  const [w, h, d] = size;
  return (
    <group>
      <Pcb w={w} h={h} d={d} color={color} />
      <Chip
        w={w * 0.3}
        h={0.055}
        d={d * 0.28}
        position={[-w * 0.14, h, -d * 0.04]}
        pins={16}
        label={chipLabel}
        labelColor="#8b98a8"
      />
      <mesh position={[w * 0.2, h + 0.014, -d * 0.2]} castShadow raycast={() => null}>
        <boxGeometry args={[w * 0.1, 0.028, d * 0.12]} />
        <meshStandardMaterial color="#c9ced6" metalness={0.88} roughness={0.3} />
      </mesh>
      <Smd position={[w * 0.02, h + 0.012, d * 0.24]} size={[0.08, 0.026, 0.05]} tone="#6b4b2a" />
      <Smd position={[w * 0.16, h + 0.012, d * 0.26]} size={[0.06, 0.026, 0.045]} tone="#2d3748" />
      <Smd position={[-w * 0.34, h + 0.012, d * 0.2]} size={[0.05, 0.026, 0.04]} tone="#2d3748" />
      <Smd position={[-w * 0.26, h + 0.012, -d * 0.28]} size={[0.07, 0.026, 0.05]} tone="#805a35" />
      <Silk text={title} position={[w * 0.06, h + 0.002, -d * 0.34]} width={w * 0.34} color="#dbe7f2" />
      <Silk text="915 MHz" position={[w * 0.06, h + 0.002, -d * 0.26]} width={w * 0.26} color="#9fb3c4" opacity={0.75} />
      {connector === "sma" && (
        <group position={[w * 0.42, h, d * 0.34]}>
          <mesh position={[0, 0.05, 0]} castShadow raycast={() => null}>
            <cylinderGeometry args={[0.075, 0.075, 0.1, 20]} />
            <meshStandardMaterial {...MAT.gold} />
          </mesh>
          <mesh position={[0, 0.11, 0]} castShadow raycast={() => null}>
            <cylinderGeometry args={[0.035, 0.035, 0.09, 14]} />
            <meshStandardMaterial color="#d8dee6" metalness={0.95} roughness={0.22} />
          </mesh>
          <mesh position={[0, 0.05, -0.06]} raycast={() => null}>
            <boxGeometry args={[0.13, 0.02, 0.03]} />
            <meshStandardMaterial {...MAT.solder} />
          </mesh>
        </group>
      )}
      {connector === "header" && <Header count={3} position={[w * 0.36, h, d * 0.36]} gap={w * 0.1} height={0.08} />}
      {pads && (
        <>
          <Pad position={[-w * 0.5 + 0.08, h, d * 0.36]} />
          <Pad position={[-w * 0.5 + 0.18, h, d * 0.36]} />
          <Pad position={[-w * 0.5 + 0.08, h, d * 0.46]} />
        </>
      )}
      <mesh position={[0, h * 0.5, -d * 0.5 - 0.001]} raycast={() => null}>
        <boxGeometry args={[w * 0.9, h * 0.55, 0.004]} />
        <meshStandardMaterial color="#0b1e26" roughness={0.9} metalness={0.1} />
      </mesh>
      <mesh position={[0, h + 0.001, d * 0.46]} raycast={() => null}>
        <boxGeometry args={[w * 0.36, 0.004, 0.012]} />
        <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={0.35} />
      </mesh>
    </group>
  );
}

/** Edge-mount SMA connector on a small interface PCB. */
export function ConnectorBoardModel({ size, color = "#334155", accent = "#22d3ee" }: { size: Size; color?: string; accent?: string }) {
  const [w, h, d] = size;
  return (
    <group>
      <Pcb w={w} h={h} d={d} color={color} />
      <mesh position={[-w * 0.2, h + 0.05, 0]} castShadow raycast={() => null}>
        <cylinderGeometry args={[0.055, 0.055, 0.1, 18]} />
        <meshStandardMaterial {...MAT.gold} />
      </mesh>
      <mesh position={[-w * 0.2, h + 0.1, 0]} castShadow raycast={() => null}>
        <cylinderGeometry args={[0.022, 0.022, 0.07, 12]} />
        <meshStandardMaterial color="#d8dee6" metalness={0.95} roughness={0.22} />
      </mesh>
      <mesh position={[0, h + 0.008, d * 0.24]} raycast={() => null}>
        <boxGeometry args={[w * 0.4, 0.006, 0.01]} />
        <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={0.4} />
      </mesh>
      <Silk text="RF 50Ω" position={[w * 0.16, h + 0.002, -d * 0.12]} width={w * 0.42} opacity={0.8} />
      <Pad position={[w * 0.28, h, d * 0.18]} />
      <Pad position={[w * 0.38, h, d * 0.18]} size={[0.05, 0.012, 0.04]} />
    </group>
  );
}

/** Passive matching network PCB with three SMD elements and two RF pads. */
export function MatchingBoardModel({ size }: { size: Size }) {
  const [w, h, d] = size;
  return (
    <group>
      <Pcb w={w} h={h} d={d} color="#1b2230" />
      <Smd position={[-w * 0.18, h + 0.014, 0]} size={[0.05, 0.028, 0.04]} tone="#8a6a3f" />
      <Smd position={[0, h + 0.014, 0]} size={[0.07, 0.028, 0.05]} tone="#2f3947" />
      <Smd position={[w * 0.18, h + 0.014, 0]} size={[0.05, 0.028, 0.04]} tone="#8a6a3f" />
      <mesh position={[0, h + 0.001, d * 0.24]} raycast={() => null}>
        <boxGeometry args={[w * 0.76, 0.004, 0.008]} />
        <meshStandardMaterial {...MAT.copper} />
      </mesh>
      <Silk text="MATCH" position={[0, h + 0.002, -d * 0.28]} width={w * 0.4} opacity={0.8} />
      <Leg position={[-w * 0.45, h * 0.5, 0]} height={h} rotation={[Math.PI / 2, 0, 0]} />
      <Leg position={[w * 0.45, h * 0.5, 0]} height={h} rotation={[Math.PI / 2, 0, 0]} />
    </group>
  );
}
