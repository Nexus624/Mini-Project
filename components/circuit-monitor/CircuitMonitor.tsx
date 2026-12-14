"use client";

import React from "react";
import { Activity, TriangleAlert } from "lucide-react";
import { useSimulation } from "@/lib/simulation-context";
import { useWorkspace } from "@/lib/simulator-store";

/**
 * Circuit monitor: the DC operating point that the nodal solver computes from
 * the real net list. It is not an animation — the numbers come from the pins,
 * the breadboard strips and the insulator-coloured wires on the bench.
 */
export function CircuitMonitor() {
  const { dc } = useSimulation();
  const { state, dispatch } = useWorkspace();
  const components = state.workspace.components;

  const leds = components.filter((component) => component.specId === "led");

  return (
    <div className="space-y-3 p-3">
      <div className="flex flex-wrap items-center gap-3">
        <span className="chip border-rf/40 text-rf">
          <Activity size={11} /> DC operating point
        </span>
        <Metric label="Supply" value={`${dc.supplyVoltage.toFixed(2)} V`} />
        <Metric
          label={dc.supplyCurrentMa > 0 ? "Supply current" : "Source current"}
          value={`${(dc.supplyCurrentMa > 0 ? dc.supplyCurrentMa : dc.sourceCurrentMa).toFixed(1)} mA`}
        />
        <Metric label="Nodes solved" value={String(Object.keys(dc.nodeVoltages).length)} />
        <Metric
          label="Leds lit"
          value={`${leds.filter((led) => (dc.ledCurrentMa[led.id] ?? 0) > 0.2).length}/${leds.length}`}
        />
        {!dc.solved && dc.reason && (
          <span className="chip border-err/40 text-err">
            <TriangleAlert size={11} /> {dc.reason}
          </span>
        )}
      </div>

      {dc.elements.length === 0 ? (
        <div className="rounded border border-dashed border-line px-3 py-4 text-[12px] text-muted">
          Nothing is solved yet. Place a supply, a load and a return path, then wire the pins together.
        </div>
      ) : (
        <div className="overflow-hidden rounded border border-line">
          <table className="w-full text-[11.5px]">
            <thead className="bg-panel2 text-[10px] uppercase tracking-wide text-muted">
              <tr>
                <th className="px-2 py-1.5 text-left font-semibold">Component</th>
                <th className="px-2 py-1.5 text-left font-semibold">Role</th>
                <th className="px-2 py-1.5 text-right font-semibold">Voltage</th>
                <th className="px-2 py-1.5 text-right font-semibold">Current</th>
                <th className="px-2 py-1.5 text-right font-semibold">Power</th>
                <th className="px-2 py-1.5 text-left font-semibold">Note</th>
              </tr>
            </thead>
            <tbody>
              {dc.elements.map((element, index) => (
                <tr key={`${element.componentId}-${element.kind}-${index}`} className="border-t border-line/70">
                  <td className="px-2 py-1 text-ink">{element.name}</td>
                  <td className="px-2 py-1 text-muted">{element.kind}</td>
                  <td className="mono px-2 py-1 text-right text-ink">{element.voltageV.toFixed(3)} V</td>
                  <td className="mono px-2 py-1 text-right text-ink">{element.currentMa.toFixed(2)} mA</td>
                  <td className="mono px-2 py-1 text-right text-muted">{element.powerMw.toFixed(2)} mW</td>
                  <td className="px-2 py-1 text-muted">
                    {element.note ??
                      (element.componentId
                        ? ""
                        : "")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {(dc.charging.length > 0 || dc.warnings.length > 0 || dc.unsupported.length > 0) && (
        <div className="grid gap-2 md:grid-cols-3">
          {dc.charging.length > 0 && (
            <div className="rounded border border-line bg-panel2/40 p-2">
              <div className="text-[10px] uppercase tracking-wide text-muted">RC charging</div>
              {dc.charging.map((item) => (
                <div key={item.componentId} className="mt-1 text-[11px] text-ink">
                  {item.name}: τ = {item.tauMs.toFixed(2)} ms → {item.targetV.toFixed(2)} V
                </div>
              ))}
            </div>
          )}
          {dc.warnings.length > 0 && (
            <div className="rounded border border-warn/30 bg-warn/5 p-2">
              <div className="text-[10px] uppercase tracking-wide text-warn">Warnings</div>
              {dc.warnings.map((warning) => (
                <div key={warning} className="mt-1 text-[11px] leading-snug text-muted">
                  {warning}
                </div>
              ))}
            </div>
          )}
          {dc.unsupported.length > 0 && (
            <div className="rounded border border-line bg-panel2/40 p-2">
              <div className="text-[10px] uppercase tracking-wide text-muted">Not in the DC model</div>
              {dc.unsupported.map((item) => (
                <div key={item} className="mt-1 text-[11px] leading-snug text-muted">
                  {item}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      <p className="text-[10.5px] leading-relaxed text-muted">
        Solved with modified nodal analysis over the real nets. Diodes use a piecewise forward-voltage model,
        transistors are controlled switches, capacitors are open at DC. Select an LED to read its forward
        current in the Inspector.
      </p>

      {leds.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {leds.map((led) => {
            const current = dc.ledCurrentMa[led.id] ?? 0;
            return (
              <button
                key={led.id}
                className={`chip ${current > 0.2 ? "border-ok/40 text-ok" : "border-line text-muted"}`}
                onClick={() => dispatch({ type: "select", selection: { type: "component", id: led.id } })}
                title="Select this LED"
              >
                {led.name} · {current.toFixed(2)} mA
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <span className="flex items-baseline gap-1">
      <span className="text-[9px] uppercase tracking-wide text-muted">{label}</span>
      <span className="mono text-[11.5px] text-ink">{value}</span>
    </span>
  );
}
