"use client";

import React from "react";
import { Trash2 } from "lucide-react";
import { useWorkspace } from "@/lib/simulator-store";

const TONE: Record<string, string> = {
  info: "text-muted",
  success: "text-ok",
  warn: "text-warn",
  error: "text-err",
};

export function LogPanel() {
  const { state, dispatch } = useWorkspace();

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b border-line px-3 py-1.5">
        <span className="section-title">Simulation log</span>
        <button className="btn-icon" onClick={() => dispatch({ type: "clearLogs" })} title="Clear log">
          <Trash2 size={13} />
        </button>
      </div>
      <div className="mono flex-1 overflow-y-auto px-3 py-2 text-[10.5px] leading-relaxed">
        {state.logs.length === 0 && <p className="text-muted">No entries yet.</p>}
        {[...state.logs].reverse().map((entry) => (
          <div key={entry.id} className="flex gap-2 py-0.5">
            <span className="shrink-0 text-muted/60">
              {new Date(entry.t).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" })}
            </span>
            <span className={TONE[entry.level]}>{entry.message}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function LogToasts() {
  const { state } = useWorkspace();
  const [visible, setVisible] = React.useState<typeof state.logs>([]);
  const lastId = React.useRef<string | null>(null);

  React.useEffect(() => {
    const entry = state.logs[state.logs.length - 1];
    if (!entry || entry.id === lastId.current) return;
    lastId.current = entry.id;
    setVisible((current) => [...current.slice(-2), entry]);
    const timer = window.setTimeout(() => {
      setVisible((current) => current.filter((item) => item.id !== entry.id));
    }, 4200);
    return () => window.clearTimeout(timer);
  }, [state.logs]);

  if (visible.length === 0) return null;

  return (
    <div className="pointer-events-none absolute bottom-4 right-4 z-[70] flex w-72 flex-col gap-1.5">
      {visible.map((entry) => (
        <div
          key={entry.id}
          className={`animate-fade-in rounded-md border bg-panel/95 px-3 py-2 text-[11.5px] shadow-lg backdrop-blur ${
            entry.level === "error"
              ? "border-err/50 text-err"
              : entry.level === "warn"
                ? "border-warn/50 text-warn"
                : entry.level === "success"
                  ? "border-ok/50 text-ok"
                  : "border-line text-ink"
          }`}
        >
          {entry.message}
        </div>
      ))}
    </div>
  );
}
