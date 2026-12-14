"use client";

import React, { useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Html, Line } from "@react-three/drei";
import * as THREE from "three";

function Device({
  position,
  color,
  label,
  sub,
}: {
  position: [number, number, number];
  color: string;
  label: string;
  sub: string;
}) {
  return (
    <group position={position}>
      <mesh position={[0, 0.16, 0]} castShadow>
        <boxGeometry args={[1.5, 0.32, 1.0]} />
        <meshStandardMaterial color="#131c27" roughness={0.6} metalness={0.25} />
      </mesh>
      <mesh position={[0, 0.33, 0]}>
        <boxGeometry args={[1.25, 0.02, 0.78]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.25} />
      </mesh>
      <mesh position={[-0.45, 0.47, -0.2]}>
        <boxGeometry args={[0.34, 0.1, 0.28]} />
        <meshStandardMaterial color="#0b1220" roughness={0.4} metalness={0.4} />
      </mesh>
      <mesh position={[0.35, 0.44, 0.1]}>
        <boxGeometry args={[0.42, 0.06, 0.34]} />
        <meshStandardMaterial color="#1f2937" roughness={0.45} />
      </mesh>
      <mesh position={[0.55, 0.85, 0]}>
        <cylinderGeometry args={[0.025, 0.025, 1.05, 10]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.9} roughness={0.25} />
      </mesh>
      <mesh position={[0.55, 1.12, 0]}>
        <sphereGeometry args={[0.07, 12, 12]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={1.6} />
      </mesh>
      <Html position={[0, -0.05, 0.7]} center distanceFactor={9} style={{ pointerEvents: "none" }}>
        <div className="whitespace-nowrap text-center" style={{ color }}>
          <div className="mono text-[9px] font-semibold tracking-[0.18em]">{label}</div>
          <div className="mono text-[7px] tracking-[0.1em] opacity-60">{sub}</div>
        </div>
      </Html>
    </group>
  );
}

function Rings({
  origin,
  color,
  active,
  max = 3.2,
  speed = 0.5,
}: {
  origin: [number, number, number];
  color: string;
  active: boolean;
  max?: number;
  speed?: number;
}) {
  const group = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!group.current) return;
    group.current.children.forEach((child, index) => {
      const phase = (clock.elapsedTime * speed + index / 3) % 1;
      child.scale.setScalar(0.2 + phase * max);
      const material = (child as THREE.Mesh).material as THREE.MeshBasicMaterial;
      material.opacity = active ? (1 - phase) * 0.35 : 0;
      child.visible = active;
    });
  });
  return (
    <group ref={group} position={origin}>
      {[0, 1, 2].map((i) => (
        <mesh key={i}>
          <sphereGeometry args={[1, 16, 10]} />
          <meshBasicMaterial color={color} wireframe transparent opacity={0.3} depthWrite={false} />
        </mesh>
      ))}
    </group>
  );
}

function ReflectedPulse({ from, to, color }: { from: [number, number, number]; to: [number, number, number]; color: string }) {
  const group = useRef<THREE.Group>(null);
  const curve = React.useMemo(
    () =>
      new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(...from),
        new THREE.Vector3((from[0] + to[0]) / 2, 1.9, (from[2] + to[2]) / 2),
        new THREE.Vector3(...to),
      ),
    [from, to],
  );

  useFrame(({ clock }) => {
    if (!group.current) return;
    group.current.children.forEach((child, index) => {
      const t = (clock.elapsedTime * 0.22 + index * 0.17) % 1;
      const point = curve.getPoint(t);
      child.position.copy(point);
      const material = (child as THREE.Mesh).material as THREE.MeshStandardMaterial;
      material.opacity = Math.sin(t * Math.PI) * 0.9;
    });
  });

  return (
    <group ref={group}>
      {[0, 1, 2, 3, 4].map((i) => (
        <mesh key={i}>
          <sphereGeometry args={[0.055, 10, 10]} />
          <meshStandardMaterial color={color} emissive={color} emissiveIntensity={1.4} transparent opacity={0.8} />
        </mesh>
      ))}
    </group>
  );
}

function Scene() {
  return (
    <group rotation={[0, -0.16, 0]}>
      <Device position={[-3.4, 0, 0.4]} color="#6d28d9" label="DEVICE 1" sub="RF CARRIER" />
      <Device position={[0, 0, -0.2]} color="#0d9488" label="DEVICE 2" sub="BACKSCATTER TAG" />
      <Device position={[3.4, 0, 0.5]} color="#15803d" label="DEVICE 3" sub="RECEIVER" />

      <Rings origin={[-2.85, 1.12, 0.4]} color="#6d28d9" active max={4.6} speed={0.33} />
      <Rings origin={[0.55, 1.12, -0.2]} color="#0d9488" active max={3.2} speed={0.6} />

      <Line
        points={[
          [-2.85, 1.12, 0.4],
          [-1.4, 1.55, 0.1],
          [0.55, 1.12, -0.2],
        ]}
        color="#3b82f6"
        lineWidth={1}
        dashed
        dashSize={0.12}
        gapSize={0.1}
        transparent
        opacity={0.5}
      />
      <ReflectedPulse from={[0.55, 1.12, -0.2]} to={[3.95, 1.12, 0.5]} color="#0d9488" />
      <Line
        points={[
          [-2.85, 1.12, 0.4],
          [0, 2.2, 0.6],
          [3.95, 1.12, 0.5],
        ]}
        color="#1f8ea3"
        lineWidth={0.8}
        dashed
        dashSize={0.26}
        gapSize={0.22}
        transparent
        opacity={0.35}
      />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} receiveShadow>
        <planeGeometry args={[14, 8]} />
        <meshStandardMaterial color="#eef1f7" roughness={0.95} metalness={0.02} />
      </mesh>
    </group>
  );
}

export function HeroScene() {
  return (
    <div className="h-[320px] w-full sm:h-[380px]">
      <Canvas
        camera={{ position: [0, 3.6, 8.2], fov: 42 }}
        dpr={[1, 1.75]}
        gl={{ alpha: true, antialias: true }}
        style={{ background: "transparent" }}
      >
        <ambientLight intensity={0.95} />
        <hemisphereLight args={["#ffffff", "#e4e8f1", 0.85]} />
        <directionalLight position={[6, 9, 4]} intensity={1.9} castShadow />
        <pointLight position={[-4, 3, 3]} intensity={9} color="#6d28d9" distance={12} />
        <pointLight position={[4, 2.4, 3]} intensity={8} color="#0d9488" distance={12} />
        <Scene />
      </Canvas>
    </div>
  );
}
