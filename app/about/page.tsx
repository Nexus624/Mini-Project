import React from "react";
import Link from "next/link";
import { Antenna, Binary, Boxes, Cpu, Gauge, Radio, ShieldCheck, Waves, Zap } from "lucide-react";
import { COMPONENT_COUNT } from "@/lib/component-registry";

const STACK = [
  ["Framework", "Next.js App Router + React + TypeScript"],
  ["Styling", "Tailwind CSS with a token-driven dark/light theme"],
  ["3D", "@react-three/fiber, drei, Three.js primitives"],
  ["Simulation", "Custom TypeScript engine (electrical, RF, backscatter, energy, receiver)"],
  ["Storage", "Browser localStorage; architecture ready for a database"],
  ["Icons", "Lucide React"],
];

const MODULES = [
  {
    title: "Workspace",
    file: "lib/simulator-store.tsx",
    body: "Reducer-based project state with undo/redo, selection, wiring state and dialogs. Serialisable as JSON.",
    icon: Boxes,
  },
  {
    title: "Electrical",
    file: "simulation/nets.ts",
    body: "Union-find net solver over wires and internal component links, used for power, ground and signal continuity.",
    icon: Cpu,
  },
  {
    title: "Validation",
    file: "simulation/validation.ts",
    body: "Per-device checks for supply, rectifier, storage, control path, detector, comparator and decoder wiring.",
    icon: ShieldCheck,
  },
  {
    title: "RF + backscatter",
    file: "simulation/plant.ts, simulation/engine.ts",
    body: "Friis paths, reflection coefficient from switch loads, noise, detection and bit-error decisions.",
    icon: Waves,
  },
  {
    title: "Energy",
    file: "lib/calculations/energy.ts",
    body: "Rectifier efficiency curve, capacitor integration and E = ½CV² storage accounting.",
    icon: Zap,
  },
  {
    title: "Presentation",
    file: "components/workbench, components/*monitor",
    body: "3D scene, monitors and charts that render state produced by the engine — no synthetic values.",
    icon: Gauge,
  },
];

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-[1200px] px-4 py-10">
      <header className="max-w-3xl">
        <span className="section-title">About</span>
        <h1 className="mt-1 text-[28px] font-semibold tracking-tight text-ink">
          An engineering demonstration, built to be inspected
        </h1>
        <p className="mt-2 text-[13px] leading-relaxed text-muted">
          AMBIENT LAB was built for an engineering college project on ambient backscatter communication. The goal
          is not a polished animation of a paper — it is a working environment where the circuit, the link budget
          and the decoding can be inspected, changed and deliberately broken.
        </p>
      </header>

      <section className="mt-8 grid gap-3 md:grid-cols-3">
        {[
          {
            icon: Radio,
            title: "Device 1",
            body: "A conventional CW transmitter: battery, switch, regulator, prebuilt RF module and antenna. It illuminates the tag and also interferes at the receiver.",
          },
          {
            icon: Antenna,
            title: "Device 2",
            body: "A tag built from discrete parts: Schottky rectifier, storage capacitor, RF switch, load network and binary controller. It reflects, it does not transmit.",
          },
          {
            icon: Binary,
            title: "Device 3",
            body: "A constructed detector with a comparator and decoder. It reconstructs the payload and reports errors when the link is too weak.",
          },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.title} className="card">
              <Icon size={17} className="text-rf" />
              <h2 className="mt-2 text-[13.5px] font-semibold text-ink">{item.title}</h2>
              <p className="mt-1 text-[11.5px] leading-relaxed text-muted">{item.body}</p>
            </div>
          );
        })}
      </section>

      <section className="mt-10">
        <span className="section-title">Architecture</span>
        <h2 className="mt-1 text-[20px] font-semibold text-ink">Engine first, interface second</h2>
        <p className="mt-2 max-w-3xl text-[12.5px] leading-relaxed text-muted">
          The simulation engine knows nothing about React or Three.js. It consumes a plant description derived from
          the wired circuit and returns simulation state; the UI only renders that state. {COMPONENT_COUNT}{" "}
          components, each with pins, configurable properties, validation rules and a simulation role, are defined
          in one registry.
        </p>
        <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {MODULES.map((module) => {
            const Icon = module.icon;
            return (
              <div key={module.title} className="rounded-lg border border-line bg-panel p-4">
                <div className="flex items-center gap-2">
                  <Icon size={15} className="text-rf" />
                  <h3 className="text-[12.5px] font-semibold text-ink">{module.title}</h3>
                </div>
                <p className="mono mt-1 text-[9.5px] text-muted">{module.file}</p>
                <p className="mt-1.5 text-[11px] leading-relaxed text-muted">{module.body}</p>
              </div>
            );
          })}
        </div>
      </section>

      <section className="mt-10 grid gap-4 lg:grid-cols-[1.1fr_1fr]">
        <div className="rounded-lg border border-line bg-panel p-5">
          <span className="section-title">Technology</span>
          <dl className="mt-2 divide-y divide-line/60">
            {STACK.map(([label, value]) => (
              <div key={label} className="flex flex-wrap items-baseline justify-between gap-2 py-2">
                <dt className="text-[11px] uppercase tracking-wide text-muted">{label}</dt>
                <dd className="text-[12px] text-ink">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="rounded-lg border border-line bg-panel p-5">
          <span className="section-title">Honesty statement</span>
          <p className="mt-2 text-[12px] leading-relaxed text-muted">
            The simulator distinguishes physically calculated behaviour from educational approximation. Path loss,
            reflection coefficient, capacitor energy and storage integration are computed. Rectifier efficiency,
            direct-carrier rejection, RF switch parasitics and the bit decision are simplified models, documented on
            the documentation page.
          </p>
          <ul className="mt-3 space-y-1.5 text-[11.5px] text-muted">
            <li className="flex gap-1.5"><span className="text-ok">·</span> Every graph derives from engine state.</li>
            <li className="flex gap-1.5"><span className="text-ok">·</span> Every toolbar button performs its action.</li>
            <li className="flex gap-1.5"><span className="text-ok">·</span> Every module explains its internals.</li>
            <li className="flex gap-1.5"><span className="text-warn">·</span> No SPICE, no EM solver, no LoRa decoding.</li>
          </ul>
          <div className="mt-4 flex flex-wrap gap-2">
            <Link href="/documentation#limitations" className="btn">
              Read the limitations
            </Link>
            <Link href="/simulator" className="btn btn-primary">
              Open the simulator
            </Link>
          </div>
        </div>
      </section>

      <section className="mt-10 rounded-lg border border-line bg-panel/50 p-5">
        <span className="section-title">Acknowledgement of scope</span>
        <p className="mt-2 max-w-3xl text-[11.5px] leading-relaxed text-muted">
          Ambient backscatter communication is an active research area. This project implements the core principle
          — impedance modulation of an existing carrier, with energy harvesting and envelope detection — at a level
          appropriate for an undergraduate demonstration. It is not a validated hardware design, and its output
          should not be quoted as a measurement. All trademarks and third-party names belong to their owners; no
          third-party logos are used.
        </p>
      </section>
    </div>
  );
}
