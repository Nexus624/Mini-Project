"use client";

import React from "react";
import { Activity, ChevronDown, ChevronUp, Cpu, Database, ScrollText, SlidersHorizontal, Zap } from "lucide-react";
import { useWorkspace, type BottomTab } from "@/lib/simulator-store";
import { SimulationControls } from "./SimulationControls";
import { SignalMonitor } from "@/components/signal-monitor/SignalMonitor";
import { EnergyMonitor } from "@/components/energy-monitor/EnergyMonitor";
import { DataMonitor } from "@/components/data-monitor/DataMonitor";
import { LogPanel } from "@/components/notifications/LogPanel";
import { CircuitMonitor } from "@/components/circuit-monitor/CircuitMonitor";

const TABS: { id: BottomTab; label: string; icon: React.ElementType }[] = [
  { id: "controls", label: "Controls", icon: SlidersHorizontal },
  { id: "signal", label: "Signal", icon: Activity },
  { id: "energy", label: "Energy", icon: Zap },
  { id: "data", label: "Data", icon: Database },
  { id: "circuit", label: "Circuit", icon: Cpu },
  { id: "log", label: "Log", icon: ScrollText },
];

export function BottomPanel() {
  const { state, dispatch } = useWorkspace();
  const open = state.bottomOpen;

  return (
    <div className="flex flex-col border-t border-line bg-panel">
      <div className="flex items-center gap-0.5 border-b border-line px-2">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const active = state.bottomTab === tab.id && open;
          return (
            <button
              key={tab.id}
              className={`flex items-center gap-1.5 border-b-2 px-3 py-2 text-[11.5px] transition-colors ${
                active ? "border-rf text-ink" : "border-transparent text-muted hover:text-ink"
              }`}
              onClick={() => {
                if (state.bottomTab === tab.id) dispatch({ type: "bottomOpen", open: !open });
                else dispatch({ type: "bottomTab", tab: tab.id });
              }}
            >
              <Icon size={13} />
              {tab.label}
              {tab.id === "log" && state.logs.length > 0 && (
                <span className="mono rounded bg-panel2 px-1 text-[9px] text-muted">{state.logs.length}</span>
              )}
            </button>
          );
        })}
        <div className="ml-auto flex items-center gap-2">
          <span className="hidden text-[10px] text-muted sm:block">
            engine tick 60 ms · simulation clocks separate from rendering
          </span>
          <button
            className="btn-icon"
            onClick={() => dispatch({ type: "bottomOpen", open: !open })}
            title={open ? "Collapse panel" : "Expand panel"}
          >
            {open ? <ChevronDown size={15} /> : <ChevronUp size={15} />}
          </button>
        </div>
      </div>

      {open && (
        <div className="h-[214px] overflow-y-auto">
          {state.bottomTab === "controls" && <SimulationControls />}
          {state.bottomTab === "signal" && <SignalMonitor />}
          {state.bottomTab === "energy" && <EnergyMonitor />}
          {state.bottomTab === "data" && <DataMonitor />}
          {state.bottomTab === "circuit" && <CircuitMonitor />}
          {state.bottomTab === "log" && <LogPanel />}
        </div>
      )}
    </div>
  );
}
