import type { ComponentSpec, PinDef, PinType } from "@/types/components";

export interface ConnectionResult {
  ok: boolean;
  message: string;
}

export const PIN_LABEL: Record<PinType, string> = {
  power: "Power",
  ground: "Ground",
  rf: "RF",
  digital: "Digital",
  analog: "Analog",
};

export const WIRE_COLOR: Record<PinType, string> = {
  power: "#ef4444",
  ground: "#94a3b8",
  rf: "#22d3ee",
  digital: "#22c55e",
  analog: "#f59e0b",
};

export const PIN_COLOR: Record<PinType, string> = WIRE_COLOR;

/**
 * Insulation colours for the physical hookup wires on the bench. Kept apart
 * from the signal-domain colours used by the UI so a black ground wire stays
 * readable on the dark workbench.
 */
export const WIRE_INSULATION: Record<PinType, string> = {
  power: "#d1372f",
  ground: "#1c2127",
  digital: "#2f9e57",
  rf: "#2fb4c9",
  analog: "#d8a13a",
};

/** Insulation colours a student can pick for a jumper wire. */
export const JUMPER_COLOURS: Record<string, string> = {
  Red: "#d1372f",
  Black: "#1c2127",
  Yellow: "#d8a13a",
  Green: "#2f9e57",
  Blue: "#2f6fd0",
  White: "#d9dde3",
  Orange: "#e07b39",
  Cyan: "#2fb4c9",
};

/**
 * Electrical compatibility rules for the simulator.
 * RF must stay on RF ports, digital outputs cannot be tied together,
 * and an analog signal cannot drive a digital input directly.
 */
export function checkConnection(
  a: { spec: ComponentSpec; pin: PinDef; componentId: string },
  b: { spec: ComponentSpec; pin: PinDef; componentId: string },
): ConnectionResult {
  if (a.componentId === b.componentId) {
    return { ok: false, message: "A component cannot be wired to itself." };
  }

  const pinA = a.pin;
  const pinB = b.pin;

  if (pinA.type === "rf" || pinB.type === "rf") {
    if (pinA.type !== "rf" || pinB.type !== "rf") {
      return {
        ok: false,
        message: "Connection rejected: RF ports can only join other RF ports. Rectify RF into DC before it reaches analog or digital pins.",
      };
    }
    return { ok: true, message: "RF connection created." };
  }

  if (pinA.type === "ground" || pinB.type === "ground") {
    if (pinA.type !== "ground" || pinB.type !== "ground") {
      return {
        ok: false,
        message: "Connection rejected: a ground pin must be joined to another ground node.",
      };
    }
    return { ok: true, message: "Ground connection created." };
  }

  if (pinA.type === "power" || pinB.type === "power") {
    if (pinA.type !== "power" || pinB.type !== "power") {
      return {
        ok: false,
        message: "Connection rejected: power rails cannot be joined to analog or digital signal pins.",
      };
    }
    if (pinA.direction === "out" && pinB.direction === "out") {
      return {
        ok: false,
        message: "Connection rejected: two power outputs cannot be tied together. Use a regulator or a switch between supplies.",
      };
    }
    return { ok: true, message: "Power connection created." };
  }

  if (pinA.type === "digital" && pinB.type === "digital") {
    if (pinA.direction === "out" && pinB.direction === "out") {
      return { ok: false, message: "Connection rejected: two digital outputs cannot drive the same net." };
    }
    if (pinA.direction === "in" && pinB.direction === "in") {
      return { ok: false, message: "Connection rejected: both pins are digital inputs. The net needs a driver." };
    }
    return { ok: true, message: "Digital connection created." };
  }

  if (pinA.type === "analog" && pinB.type === "analog") {
    return { ok: true, message: "Analog connection created." };
  }

  return {
    ok: false,
    message: "Connection rejected: incompatible pin types. Insert the proper conditioning stage (rectifier, detector or comparator) between these domains.",
  };
}

export function describePin(spec: ComponentSpec, pin: PinDef): string {
  return `${spec.name} · ${pin.label} — ${PIN_LABEL[pin.type]} ${pin.direction} · ${pin.description}`;
}
