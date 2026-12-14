import {
  dbmToW,
  receivedPowerDbm,
  reflectionDb,
  thermalNoiseDbm,
  wToDbm,
} from "@/lib/calculations/rf";
import { capacitorEnergy, rectifierEfficiency, stepCapacitor } from "@/lib/calculations/energy";
import type { SimStatus } from "@/types/components";
import type { Plant } from "./plant";

export interface SimFrame {
  sent: string;
  received: string;
  errors: number;
  t: number;
}

export interface SimSample {
  t: number;
  bit: number;
  incidentDbm: number;
  directDbm: number;
  reflectedDbm: number;
  storageV: number;
  harvestedUw: number;
  consumedUw: number;
  snrDb: number;
}

export interface SimEvent {
  level: "info" | "success" | "warn" | "error";
  message: string;
  t: number;
}

export interface SimState {
  status: SimStatus;
  time: number;
  bitIndex: number;
  bitAccumulator: number;
  currentBit: string;
  gamma: number;
  impedanceState: 0 | 1;
  storageV: number;
  storageEnergyJ: number;
  harvestedW: number;
  consumedW: number;
  transmitted: string;
  received: string;
  errorBits: number;
  totalBits: number;
  frames: SimFrame[];
  snrDb: number;
  incidentDbm: number;
  reflectedDbm: number;
  directDbm: number;
  signalDbm: number;
  tagActive: boolean;
  rng: number;
  samples: SimSample[];
  event?: SimEvent;
}

export interface LinkBudget {
  incidentDbm: number;
  directDbm: number;
  reflected0Dbm: number;
  reflected1Dbm: number;
  signalDbm: number;
  noiseDbm: number;
  snrDb: number;
  thresholdDbm: number;
}

export const SILENT_DBM = -200;
const SUPPLY_RAIL_V = 3.0;

export function linkBudget(plant: Plant): LinkBudget {
  const txOn = plant.txEnabled;
  const p = txOn ? plant.txPowerDbm : SILENT_DBM;

  const incidentDbm = receivedPowerDbm(
    p,
    plant.gains.tx,
    plant.gains.tag,
    plant.freqHz,
    plant.distances.d12,
    plant.obstacleLossDb,
  );
  const directDbm = receivedPowerDbm(
    p,
    plant.gains.tx,
    plant.gains.rx,
    plant.freqHz,
    plant.distances.d13,
    plant.obstacleLossDb,
  );

  const refl = (gamma: number) =>
    receivedPowerDbm(
      incidentDbm + reflectionDb(gamma),
      plant.gains.tag,
      plant.gains.rx,
      plant.freqHz,
      plant.distances.d23,
      plant.obstacleLossDb,
    );

  const reflected0Dbm = refl(plant.gamma0);
  const reflected1Dbm = refl(plant.gamma1);
  const signalW = Math.abs(dbmToW(reflected1Dbm) - dbmToW(reflected0Dbm));

  const noiseDbm = thermalNoiseDbm(plant.receiver.bandwidthHz, plant.receiver.noiseFigureDb);
  const residualDbm = directDbm - plant.receiver.directRejectionDb;
  const totalNoiseDbm = wToDbm(dbmToW(noiseDbm) + dbmToW(residualDbm));
  const signalDbm = signalW > 0 ? wToDbm(signalW) : SILENT_DBM;

  return {
    incidentDbm,
    directDbm,
    reflected0Dbm,
    reflected1Dbm,
    signalDbm,
    noiseDbm: totalNoiseDbm,
    snrDb: signalDbm - totalNoiseDbm,
    thresholdDbm: plant.receiver.thresholdDbm + plant.receiver.slicingMarginDb,
  };
}

export function createSimState(plant: Plant): SimState {
  const initial = plant.mode === "harvesting" ? plant.harvester.storageInitialV : SUPPLY_RAIL_V;
  return {
    status: "idle",
    time: 0,
    bitIndex: 0,
    bitAccumulator: 0,
    currentBit: plant.bits[0] ?? "0",
    gamma: plant.gamma0,
    impedanceState: 0,
    storageV: initial,
    storageEnergyJ: capacitorEnergy(plant.harvester.capacitanceF, initial),
    harvestedW: 0,
    consumedW: 0,
    transmitted: plant.bits,
    received: "",
    errorBits: 0,
    totalBits: 0,
    frames: [],
    snrDb: linkBudget(plant).snrDb,
    incidentDbm: linkBudget(plant).incidentDbm,
    reflectedDbm: linkBudget(plant).reflected0Dbm,
    directDbm: linkBudget(plant).directDbm,
    signalDbm: linkBudget(plant).signalDbm,
    tagActive: plant.mode === "lowpower",
    rng: 0x9e3779b9,
    samples: [],
  };
}

function nextRandom(seed: number): [number, number] {
  let t = (seed + 0x6d2b79f5) | 0;
  let r = Math.imul(t ^ (t >>> 15), 1 | t);
  r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
  const value = ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  return [value, t | 0];
}

export function stepSimulation(
  state: SimState,
  plant: Plant,
  dtSec: number,
  options: { force?: boolean } = {},
): SimState {
  if (state.status !== "running" && !options.force) return state;

  const budget = linkBudget(plant);
  const dt = Math.min(dtSec, 0.25);

  // ---- energy balance ----
  const efficiency = plant.harvester.present
    ? rectifierEfficiency(budget.incidentDbm, plant.harvester.thresholdDbm, plant.harvester.maxEfficiency)
    : 0;
  const harvestedW = dbmToW(budget.incidentDbm) * efficiency;

  const harvesting = plant.mode === "harvesting";
  // A wired assist supply holds the rail, so harvested energy is not the only source.
  const assistedRailV =
    plant.harvester.externalSupplyV > 0
      ? Math.min(plant.harvester.externalSupplyV, plant.harvester.maxVoltage)
      : 0;
  const tagActive = harvesting
    ? Math.max(state.storageV, assistedRailV) >= plant.harvester.minOperatingV
    : true;

  const v = Math.max(0.1, state.storageV);
  const controllerW = tagActive ? plant.harvester.controllerCurrentUa * 1e-6 * v : 0;
  const switchingW = tagActive ? (plant.bitRateBps * plant.harvester.switchingEnergyPj) / 1e12 : 0;
  const leakageW = plant.harvester.leakageUa * 1e-6 * v;
  const consumedW = controllerW + switchingW + leakageW;

  let storageV = state.storageV;
  let storageEnergyJ = state.storageEnergyJ;
  if (harvesting) {
    const stepped = stepCapacitor(
      { voltage: state.storageV, capacitance: plant.harvester.capacitanceF, maxVoltage: plant.harvester.maxVoltage },
      harvestedW - consumedW,
      dt,
    );
    storageV = assistedRailV > 0 ? Math.max(stepped.voltage, assistedRailV) : stepped.voltage;
    storageEnergyJ = capacitorEnergy(plant.harvester.capacitanceF, storageV);
  } else {
    storageV = SUPPLY_RAIL_V;
    storageEnergyJ = capacitorEnergy(plant.harvester.capacitanceF, storageV);
  }

  // ---- bit stream, modulation and detection ----
  let bitIndex = state.bitIndex;
  let accumulator = state.bitAccumulator + plant.bitRateBps * dt;
  let received = state.received;
  let totalBits = state.totalBits;
  let errorBits = state.errorBits;
  let frames = state.frames;
  let rng = state.rng;
  let status = state.status;
  let currentBit = state.currentBit;
  let event = state.event;

  const snrLinear = Math.pow(10, budget.snrDb / 10);
  const detectable =
    plant.txEnabled &&
    tagActive &&
    plant.receiver.present &&
    budget.signalDbm > budget.thresholdDbm;

  let iterations = 0;
  while (accumulator >= 1 && iterations < 400) {
    iterations += 1;
    accumulator -= 1;

    const sent = plant.bits[bitIndex % plant.bits.length];
    const [roll, nextSeed] = nextRandom(rng);
    rng = nextSeed;

    let got = sent;
    if (!detectable) {
      got = roll < 0.5 ? "0" : "1";
    } else {
      const ber = Math.min(0.5, 0.5 * Math.exp(-Math.max(snrLinear, 0) / 2));
      if (roll < ber) got = sent === "1" ? "0" : "1";
    }

    received += got;
    totalBits += 1;
    if (got !== sent) errorBits += 1;
    bitIndex += 1;

    if (bitIndex >= plant.bits.length) {
      const frameErrors = received.split("").reduce((acc, b, i) => acc + (b !== plant.bits[i] ? 1 : 0), 0);
      frames = [
        { sent: plant.bits, received, errors: frameErrors, t: state.time + dt },
        ...frames,
      ].slice(0, 8);
      event = {
        level: frameErrors === 0 ? "success" : "warn",
        message:
          frameErrors === 0
            ? `Frame decoded without errors: ${received}`
            : `Frame decoded with ${frameErrors} bit error(s): ${received}`,
        t: state.time + dt,
      };
      if (!plant.repeat) {
        status = "complete";
        received = "";
        break;
      }
      bitIndex = 0;
      received = "";
    }
    currentBit = sent;
  }

  const nextBit = plant.bits[bitIndex % plant.bits.length] ?? "0";
  const displayedBit = status === "complete" ? currentBit : nextBit;
  const gamma = displayedBit === "1" ? plant.gamma1 : plant.gamma0;
  const reflectedDbm = displayedBit === "1" ? budget.reflected1Dbm : budget.reflected0Dbm;

  if (harvesting && !tagActive && state.event?.message !== "Insufficient harvested energy — tag is browned out.") {
    event = {
      level: "warn",
      message: "Insufficient harvested energy — tag is browned out.",
      t: state.time + dt,
    };
  }

  const sample: SimSample = {
    t: state.time + dt,
    bit: displayedBit === "1" ? 1 : 0,
    incidentDbm: budget.incidentDbm,
    directDbm: budget.directDbm,
    reflectedDbm,
    storageV,
    harvestedUw: harvestedW * 1e6,
    consumedUw: consumedW * 1e6,
    snrDb: budget.snrDb,
  };
  const samples = [...state.samples, sample].slice(-480);

  return {
    ...state,
    status,
    time: state.time + dt,
    bitIndex,
    bitAccumulator: accumulator,
    currentBit: displayedBit,
    gamma,
    impedanceState: displayedBit === "1" ? 1 : 0,
    storageV,
    storageEnergyJ,
    harvestedW,
    consumedW,
    received,
    errorBits,
    totalBits,
    frames,
    snrDb: budget.snrDb,
    incidentDbm: budget.incidentDbm,
    reflectedDbm,
    directDbm: budget.directDbm,
    signalDbm: budget.signalDbm,
    tagActive: tagActive && plant.txEnabled,
    rng,
    samples,
    event,
  };
}

export function stepOneBit(state: SimState, plant: Plant): SimState {
  const dt = 1 / Math.max(plant.bitRateBps, 1);
  const running = { ...state, status: "running" as SimStatus };
  const stepped = stepSimulation(running, plant, dt, { force: true });
  return { ...stepped, status: "paused" };
}
