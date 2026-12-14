/** Capacitor energy: E = 0.5 * C * V^2 */
export function capacitorEnergy(capacitanceF: number, voltageV: number): number {
  return 0.5 * capacitanceF * voltageV * voltageV;
}

export function voltageFromEnergy(capacitanceF: number, energyJ: number): number {
  if (capacitanceF <= 0) return 0;
  return Math.sqrt((2 * energyJ) / capacitanceF);
}

/**
 * Charge / discharge a storage capacitor for a time step.
 * dV/dt = (P_in - P_out) / (C * V)
 */
export function stepCapacitor(
  state: { voltage: number; capacitance: number; maxVoltage: number },
  netPowerW: number,
  dtSec: number,
): { voltage: number; energyJ: number; acceptedPowerW: number } {
  const v = Math.max(state.voltage, 0.02);
  let next = state.voltage + (netPowerW / (state.capacitance * v)) * dtSec;
  const clampedHigh = Math.min(next, state.maxVoltage);
  const clampedLow = Math.max(clampedHigh, 0);
  const accepted = (capacitorEnergy(state.capacitance, clampedHigh) - capacitorEnergy(state.capacitance, clampedLow)) / Math.max(dtSec, 1e-6);
  return {
    voltage: Number(clampedLow.toFixed(4)),
    energyJ: capacitorEnergy(state.capacitance, clampedLow),
    acceptedPowerW: accepted,
  };
}

/** Static current draw of a CMOS-ish load: P = C * V^2 * f */
export function switchingPower(capacitanceF: number, voltageV: number, frequencyHz: number): number {
  return capacitanceF * voltageV * voltageV * frequencyHz;
}

/**
 * Simplified rectifier efficiency curve for an RF-to-DC harvester.
 * Efficiency rises with input power and saturates at maxEfficiency; below
 * the diode turn-on threshold nothing is harvested.
 */
export function rectifierEfficiency(
  inputDbm: number,
  thresholdDbm: number,
  maxEfficiency: number,
  compressionDbm = 12,
): number {
  if (inputDbm <= thresholdDbm) return 0;
  const span = compressionDbm - thresholdDbm;
  if (span <= 0) return maxEfficiency;
  const normalized = Math.min(1, (inputDbm - thresholdDbm) / span);
  // A real rectifier is not linear: use a soft power curve.
  return maxEfficiency * Math.pow(normalized, 0.65);
}
