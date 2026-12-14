export interface Tutorial {
  id: string;
  title: string;
  level: "Beginner" | "Intermediate" | "Advanced";
  minutes: number;
  summary: string;
  steps: { title: string; body: string }[];
  components: string[];
  practice: string;
}

export const TUTORIALS: Tutorial[] = [
  {
    id: "intro",
    title: "1. Introduction to the simulator",
    level: "Beginner",
    minutes: 6,
    summary:
      "Learn the layout of the workbench: component library, 3D bench, inspector and the simulation panels.",
    steps: [
      {
        title: "The four regions",
        body: "The component library on the left holds every part. The centre is the 3D workbench with three device zones. The inspector on the right shows the selected component's properties and pins. The bottom panel holds simulation controls and the signal, energy, data and log monitors.",
      },
      {
        title: "Device zones",
        body: "Device 1 is the RF carrier transmitter, Device 2 is the backscatter tag and Device 3 is the receiver. Every component belongs to one device; validation and the RF model use that assignment.",
      },
      {
        title: "Camera and panels",
        body: "Drag with the left mouse button to orbit, right-drag to pan and scroll to zoom. The toolbar can fit the view, switch to a top view, or collapse either side panel so you have more bench space.",
      },
      {
        title: "Simulation state",
        body: "Nothing is simulated until you press RUN. The validation badge in the toolbar tells you whether the circuit is complete enough to run.",
      },
    ],
    components: [],
    practice: "Load the three-device example from Projects and press Fit to screen. Identify which components make up each of the three devices.",
  },
  {
    id: "placing",
    title: "2. How to place components",
    level: "Beginner",
    minutes: 5,
    summary: "Place parts on the grid, move them, rotate them and assign them to the right device.",
    steps: [
      {
        title: "Choose a part",
        body: "Search or expand a category in the left library and click a part. The workbench enters placement mode: a translucent ghost follows your cursor on the 0.5 m grid.",
      },
      {
        title: "Drop it",
        body: "Click the workbench to place it. It is automatically assigned to the nearest device zone, shown by the coloured outline on the bench.",
      },
      {
        title: "Adjust the assignment",
        body: "Select the component and use the Device buttons in the inspector. A component with no device is ignored by validation and by the RF model.",
      },
      {
        title: "Move and rotate",
        body: "Drag a component to move it; the position is snapped to the grid. Use Rotate in the inspector to turn it in 45° steps. Moving an antenna changes the simulated distances immediately.",
      },
    ],
    components: ["resistor", "antenna", "rf-transmitter"],
    practice: "Place three resistors, one in each device zone, then move the Device 2 resistor to the far side of the bench and confirm the zone outline changes colour.",
  },
  {
    id: "wiring",
    title: "3. How to connect circuit pins",
    level: "Beginner",
    minutes: 7,
    summary: "Create valid connections between pins and understand why some are rejected.",
    steps: [
      {
        title: "Pins and colours",
        body: "Every component shows small ports. Red is power, grey is ground, cyan is RF, green is digital and amber is analog. Hover a pin to see its name, type and function.",
      },
      {
        title: "Click to wire",
        body: "Click a source pin, then click a compatible destination pin. A curved wire appears; digital wires are dashed and RF wires are cyan.",
      },
      {
        title: "Compatibility rules",
        body: "RF connects only to RF. Ground connects only to ground. Two power outputs cannot be tied together, and two digital outputs cannot share a net. Analog cannot drive a digital input without a comparator.",
      },
      {
        title: "Delete a wire",
        body: "Click a wire to select it, then use Delete selected in the toolbar or the Delete button in the inspector. Deleting a component also deletes its wires.",
      },
    ],
    components: ["rf-switch", "binary-controller", "digital-control"],
    practice: "Try to connect the binary controller's OUT pin directly to an antenna's RF pin. Read the rejection message and then wire it through the digital control input and RF switch instead.",
  },
  {
    id: "power",
    title: "4. How to build a basic power circuit",
    level: "Beginner",
    minutes: 8,
    summary: "Wire battery → switch → regulator → transmitter, with a shared ground return.",
    steps: [
      {
        title: "Source and switch",
        body: "Place a DC battery and an ON/OFF switch in Device 1. Connect battery POS to switch IN. The switch is a series element, not a parallel one.",
      },
      {
        title: "Regulation",
        body: "Place a voltage regulator and wire switch OUT to VIN. Set the output to 3.3 V. It keeps the transmitter rail stable even as the battery voltage drops.",
      },
      {
        title: "Power the transmitter",
        body: "Wire regulator VOUT to the RF transmitter's VCC. Connect the battery negative, transmitter GND and regulator GND to one Device 1 ground symbol.",
      },
      {
        title: "Verify",
        body: "Open the validation report. Power supply, power path, ground reference and transmitter should all pass. A VCC-to-GND short is reported as an error.",
      },
    ],
    components: ["battery", "switch", "regulator", "rf-transmitter"],
    practice: "Open the switch while the simulation runs and watch the carrier and harvested power collapse.",
  },
  {
    id: "rf",
    title: "5. How RF transmission works",
    level: "Beginner",
    minutes: 9,
    summary: "Carrier frequency, transmit power, antenna gain and free-space path loss.",
    steps: [
      {
        title: "The carrier",
        body: "The RF Carrier Transmitter generates a continuous sine wave at its configured frequency (915 MHz by default) and power (+20 dBm = 100 mW).",
      },
      {
        title: "Radiating it",
        body: "The antenna converts the guided wave into a radiated one. Gain describes how much the antenna concentrates power in a direction compared with an isotropic radiator.",
      },
      {
        title: "Path loss",
        body: "Received power follows a Friis link budget: P_rx = P_tx + G_tx + G_rx − 20log10(4πd/λ). Higher frequency or greater distance means more loss.",
      },
      {
        title: "What the simulator does",
        body: "Distances come from the 3D antenna positions. Move an antenna and the incident power, the direct interference at Device 3 and the reflected path all change.",
      },
    ],
    components: ["rf-transmitter", "antenna", "rssi-meter"],
    practice: "Double the distance between Device 1 and Device 2 by dragging the tag antenna, and record how much the incident power falls. Compare with the 6 dB per doubling predicted by the model.",
  },
  {
    id: "harvesting",
    title: "6. Introduction to RF energy harvesting",
    level: "Intermediate",
    minutes: 10,
    summary: "Rectify the incoming carrier with Schottky diodes and store the DC energy.",
    steps: [
      {
        title: "Why Schottky",
        body: "An RF signal delivers only a few hundred millivolts at the antenna. A silicon diode's 0.7 V drop would waste all of it, so Schottky diodes with 0.15–0.3 V drops are used.",
      },
      {
        title: "The rectifier",
        body: "Feed the antenna into the RF input connector, then into a diode whose cathode charges a storage capacitor. Two diodes in series raise the available voltage but increase losses.",
      },
      {
        title: "Storage",
        body: "The capacitor stores E = ½CV². A larger capacitor holds more energy but takes longer to reach the controller's minimum operating voltage.",
      },
      {
        title: "The honest limits",
        body: "Rectifier efficiency is not constant. It depends on input power, frequency and diode characteristics, and below a turn-on threshold there is no usable DC at all. The model reports this explicitly.",
      },
    ],
    components: ["schottky-diode", "electrolytic", "rf-input", "voltmeter"],
    practice: "Open the Energy monitor and reduce the harvester efficiency until the net balance becomes negative. Watch the storage voltage decay towards the brownout threshold.",
  },
  {
    id: "backscatter",
    title: "7. How backscatter communication works",
    level: "Intermediate",
    minutes: 10,
    summary: "Impedance modulation, reflection coefficient and why the tag needs no transmitter.",
    steps: [
      {
        title: "Reflection",
        body: "An antenna terminated in a load reflects part of the incoming wave. The reflection coefficient Γ = (Z_L − Z₀)/(Z_L + Z₀) depends only on the load and the 50 Ω reference.",
      },
      {
        title: "Two states",
        body: "Switching the load between two resistances produces two reflection coefficients. The difference between them is what a receiver can detect.",
      },
      {
        title: "Binary data",
        body: "Bit 1 selects one load, bit 0 the other. The tag never generates a carrier — it only changes the amplitude of the reflection, which is On-Off Keying backscatter.",
      },
      {
        title: "The hard part",
        body: "The reflected signal is far weaker than the direct carrier at the receiver, so the receiver must reject most of the direct signal before it can decode the modulation.",
      },
    ],
    components: ["rf-switch", "resistor", "binary-controller"],
    practice: "Change the switch's high-state load from 500 Ω to 50 Ω and compare the two reflection coefficients in the Data monitor.",
  },
  {
    id: "modulator",
    title: "8. How to build a backscatter modulator",
    level: "Intermediate",
    minutes: 12,
    summary: "Wire the controller, buffer, RF switch and load network in Device 2.",
    steps: [
      {
        title: "Antenna to switch",
        body: "Connect the receiving antenna's RF port to the RF switch ANT terminal. The switch is the element that changes the antenna termination.",
      },
      {
        title: "The load network",
        body: "Connect a resistor from LOAD to ground. With 10 Ω and 500 Ω the switch produces |Γ| ≈ 0.67 and 0.82 — a small but detectable amplitude change.",
      },
      {
        title: "Control path",
        body: "Controller OUT → digital control input IN, then OUT → switch CTRL. Never wire the controller to the antenna: it cannot drive an RF node and would bypass the switch.",
      },
      {
        title: "Timing",
        body: "Set the bit sequence (10110010 by default) and the bit rate. The switching energy per transition is charged to the tag's power budget in the Energy monitor.",
      },
    ],
    components: ["rf-switch", "digital-control", "binary-controller", "resistor"],
    practice: "Set the bit rate to 100 bit/s and check that the reflected waveform still follows the bits. Then increase the switching energy and see the consumption change.",
  },
  {
    id: "decoding",
    title: "9. How to receive and decode binary data",
    level: "Advanced",
    minutes: 12,
    summary: "Detector, RC filter, comparator, decoder and the reality of bit errors.",
    steps: [
      {
        title: "Detection",
        body: "A Schottky diode at the receiving antenna rectifies the envelope. The resistor and capacitor form a low-pass filter that removes the carrier and keeps the bit-rate modulation.",
      },
      {
        title: "Slicing",
        body: "Signal conditioning buffers the envelope and the comparator turns it into clean logic levels at a configured threshold.",
      },
      {
        title: "Decoding",
        body: "The binary decoder samples the comparator output at the bit rate and assembles a frame. The display and Data monitor show what was actually received.",
      },
      {
        title: "Errors are the point",
        body: "When the modulation is below the detection threshold or the SNR is poor, bits are decided from noise. The simulator reports a bit error count instead of pretending the link always works.",
      },
    ],
    components: ["schottky-diode", "capacitor", "comparator", "binary-decoder", "binary-display"],
    practice: "Drag Device 3 away from the tag while the simulation runs. Note the SNR and when the decoded frame stops matching 10110010.",
  },
  {
    id: "full-demo",
    title: "10. How to run the complete three-device simulation",
    level: "Advanced",
    minutes: 15,
    summary: "Run the full link, read every monitor and explain what is physically modelled.",
    steps: [
      {
        title: "Load and validate",
        body: "Open the Three-Device Ambient Backscatter Communication project. Confirm the validation badge reads Validated before running.",
      },
      {
        title: "Run",
        body: "Press RUN. Device 1 radiates the carrier, Device 2 charges its storage capacitor and begins switching, and Device 3 receives both the direct carrier and the weak reflection.",
      },
      {
        title: "Read the monitors",
        body: "Signal shows incident, direct and reflected levels. Energy shows harvested power versus consumption. Data compares 10110010 with the received frame. Log records each decoded frame.",
      },
      {
        title: "Break it deliberately",
        body: "Move the tag farther away, enable an obstacle, or lower the direct-carrier rejection. Watch the SNR degrade and bit errors appear. That failure behaviour is the engineering lesson.",
      },
    ],
    components: ["rf-transmitter", "rf-switch", "binary-controller", "comparator", "binary-decoder"],
    practice: "Find the maximum distance between Device 2 and Device 3 at which the frame still decodes without errors, and explain which term in the link budget limits it.",
  },
];
