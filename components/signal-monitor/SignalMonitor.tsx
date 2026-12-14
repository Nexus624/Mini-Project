"use client";

import React, { useEffect, useRef } from "react";
import { useSimulation } from "@/lib/simulation-context";
import { LineChart } from "@/components/ui/LineChart";
import { formatDbm } from "@/lib/calculations/rf";

export function SignalMonitor() {
  const { sim, budget, plant } = useSimulation();
  const samples = sim.samples.slice(-240);
  const bits = plant.bits;

  return (
    <div className="grid gap-3 p-3 lg:grid-cols-[1.15fr_1fr]">
      <div className="rounded border border-line bg-panel2/30 p-2.5">
        <div className="mb-1.5 flex items-center justify-between">
          <span className="section-title">Link levels (dBm)</span>
          <span className="mono text-[10px] text-muted">{samples.length} samples</span>
        </div>
        <LineChart
          height={126}
          unit="dBm"
          series={[
            { label: "Incident at tag", color: "#3b82f6", values: samples.map((s) => s.incidentDbm) },
            { label: "Direct at receiver", color: "#22d3ee", values: samples.map((s) => s.directDbm), dashed: true },
            { label: "Reflected from tag", color: "#a855f7", values: samples.map((s) => s.reflectedDbm) },
          ]}
        />
      </div>

      <div className="rounded border border-line bg-panel2/30 p-2.5">
        <div className="mb-1.5 flex items-center justify-between">
          <span className="section-title">Carrier and reflection</span>
          <span className="mono text-[10px] text-muted">
            |Γ| {Math.abs(plant.gamma0).toFixed(2)} / {Math.abs(plant.gamma1).toFixed(2)}
          </span>
        </div>
        <CarrierCanvas bits={bits} gamma0={plant.gamma0} gamma1={plant.gamma1} current={sim.currentBit} />
        <div className="mt-1 grid grid-cols-2 gap-x-3 gap-y-0.5 text-[10.5px]">
          <Row label="Incident" value={formatDbm(budget.incidentDbm)} />
          <Row label="Reflected 0" value={formatDbm(budget.reflected0Dbm)} />
          <Row label="Reflected 1" value={formatDbm(budget.reflected1Dbm)} />
          <Row label="Modulation" value={formatDbm(budget.signalDbm)} />
          <Row label="Noise + direct" value={formatDbm(budget.noiseDbm)} />
          <Row label="SNR" value={`${budget.snrDb.toFixed(1)} dB`} tone={budget.snrDb > 10 ? "ok" : "warn"} />
        </div>
      </div>
    </div>
  );
}

function Row({ label, value, tone }: { label: string; value: string; tone?: "ok" | "warn" }) {
  return (
    <span className="flex items-baseline justify-between gap-1">
      <span className="text-muted">{label}</span>
      <span className={`mono ${tone === "ok" ? "text-ok" : tone === "warn" ? "text-warn" : "text-ink"}`}>{value}</span>
    </span>
  );
}

function CarrierCanvas({
  bits,
  gamma0,
  gamma1,
  current,
}: {
  bits: string;
  gamma0: number;
  gamma1: number;
  current: string;
}) {
  const ref = useRef<HTMLCanvasElement | null>(null);
  const wrapRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const canvas = ref.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = wrap.clientWidth || 320;
    const height = 118;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, width, height);

    const sequence = bits.slice(0, 16) || "10110010";
    const slot = width / sequence.length;
    const rows = [
      { y: 30, color: "#22d3ee", gamma: null as number | null, label: "carrier (Device 1)" },
      { y: 84, color: "#a855f7", gamma: 0, label: "reflected (Device 2)" },
    ];

    ctx.font = "9px ui-monospace, monospace";
    rows.forEach((row) => {
      ctx.strokeStyle = "rgba(140,170,200,0.12)";
      ctx.beginPath();
      ctx.moveTo(0, row.y);
      ctx.lineTo(width, row.y);
      ctx.stroke();
      ctx.fillStyle = "rgba(138,153,173,0.9)";
      ctx.fillText(row.label, 2, row.y - 20);
    });

    sequence.split("").forEach((bit, index) => {
      const x0 = index * slot;
      const ampTop = 16;
      const gamma = bit === "1" ? Math.abs(gamma1) : Math.abs(gamma0);
      const ampBottom = 6 + gamma * 16;
      const points = 34;

      // Bit boundary and state shading
      ctx.fillStyle = index % 2 === 0 ? "rgba(120,160,200,0.04)" : "rgba(120,160,200,0.015)";
      ctx.fillRect(x0, 4, slot, height - 14);

      ctx.strokeStyle = "#22d3ee";
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let p = 0; p <= points; p++) {
        const t = p / points;
        const x = x0 + t * slot;
        const y = rows[0].y - Math.sin(t * Math.PI * 8) * ampTop;
        if (p === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      ctx.strokeStyle = "#a855f7";
      ctx.beginPath();
      for (let p = 0; p <= points; p++) {
        const t = p / points;
        const x = x0 + t * slot;
        const y = rows[1].y - Math.sin(t * Math.PI * 8) * ampBottom;
        if (p === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      ctx.fillStyle = "rgba(230,236,245,0.55)";
      ctx.font = "8px ui-monospace, monospace";
      ctx.fillText(bit, x0 + slot / 2 - 2, height - 3);
    });

    // current bit marker
    const currentIndex = Math.max(0, sequence.indexOf(current));
    ctx.strokeStyle = "#22c55e";
    ctx.lineWidth = 1;
    ctx.strokeRect(currentIndex * slot + 0.5, 4.5, slot - 1, height - 15);
  }, [bits, gamma0, gamma1, current]);

  return (
    <div ref={wrapRef}>
      <canvas ref={ref} className="block w-full" />
    </div>
  );
}
