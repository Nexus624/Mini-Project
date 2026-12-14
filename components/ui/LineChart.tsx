"use client";

import React, { useEffect, useRef } from "react";

export interface ChartSeries {
  label: string;
  color: string;
  values: number[];
  dashed?: boolean;
}

export function LineChart({
  series,
  height = 130,
  unit = "",
  min,
  max,
  reference,
  emptyLabel = "No samples yet — run the simulation.",
}: {
  series: ChartSeries[];
  height?: number;
  unit?: string;
  min?: number;
  max?: number;
  reference?: { value: number; label: string; color: string };
  emptyLabel?: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const wrapRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;

    const draw = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = wrap.clientWidth;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, width, height);

      const all = series.flatMap((s) => s.values);
      if (reference) all.push(reference.value);
      const dataMin = all.length ? Math.min(...all) : 0;
      const dataMax = all.length ? Math.max(...all) : 1;
      const lo = min ?? dataMin - (dataMax - dataMin) * 0.12 - 1e-9;
      const hi = max ?? dataMax + (dataMax - dataMin) * 0.12 + 1e-9;
      const span = hi - lo || 1;
      const padLeft = 38;
      const padRight = 8;
      const padTop = 8;
      const padBottom = 16;
      const plotW = width - padLeft - padRight;
      const plotH = height - padTop - padBottom;

      ctx.strokeStyle = "rgba(140,170,200,0.12)";
      ctx.lineWidth = 1;
      for (let i = 0; i <= 4; i++) {
        const y = padTop + (plotH / 4) * i;
        ctx.beginPath();
        ctx.moveTo(padLeft, y);
        ctx.lineTo(width - padRight, y);
        ctx.stroke();
        const value = hi - (span / 4) * i;
        ctx.fillStyle = "rgba(138,153,173,0.85)";
        ctx.font = "9px ui-monospace, monospace";
        ctx.textAlign = "right";
        ctx.fillText(
          Math.abs(value) >= 100 ? value.toFixed(0) : Math.abs(value) >= 1 ? value.toFixed(1) : value.toFixed(2),
          padLeft - 5,
          y + 3,
        );
      }

      if (reference) {
        const y = padTop + plotH - ((reference.value - lo) / span) * plotH;
        ctx.strokeStyle = reference.color;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(padLeft, y);
        ctx.lineTo(width - padRight, y);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = reference.color;
        ctx.textAlign = "left";
        ctx.fillText(reference.label, padLeft + 3, y - 3);
      }

      series.forEach((s) => {
        if (s.values.length < 2) return;
        ctx.strokeStyle = s.color;
        ctx.lineWidth = 1.6;
        ctx.setLineDash(s.dashed ? [4, 3] : []);
        ctx.beginPath();
        s.values.forEach((v, i) => {
          const x = padLeft + (i / (s.values.length - 1)) * plotW;
          const y = padTop + plotH - ((v - lo) / span) * plotH;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        });
        ctx.stroke();
        ctx.setLineDash([]);
      });

      if (unit) {
        ctx.fillStyle = "rgba(138,153,173,0.85)";
        ctx.font = "9px ui-monospace, monospace";
        ctx.textAlign = "left";
        ctx.fillText(unit, 4, padTop + 2);
      }
    };

    draw();
    const observer = new ResizeObserver(draw);
    observer.observe(wrap);
    return () => observer.disconnect();
  }, [series, height, unit, min, max, reference]);

  const hasData = series.some((s) => s.values.length > 1);

  return (
    <div ref={wrapRef} className="relative w-full">
      <canvas ref={canvasRef} className="block w-full" />
      {!hasData && (
        <div className="absolute inset-0 flex items-center justify-center text-[11px] text-muted">{emptyLabel}</div>
      )}
      <div className="mt-1.5 flex flex-wrap gap-3">
        {series.map((s) => (
          <span key={s.label} className="flex items-center gap-1.5 text-[10px] text-muted">
            <span className="h-0.5 w-3 rounded" style={{ background: s.color, opacity: s.dashed ? 0.5 : 1 }} />
            {s.label}
          </span>
        ))}
        {reference && (
          <span className="flex items-center gap-1.5 text-[10px] text-muted">
            <span className="h-0.5 w-3 rounded border-t border-dashed" style={{ borderColor: reference.color }} />
            {reference.label}
          </span>
        )}
      </div>
    </div>
  );
}
