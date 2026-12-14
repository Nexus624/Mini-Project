export interface RFConfig {
  frequencyHz: number;
  powerDbm: number;
  gainTxDbi: number;
  gainRxDbi: number;
}

/** Free-space path loss in dB (Friis). */
export function freeSpacePathLossDb(frequencyHz: number, distanceM: number): number {
  const d = Math.max(distanceM, 0.05);
  const lambda = 299_792_458 / frequencyHz;
  return 20 * Math.log10((4 * Math.PI * d) / lambda);
}

/** Received power in dBm using a Friis link budget with antenna gains in dBi. */
export function receivedPowerDbm(
  txPowerDbm: number,
  txGainDbi: number,
  rxGainDbi: number,
  frequencyHz: number,
  distanceM: number,
  extraLossDb = 0,
): number {
  return (
    txPowerDbm +
    txGainDbi +
    rxGainDbi -
    freeSpacePathLossDb(frequencyHz, distanceM) -
    extraLossDb
  );
}

export function dbmToW(dbm: number): number {
  return Math.pow(10, (dbm - 30) / 10);
}

export function wToDbm(w: number): number {
  if (w <= 0) return -200;
  return 10 * Math.log10(w) + 30;
}

/** Thermal noise power in dBm for a given bandwidth and noise figure. */
export function thermalNoiseDbm(bandwidthHz: number, noiseFigureDb: number): number {
  const kTB = -174 + 10 * Math.log10(Math.max(bandwidthHz, 1));
  return kTB + noiseFigureDb;
}

/**
 * Voltage reflection coefficient of a purely resistive load against a
 * reference impedance (simplified, real-valued model).
 */
export function reflectionCoefficient(loadOhm: number, z0Ohm = 50): number {
  const r = Math.max(loadOhm, 0.1);
  return (r - z0Ohm) / (r + z0Ohm);
}

export function reflectionDb(gamma: number): number {
  return 20 * Math.log10(Math.max(Math.abs(gamma), 1e-4));
}

/** Two-leg (transmitter -> tag -> receiver) backscatter link budget. */
export function backscatterLink(args: {
  txPowerDbm: number;
  gainTxDbi: number;
  gainTagDbi: number;
  gainRxDbi: number;
  frequencyHz: number;
  d12: number;
  d23: number;
  gamma: number;
  extraLossDb?: number;
}): { incidentDbm: number; reflectedDbm: number; pathLossDb: number } {
  const incidentDbm = receivedPowerDbm(
    args.txPowerDbm,
    args.gainTxDbi,
    args.gainTagDbi,
    args.frequencyHz,
    args.d12,
    args.extraLossDb ?? 0,
  );
  const reflection = reflectionDb(reflectionCoeffSafe(args.gamma));
  const reflectedDbm = receivedPowerDbm(
    incidentDbm + reflection,
    args.gainTagDbi,
    args.gainRxDbi,
    args.frequencyHz,
    args.d23,
    args.extraLossDb ?? 0,
  );
  return {
    incidentDbm,
    reflectedDbm,
    pathLossDb: incidentDbm - args.txPowerDbm,
  };
}

function reflectionCoeffSafe(gamma: number): number {
  return Math.max(Math.abs(gamma), 1e-4);
}

export function formatDbm(dbm: number): string {
  return `${dbm.toFixed(1)} dBm`;
}

export function formatPower(w: number): string {
  if (w >= 1) return `${(w * 1000).toFixed(1)} mW`;
  if (w >= 1e-3) return `${(w * 1e3).toFixed(2)} mW`;
  if (w >= 1e-6) return `${(w * 1e6).toFixed(1)} µW`;
  if (w >= 1e-9) return `${(w * 1e9).toFixed(1)} nW`;
  return `${(w * 1e12).toFixed(1)} pW`;
}

export function formatEnergy(j: number): string {
  if (j >= 1) return `${j.toFixed(2)} J`;
  if (j >= 1e-3) return `${(j * 1e3).toFixed(2)} mJ`;
  if (j >= 1e-6) return `${(j * 1e6).toFixed(1)} µJ`;
  return `${(j * 1e9).toFixed(1)} nJ`;
}
