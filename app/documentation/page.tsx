import React from "react";
import Link from "next/link";
import { AlertTriangle, BookMarked } from "lucide-react";

const SECTIONS = [
  ["overview", "1. Project overview"],
  ["abc", "2. Ambient backscatter communication"],
  ["device1", "3. Device 1 architecture"],
  ["device2", "4. Device 2 architecture"],
  ["device3", "5. Device 3 architecture"],
  ["harvesting", "6. RF energy harvesting"],
  ["impedance", "7. Impedance modulation"],
  ["propagation", "8. RF signal propagation"],
  ["data", "9. Binary data transmission"],
  ["detection", "10. Receiver detection"],
  ["assumptions", "11. Simulation assumptions"],
  ["limitations", "12. Limitations"],
] as const;

export default function DocumentationPage() {
  return (
    <div className="mx-auto max-w-[1400px] px-4 py-10">
      <header>
        <span className="section-title">Documentation</span>
        <h1 className="mt-1 text-[28px] font-semibold tracking-tight text-ink">
          Technical reference and model description
        </h1>
        <p className="mt-2 max-w-3xl text-[13px] leading-relaxed text-muted">
          This page documents what the simulator computes, how each device is modelled, and precisely where the
          model is simplified. It is written to be defensible in a project review: no behaviour is presented as
          laboratory-accurate unless it is actually calculated.
        </p>
      </header>

      <div className="mt-6 grid gap-6 lg:grid-cols-[260px_1fr]">
        <nav className="h-max rounded-lg border border-line bg-panel p-2 lg:sticky lg:top-20">
          <div className="flex items-center gap-1.5 px-2 py-1.5 text-[10.5px] uppercase tracking-wide text-muted">
            <BookMarked size={12} /> Contents
          </div>
          <div className="space-y-0.5">
            {SECTIONS.map(([id, title]) => (
              <a
                key={id}
                href={`#${id}`}
                className="block rounded px-2 py-1.5 text-[11.5px] text-muted hover:bg-panel2 hover:text-ink"
              >
                {title}
              </a>
            ))}
          </div>
        </nav>

        <article className="space-y-8">
          <Section id="overview" title="1. Project overview">
            <p>
              AMBIENT LAB is a browser-based 3D electronics workbench built around a three-device ambient
              backscatter communication demonstration. The user places components, wires pins with electrical
              domain rules, validates the circuit and then runs a discrete-time simulation whose results appear in
              signal, energy, data and log panels.
            </p>
            <p>
              The system is deliberately split: the workspace model (components, wires, settings) is independent of
              the simulation engine, and the engine is pure TypeScript with no React dependency. The same engine
              functions can be evaluated in isolation for testing.
            </p>
            <List
              items={[
                "Electrical layer: connectivity, net resolution and circuit validation.",
                "RF layer: Friis link budget, antenna gains, obstacle loss, two-leg backscatter path.",
                "Modulation layer: load impedance → reflection coefficient → reflected amplitude.",
                "Energy layer: rectifier efficiency, capacitor integration, load consumption.",
                "Receiver layer: detection threshold, noise, direct-carrier rejection, per-bit decision.",
              ]}
            />
          </Section>

          <Section id="abc" title="2. Ambient backscatter communication">
            <p>
              A conventional radio generates its own carrier, which costs power. Ambient backscatter instead
              reuses a carrier that is already present: a tag changes how much of that incoming wave its antenna
              reflects, and a receiver observes the change. The tag is a modulator, not a transmitter.
            </p>
            <p>
              In this project Device 1 provides a known continuous-wave carrier, so the demonstration is
              technically a bistatic backscatter link with a dedicated illuminator rather than purely ambient
              radiation. That distinction is stated explicitly: the physics of impedance modulation is identical,
              while the available input power is controlled instead of opportunistic.
            </p>
            <Formula>P_received ∝ P_incident · |Γ|², with Γ = (Z_L − Z₀)/(Z_L + Z₀)</Formula>
            <p>
              The receiver faces the same fundamental challenge in both cases: the direct carrier arriving from
              Device 1 is far stronger than the small modulated component returned by Device 2.
            </p>
          </Section>

          <Section id="device1" title="3. Device 1 architecture">
            <p>
              Device 1 is a conventional transmitter built from a battery, an ON/OFF switch, a linear voltage
              regulator, a prebuilt RF carrier module and an antenna. The module exposes VCC, GND and RF OUT; its
              internal synthesiser and power amplifier are given and are not simulated component by component.
            </p>
            <List
              items={[
                "Carrier: continuous wave, default 915 MHz, configurable 100–2600 MHz.",
                "Output power: default +20 dBm, configurable −10 to +33 dBm.",
                "Antenna gain: default 2 dBi, propagated into every link-budget path.",
                "Power chain is validated: supply must actually reach VCC, and the antenna must reach RF OUT.",
              ]}
            />
            <p>
              The transmitted power used by the engine is read from the transmitter component, so changing its
              properties changes every downstream number rather than a cosmetic label.
            </p>
          </Section>

          <Section id="device2" title="4. Device 2 architecture">
            <p>
              Device 2 is the tag and is the heart of the project. It contains two constructed circuits that share a
              receiving antenna:
            </p>
            <List
              items={[
                "Energy harvesting: RF input → Schottky diode rectifier → storage electrolytic/supercapacitor, with a bleeder resistor.",
                "Backscatter switching: antenna → RF switch → load resistor network, driven by the controller through a digital buffer.",
                "Controller: a prebuilt binary data controller that streams the configured payload and draws a modelled current.",
              ]}
            />
            <p>
              Two operating modes are available. In <span className="text-ink">low-power</span> mode the tag runs
              from a small external cell, modelled as a 3.0 V rail, while its consumption is still reported. In{" "}
              <span className="text-ink">RF harvesting</span> mode the storage capacitor supplies the controller and
              the simulation integrates its voltage over time. If the voltage falls below the controller minimum,
              the tag is marked browned out and no modulation occurs.
            </p>
            <p>
              The validation explicitly rejects a controller wired directly to the antenna. The controller must
              drive the switching element, never the RF node.
            </p>
          </Section>

          <Section id="device3" title="5. Device 3 architecture">
            <p>
              Device 3 is a constructed receiver: a receiving antenna, an RF input stage, a Schottky detector diode,
              an RC filter, a conditioning block, a comparator, a binary decoder and an output display. The
              comparator, decoder and display are prebuilt blocks because their internal logic is not the subject
              of the study, but the detector and filter are individual components that the student wires.
            </p>
            <List
              items={[
                "Detection threshold is a simulation parameter, adjusted by the comparator threshold.",
                "Noise figure and bandwidth determine the thermal noise floor at the receiver.",
                "Direct-carrier rejection models how well the detector removes the unmodulated illuminator signal.",
                "The decoder reports the bits it actually decided, not the bits that were sent.",
              ]}
            />
          </Section>

          <Section id="harvesting" title="6. RF energy harvesting">
            <p>
              Received RF power at the tag is computed from Device 1's power, both antenna gains, the 915 MHz
              frequency and the measured distance. The rectifier then converts a fraction of that power into DC:
            </p>
            <Formula>P_dc = P_incident · η(P_in), η rising with input power up to η_max</Formula>
            <p>
              Below the configured turn-on threshold, efficiency is zero: this is a deliberate representation of
              the fact that a rectifier cannot harvest arbitrarily small signals. Above the threshold the model
              uses a soft power curve that saturates at the configured peak efficiency.
            </p>
            <p>
              Storage is integrated as a real capacitor: dV/dt = (P_harvest − P_consumed) / (C·V), clamped between
              0 V and the capacitor's voltage rating. Stored energy is reported as E = ½CV². Consumption includes
              the controller current, the switching energy per transition and capacitor leakage.
            </p>
            <div className="rounded border border-warn/30 bg-warn/5 p-3 text-[11.5px] leading-relaxed text-warn">
              The simulator never claims that RF harvesting is guaranteed. A negative net balance is displayed as an
              energy deficit and the storage voltage visibly decays.
            </div>
          </Section>

          <Section id="impedance" title="7. Impedance modulation">
            <p>
              The RF switch connects the antenna to one of two load resistances. For a purely resistive load
              against a 50 Ω reference, the reflection coefficient is calculated directly, and the reflected
              signal is that coefficient applied to the incident wave.
            </p>
            <Formula>Γ = (R_L − 50)/(R_L + 50), reflected power scaled by |Γ|² (−20 dB per decade of |Γ|)</Formula>
            <p>
              Default values of 10 Ω and 500 Ω give |Γ| ≈ 0.67 and 0.82. That is a deliberately modest contrast:
              real on-off keying backscatter produces a small amplitude change, which is exactly why the receiver
              design matters. The modulation contrast is visible in the Data monitor as the two reflection states.
            </p>
            <p>
              The switching element is an educational model. A generic MOSFET connected to an antenna would not be
              a validated RF switch at 915 MHz; parasitics, matching and bias networks are not simulated.
            </p>
          </Section>

          <Section id="propagation" title="8. RF signal propagation">
            <p>
              Three paths are computed every simulation step:
            </p>
            <List
              items={[
                "Device 1 → Device 2: the incident carrier that powers and is reflected by the tag.",
                "Device 2 → Device 3: the two-leg backscatter path (1→2→3) with the reflection coefficient applied.",
                "Device 1 → Device 3: the direct carrier that acts as interference at the receiver.",
              ]}
            />
            <Formula>FSPL(dB) = 20·log10(4πd/λ), P_rx(dBm) = P_tx + G_tx + G_rx − FSPL</Formula>
            <p>
              Distances are the horizontal distances between the antenna models in the 3D scene, scaled so that one
              workbench unit represents 0.35 m. An optional obstacle adds a configurable loss in dB to every path.
              Antenna gain is read from each device's antenna component.
            </p>
            <p>
              This is a simplified backscatter link-budget model, not a field solver. It ignores multipath, phase,
              polarisation loss, near-field coupling and antenna impedance mismatch.
            </p>
          </Section>

          <Section id="data" title="9. Binary data transmission">
            <p>
              The binary controller reads a payload (default 10110010), a bit rate and a repeat flag. At each bit
              interval the current bit selects the impedance state, so the reflected amplitude follows the payload.
              The engine advances bits from simulated time, not from animation frames, so changing the speed changes
              how fast results accumulate without changing the physics.
            </p>
            <p>
              Transmitted bits are compared with the receiver's decisions. A frame record is appended when the
              sequence completes, containing the sent frame, the received frame and the error count.
            </p>
          </Section>

          <Section id="detection" title="10. Receiver detection">
            <p>
              The receiver decision is the most important honest simplification. The engine computes the difference
              in received power between the two reflection states, treats that as the modulation signal, and
              compares it with the noise plus the residual direct carrier that the detector fails to reject:
            </p>
            <Formula>
              SNR = P_mod / (kTBF + P_direct / R_reject), BER ≈ ½·exp(−SNR/2) for non-coherent OOK
            </Formula>
            <p>
              A deterministic pseudo-random sequence then produces bit errors with that probability, so results are
              repeatable for the same configuration. If the modulation is below the detection threshold, or the tag
              is inactive, decisions become effectively random and the frame fails visibly.
            </p>
            <p>
              This models the difficulty of the direct carrier without pretending to implement a real
              self-interference cancellation chain.
            </p>
          </Section>

          <Section id="assumptions" title="11. Simulation assumptions">
            <div className="overflow-x-auto rounded border border-line">
              <table className="w-full text-left text-[11.5px]">
                <thead className="bg-panel2/60 text-[10px] uppercase tracking-wide text-muted">
                  <tr>
                    <th className="px-3 py-2">Behaviour</th>
                    <th className="px-3 py-2">Modelled how</th>
                    <th className="px-3 py-2">Fidelity</th>
                  </tr>
                </thead>
                <tbody className="text-muted">
                  {[
                    ["Free-space path loss", "Friis equation with antenna gains", "Standard textbook"],
                    ["Reflection coefficient", "Real resistive load vs 50 Ω", "Simplified (no reactance)"],
                    ["Rectifier", "Power-dependent efficiency curve", "Approximation"],
                    ["Storage capacitor", "Explicit dV/dt integration", "Standard first-order"],
                    ["Receiver noise", "kTB + noise figure + residual carrier", "Simplified"],
                    ["Bit decision", "SNR-derived error probability", "Statistical model, not demodulator"],
                    ["Digital logic", "Ideal combinational blocks", "Behavioural"],
                    ["MOSFET / RF switch", "Two-state switch + energy per transition", "Conceptual"],
                  ].map((row) => (
                    <tr key={row[0]} className="border-t border-line/60">
                      <td className="px-3 py-1.5 text-ink">{row[0]}</td>
                      <td className="px-3 py-1.5">{row[1]}</td>
                      <td className="px-3 py-1.5">{row[2]}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Section>

          <Section id="limitations" title="12. Limitations">
            <div className="rounded border border-warn/30 bg-warn/5 p-4">
              <div className="flex items-center gap-2 text-[12.5px] font-semibold text-warn">
                <AlertTriangle size={14} /> Read before presenting results
              </div>
              <ul className="mt-2 space-y-1.5 text-[11.5px] leading-relaxed text-muted">
                <li>· No SPICE-level circuit solver: node voltages and currents are not solved simultaneously.</li>
                <li>· No full electromagnetic field solution, multipath, fading or phase coherence.</li>
                <li>· Antenna impedance mismatch, polarisation loss and near-field effects are ignored.</li>
                <li>· The MOSFET/RF switch model is conceptual; parasitic-aware RF design is out of scope.</li>
                <li>· LoRa backscatter is labelled experimental and is not decoded in the chirp domain.</li>
                <li>· Results are educational approximations and do not replace laboratory measurement.</li>
              </ul>
            </div>
            <p className="mt-3">
              Every number shown in the interface is computed by the engine from component properties and the 3D
              geometry. Nothing is randomly generated for display, and no button is decorative: if a control exists,
              it changes the simulation or the workspace.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Link href="/simulator" className="btn btn-primary">
                Open the simulator
              </Link>
              <Link href="/tutorials" className="btn">
                Start with the tutorials
              </Link>
            </div>
          </Section>
        </article>
      </div>
    </div>
  );
}

function Section({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} className="scroll-mt-20 rounded-lg border border-line bg-panel p-5">
      <h2 className="text-[16px] font-semibold text-ink">{title}</h2>
      <div className="mt-2 space-y-2.5 text-[12.5px] leading-relaxed text-muted">{children}</div>
    </section>
  );
}

function Formula({ children }: { children: React.ReactNode }) {
  return (
    <pre className="mono overflow-x-auto rounded border border-line bg-bg px-3 py-2 text-[11.5px] text-rf">
      {children}
    </pre>
  );
}

function List({ items }: { items: string[] }) {
  return (
    <ul className="space-y-1">
      {items.map((item) => (
        <li key={item} className="flex gap-1.5">
          <span className="text-rf">·</span>
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}
