# Ambient Lab component audit

Generated 2026-12-14T05:25:05.833Z from the live registry, net builder,
DC solver and RF plant. All numbers below come from that run, not from estimates.

## Totals

- Registered components: **51**
- Built-in projects: **10**
- Components with a DC electrical model: **25**
- Components with an RF / link-budget model: **25**
- Pin alignment failures (duplicate pin id, duplicate offset, offset outside the model box): **0**
- Components that snap into a breadboard at a standard 2.54 mm pitch: **47** of 51

## How the audit was made

1. Every spec in `lib/component-registry` was read. The 3D layer renders one
   terminal post at `pin.offset` for every pin of every spec
   (`components/workbench/scene-parts.tsx`), so the visible terminal and the
   electrical terminal share one coordinate by construction. The audit checks
   that these offsets are unique, inside the model envelope and that every pin
   has a stable id.
2. Breadboard insertion was tested by running the real `planInsertion()` for
   every spec on an 830-point board.
3. DC behaviour was tested by running `solveDcCircuit()` on the built-in bench
   circuits and on constructed series, parallel, reversed-diode, open, short and
   deleted-wire circuits.
4. RF behaviour was tested by running `derivePlant()`, `linkBudget()` and the
   frozen simulation on every built-in project.

## Per-component results

| Component | id | Category | Kind | 3D model | Pins | Pin check | Breadboard | DC model | RF model |
|---|---|---|---|---|---|---|---|---|---|
| DC Battery | `battery` | POWER | individual | `battery` 0.9 × 0.42 × 0.62 | 2 | yes | yes | yes | — |
| DC Voltage Source | `dc-source` | POWER | individual | `board` 0.85 × 0.18 × 0.55 | 2 | yes | yes | yes | — |
| Ground | `ground` | POWER | individual | `board` 0.5 × 0.1 × 0.5 | 1 | yes | yes | yes | — |
| ON/OFF Switch | `switch` | POWER | individual | `switch` 0.8 × 0.24 × 0.5 | 2 | yes | yes | yes | — |
| Resistor | `resistor` | PASSIVE | individual | `board` 0.44 × 0.12 × 0.2 | 2 | yes | yes | yes | — |
| Variable Resistor | `pot` | PASSIVE | individual | `board` 0.9 × 0.22 × 0.55 | 3 | yes | yes | yes | — |
| Capacitor | `capacitor` | PASSIVE | individual | `cap` 0.28 × 0.2 × 0.26 | 2 | yes | yes | yes | — |
| Electrolytic Capacitor | `electrolytic` | PASSIVE | individual | `can` 0.32 × 0.34 × 0.32 | 2 | yes | yes | yes | — |
| Supercapacitor | `supercapacitor` | PASSIVE | individual | `can` 0.68 × 0.56 × 0.68 | 2 | yes | yes | yes | — |
| Voltage Regulator | `regulator` | POWER | individual | `ic` 0.95 × 0.2 × 0.62 | 3 | yes | yes | yes | — |
| General Diode | `diode` | SEMICONDUCTORS | individual | `diode` 0.42 × 0.16 × 0.24 | 2 | yes | yes | yes | — |
| Schottky Diode | `schottky-diode` | SEMICONDUCTORS | individual | `diode` 0.42 × 0.16 × 0.24 | 2 | yes | yes | yes | — |
| LED | `led` | SEMICONDUCTORS | individual | `cap` 0.24 × 0.24 × 0.24 | 2 | yes | yes | yes | — |
| NPN Transistor | `npn` | SEMICONDUCTORS | individual | `ic` 0.7 × 0.3 × 0.6 | 3 | yes | yes | yes | — |
| PNP Transistor | `pnp` | SEMICONDUCTORS | individual | `ic` 0.7 × 0.3 × 0.6 | 3 | yes | yes | yes | — |
| N-MOSFET | `mosfet-n` | SEMICONDUCTORS | individual | `ic` 0.75 × 0.26 × 0.6 | 3 | yes | yes | yes | — |
| P-MOSFET | `pmos` | SEMICONDUCTORS | individual | `ic` 0.75 × 0.26 × 0.6 | 3 | yes | yes | yes | — |
| Arduino Uno (reference) | `arduino` | MICROCONTROLLERS | module | `mcu` 2.6 × 0.16 × 1.9 | 3 | yes | yes | yes | — |
| ESP32 (reference) | `esp32` | MICROCONTROLLERS | module | `mcu` 2.14 × 0.16 × 1.1 | 3 | yes | no | yes | — |
| Generic Low-Power Controller | `low-power-mcu` | MICROCONTROLLERS | individual | `ic` 0.95 × 0.2 × 0.65 | 3 | yes | yes | — | — |
| RF Carrier Transmitter | `rf-transmitter` | RF SOURCES | module | `module` 1.75 × 0.22 × 1.15 | 3 | yes | yes | — | yes |
| LoRa Signal Transmitter | `lora-transmitter` | RF SOURCES | module | `module` 1.6 × 0.22 × 1.05 | 3 | yes | yes | — | yes |
| RF Signal Generator | `rf-generator` | RF SOURCES | module | `module` 1.5 × 0.22 × 1 | 3 | yes | yes | — | yes |
| RF Antenna | `antenna` | ANTENNAS | individual | `antenna` 0.5 × 1.5 × 0.5 | 1 | yes | yes | — | yes |
| RF Receiving Antenna | `rx-antenna` | ANTENNAS | individual | `antenna` 0.45 × 1.25 × 0.45 | 1 | yes | yes | — | yes |
| Directional Antenna | `directional-antenna` | ANTENNAS | individual | `antenna` 0.75 × 1.3 × 0.75 | 1 | yes | yes | — | yes |
| Isotropic Antenna (model) | `isotropic-antenna` | ANTENNAS | individual | `antenna` 0.3 × 0.9 × 0.3 | 1 | yes | yes | — | yes |
| RF Input Connector | `rf-input` | RF ENERGY HARVESTING | individual | `board` 0.6 × 0.18 × 0.5 | 3 | yes | yes | yes | yes |
| RF Matching Network | `matching-network` | PASSIVE | individual | `board` 0.9 × 0.16 × 0.55 | 2 | yes | yes | yes | yes |
| RF Energy Harvester (reference) | `harvester-module` | RF ENERGY HARVESTING | module | `module` 1.35 × 0.2 × 0.9 | 3 | yes | yes | — | yes |
| RF Switch | `rf-switch` | BACKSCATTER | individual | `ic` 0.95 × 0.24 × 0.62 | 4 | yes | no | — | yes |
| Digital Control Input | `digital-control` | BACKSCATTER | individual | `board` 0.75 × 0.18 × 0.5 | 3 | yes | no | yes | yes |
| Backscatter Modulator (reference) | `modulator-module` | BACKSCATTER | module | `module` 1.35 × 0.2 × 0.9 | 3 | yes | yes | — | yes |
| Binary Data Controller | `binary-controller` | DIGITAL | module | `module` 1.5 × 0.2 × 1 | 3 | yes | yes | — | yes |
| Logic Input | `logic-input` | DIGITAL | individual | `switch` 0.7 × 0.26 × 0.45 | 2 | yes | yes | yes | yes |
| Logic Output | `logic-output` | DIGITAL | individual | `display` 0.7 × 0.4 × 0.4 | 2 | yes | yes | — | — |
| NOT Gate | `not-gate` | DIGITAL | individual | `ic` 0.8 × 0.22 × 0.5 | 2 | yes | yes | — | — |
| AND Gate | `and-gate` | DIGITAL | individual | `ic` 0.8 × 0.22 × 0.5 | 3 | yes | yes | — | — |
| OR Gate | `or-gate` | DIGITAL | individual | `ic` 0.8 × 0.22 × 0.5 | 3 | yes | yes | — | — |
| XOR Gate | `xor-gate` | DIGITAL | individual | `ic` 0.8 × 0.22 × 0.5 | 3 | yes | yes | — | — |
| Clock Generator | `clock` | DIGITAL | individual | `ic` 0.75 × 0.24 × 0.55 | 3 | yes | yes | — | — |
| Signal Comparator | `comparator` | RECEIVERS | module | `module` 1.25 × 0.2 × 0.85 | 5 | yes | yes | — | yes |
| Binary Decoder | `binary-decoder` | RECEIVERS | module | `module` 1.25 × 0.2 × 0.85 | 4 | yes | no | — | yes |
| Signal Conditioning | `signal-conditioning` | RECEIVERS | individual | `board` 0.9 × 0.18 × 0.55 | 3 | yes | yes | yes | yes |
| Binary Output Display | `binary-display` | DISPLAY & OUTPUT | individual | `display` 1.15 × 0.45 × 0.7 | 3 | yes | yes | — | yes |
| Digital Signal Monitor | `digital-monitor` | DISPLAY & OUTPUT | individual | `display` 0.85 × 0.4 × 0.55 | 2 | yes | yes | — | yes |
| Oscilloscope | `oscilloscope` | DISPLAY & OUTPUT | module | `meter` 1.3 × 0.5 × 0.9 | 2 | yes | yes | — | yes |
| RF Signal Strength Meter | `rssi-meter` | DISPLAY & OUTPUT | individual | `meter` 0.95 × 0.42 × 0.65 | 2 | yes | yes | — | yes |
| Voltage Meter | `voltmeter` | DISPLAY & OUTPUT | individual | `meter` 0.85 × 0.4 × 0.6 | 2 | yes | yes | — | yes |
| Current Meter | `ammeter` | DISPLAY & OUTPUT | individual | `meter` 0.85 × 0.4 × 0.6 | 2 | yes | yes | yes | yes |
| Energy Monitor | `energy-monitor` | DISPLAY & OUTPUT | module | `meter` 1.15 × 0.46 × 0.8 | 3 | yes | yes | — | yes |

"Breadboard = no" means the pin span does not fit the 2.54 mm hole grid: the
ESP32, the RF switch, the digital-control buffer and the binary decoder sit on
the bench and are wired, not inserted. The Arduino Uno model is a board-sized
module and is also used on the bench.

## Classification

- **Fully modelled (DC and RF where relevant):** battery, DC source, ground,
  switch, regulator, resistor, potentiometer, capacitor, electrolytic,
  supercapacitor, diode, Schottky diode, zener, LED, NPN, PNP, N-MOSFET,
  P-MOSFET, ESP32, Arduino, logic input, RF input, matching network,
  digital-control buffer, signal conditioning, ammeter.
- **Visually modelled, RF-model only:** antennas, RF transmitter, LoRa
  transmitter, signal generator, harvester module, RF switch, modulator module,
  binary controller, comparator, decoder, displays and instruments. Their 3D
  bodies and pins exist; their internal electronics are behavioural blocks.
- **Not modelled electrically:** `low-power-mcu`, `logic-output`, `not-gate`,
  `and-gate`, `or-gate`, `xor-gate`, `clock`. They can be placed and wired, and
  the netlist includes them, but no gate-level or MCU model runs. A circuit that
  needs them reports that it is not supported, and must not be described as
  simulated.

## Project results

| Project | Components | Wires | Boards | Validation | Problems | DC current | SNR |
|---|---|---|---|---|---|---|---|
| Basic RF Transmission | 7 | 8 | 0 | ready | 0 | 0 mA | -131.58 dB |
| RF Energy Harvesting Demonstration | 18 | 25 | 0 | ready | 0 | 0 mA | 14.8 dB |
| Basic Backscatter Modulation | 18 | 25 | 0 | ready | 0 | 0 mA | 14.8 dB |
| Three-Device Ambient Backscatter Communication | 29 | 44 | 0 | ready | 0 | 0 mA | 18.96 dB |
| Breadboard LED Circuit | 4 | 6 | 1 | ready | 0 | 21.212 mA | -72 dB |
| Breadboard RC Charging | 4 | 6 | 1 | ready | 0 | 0 mA | -72 dB |
| Breadboard Backscatter Prototype | 13 | 22 | 1 | ready | 0 | 0.006 mA | -145.76 dB |
| ESP32 GPIO-Controlled LED | 4 | 4 | 0 | ready | 0 | 5.909 mA | -72 dB |
| Switch-Controlled LED | 5 | 5 | 0 | ready | 0 | 21.212 mA | -72 dB |
| Transistor Switching | 6 | 7 | 0 | ready | 0 | 19.108 mA | -72 dB |

## Backscatter model assumptions

- Incident power uses a Friis link budget with the antenna gains, the tag,
  transmitter and receiver distances, and an optional obstacle loss.
- Rectifier efficiency is a single efficiency curve (peak efficiency and turn-on
  threshold), not a harmonic-balance diode model.
- Reflected power uses Γ = (R − Z₀)/(R + Z₀) for the wired load in state 0 and
  the open-state resistance in state 1. There is no full-wave EM simulation and
  no multipath.
- The storage capacitor is integrated with E = ½CV². A wired assist supply can
  hold the rail; without it the controller consumes the stored energy and
  browns out below its minimum voltage.
- The receiver compares the modulation power against a threshold. When the
  result is above threshold, bits are decoded with a bit error rate derived from
  SNR; when it is below threshold, the bits are random. The receiver never
  copies the transmitted sequence.
- Transistors are 1 Ω controlled switches, diodes are constant-forward-voltage
  branches, capacitors are open at DC. This is a DC nodal (MNA) solver, not
  SPICE.
