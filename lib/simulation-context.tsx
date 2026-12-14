"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useWorkspace } from "./simulator-store";
import { derivePlant, type Plant } from "@/simulation/plant";
import {
  createSimState,
  linkBudget,
  stepOneBit,
  stepSimulation,
  type LinkBudget,
  type SimState,
} from "@/simulation/engine";
import { validateCircuit } from "@/simulation/validation";
import { buildNets } from "@/simulation/nets";
import { solveBreadboardLeds } from "@/lib/breadboard/dc";
import { solveDcCircuit, type DcReport } from "@/simulation/dc";
import type { ValidationReport } from "@/types/components";

interface SimulationValue {
  sim: SimState;
  plant: Plant;
  budget: LinkBudget;
  validation: ValidationReport;
  /** Full DC operating point of the circuit (nodal analysis). */
  dc: DcReport;
  /** LED forward current in mA, computed from the real circuit nodes. */
  ledCurrentMa: Record<string, number>;
  ready: boolean;
  start: () => void;
  pause: () => void;
  stop: () => void;
  reset: () => void;
  step: () => void;
}

const SimulationContext = createContext<SimulationValue | null>(null);

export function SimulationProvider({ children }: { children: React.ReactNode }) {
  const { state, dispatch } = useWorkspace();
  const { components, wires, settings, projectId, breadboards } = state.workspace;
  const boards = breadboards ?? [];

  const plant = useMemo(
    () => derivePlant(components, wires, settings, boards),
    [components, wires, settings, boards],
  );
  const validation = useMemo(
    () => validateCircuit(components, wires, boards),
    [components, wires, boards],
  );

  const dc = useMemo(
    () => solveDcCircuit(components, wires, boards),
    [components, wires, boards],
  );

  const ledCurrentMa = useMemo(() => {
    // The DC solver covers every circuit; the breadboard series helper is kept
    // as a cross-check for the classic resistor → LED loop.
    const boardReadings = boards.length > 0 ? solveBreadboardLeds(components, wires, boards) : {};
    return { ...dc.ledCurrentMa, ...boardReadings };
  }, [dc, components, wires, boards]);
  const budget = useMemo(() => linkBudget(plant), [plant]);

  const [sim, setSim] = useState<SimState>(() => createSimState(plant));

  const plantRef = useRef(plant);
  plantRef.current = plant;
  const speedRef = useRef(settings.speed);
  speedRef.current = settings.speed;
  const readyRef = useRef(validation.ready);
  readyRef.current = validation.ready;
  const projectRef = useRef(projectId);
  const lastEventRef = useRef(0);

  useEffect(() => {
    if (projectRef.current !== projectId) {
      projectRef.current = projectId;
      setSim(createSimState(plantRef.current));
      lastEventRef.current = 0;
    }
  }, [projectId]);

  useEffect(() => {
    if (sim.status !== "running") return;
    let last = performance.now();
    const id = window.setInterval(() => {
      const now = performance.now();
      const dt = ((now - last) / 1000) * speedRef.current;
      last = now;
      setSim((prev) => stepSimulation(prev, plantRef.current, dt));
    }, 60);
    return () => window.clearInterval(id);
  }, [sim.status]);

  useEffect(() => {
    const event = sim.event;
    if (!event || event.t === lastEventRef.current) return;
    lastEventRef.current = event.t;
    dispatch({
      type: "log",
      entry: { id: "", t: Date.now(), level: event.level, message: event.message },
    });
  }, [sim.event, dispatch]);

  const start = useCallback(() => {
    if (!readyRef.current) {
      dispatch({ type: "dialog", kind: "validation" });
      dispatch({
        type: "log",
        entry: {
          id: "",
          t: Date.now(),
          level: "error",
          message: "Simulation blocked: the circuit did not pass validation.",
        },
      });
      return;
    }
    setSim((prev) => {
      if (prev.status === "paused") return { ...prev, status: "running" };
      const fresh = createSimState(plantRef.current);
      return { ...fresh, status: "running" };
    });
    dispatch({
      type: "log",
      entry: { id: "", t: Date.now(), level: "success", message: "Simulation started." },
    });
  }, [dispatch]);

  const pause = useCallback(() => {
    setSim((prev) => (prev.status === "running" ? { ...prev, status: "paused" } : prev));
    dispatch({ type: "log", entry: { id: "", t: Date.now(), level: "info", message: "Simulation paused." } });
  }, [dispatch]);

  const stop = useCallback(() => {
    setSim((prev) => ({ ...prev, status: "stopped", tagActive: false }));
    dispatch({ type: "log", entry: { id: "", t: Date.now(), level: "info", message: "Simulation stopped." } });
  }, [dispatch]);

  const reset = useCallback(() => {
    setSim({ ...createSimState(plantRef.current), status: "idle" });
    lastEventRef.current = 0;
    dispatch({
      type: "log",
      entry: { id: "", t: Date.now(), level: "info", message: "Simulation reset to initial state." },
    });
  }, [dispatch]);

  const step = useCallback(() => {
    if (!readyRef.current) {
      dispatch({ type: "dialog", kind: "validation" });
      return;
    }
    setSim((prev) => stepOneBit(prev, plantRef.current));
  }, [dispatch]);

  const value = useMemo(
    () => ({ sim, plant, budget, validation, dc, ledCurrentMa, ready: validation.ready, start, pause, stop, reset, step }),
    [sim, plant, budget, validation, dc, ledCurrentMa, start, pause, stop, reset, step],
  );

  return <SimulationContext.Provider value={value}>{children}</SimulationContext.Provider>;
}

export function useSimulation(): SimulationValue {
  const ctx = useContext(SimulationContext);
  if (!ctx) throw new Error("useSimulation must be used inside SimulationProvider");
  return ctx;
}
