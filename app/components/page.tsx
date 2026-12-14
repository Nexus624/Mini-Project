"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Boxes, Cpu, Plus, Search, SlidersHorizontal } from "lucide-react";
import {
  COMPONENT_SPECS,
  CATEGORY_FILTERS,
  searchSpecs,
} from "@/lib/component-registry";
import { Modal } from "@/components/ui/Modal";
import { PIN_COLOR } from "@/lib/connection-system";
import type { ComponentCategory, ComponentSpec } from "@/types/components";

export default function ComponentsPage() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<ComponentCategory | "ALL" | "MODULES">("ALL");
  const [kind, setKind] = useState<"all" | "individual" | "module">("all");
  const [details, setDetails] = useState<ComponentSpec | null>(null);

  const results = useMemo(
    () => searchSpecs(query, category).filter((spec) => kind === "all" || spec.kind === kind),
    [query, category, kind],
  );

  const addToWorkspace = (spec: ComponentSpec) => {
    try {
      window.localStorage.setItem("ambient-lab.pending-component", spec.id);
    } catch {
      /* ignore storage failures */
    }
    router.push("/simulator");
  };

  return (
    <div className="mx-auto max-w-[1400px] px-4 py-10">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="section-title">Component library</span>
          <h1 className="mt-1 text-[28px] font-semibold tracking-tight text-ink">Every part in the workbench</h1>
          <p className="mt-2 max-w-2xl text-[13px] leading-relaxed text-muted">
            Individual components are used to construct the harvester, the impedance switch and the receiver
            detector. Prebuilt modules are labelled and can be inspected internally — they replace only the parts
            that would add no educational value to rebuild.
          </p>
        </div>
        <div className="flex items-center gap-2 text-[11px] text-muted">
          <span className="chip">{COMPONENT_SPECS.length} total</span>
          <span className="chip">{COMPONENT_SPECS.filter((s) => s.kind === "module").length} prebuilt modules</span>
        </div>
      </header>

      <div className="mt-6 flex flex-col gap-2 rounded-lg border border-line bg-panel p-3 lg:flex-row lg:items-center">
        <div className="relative flex-1">
          <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-muted" />
          <input
            className="input pl-8"
            placeholder="Search by name, category or description…"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <SlidersHorizontal size={14} className="text-muted" />
          <select
            className="input w-auto py-1.5 text-[12px]"
            value={category}
            onChange={(event) => setCategory(event.target.value as ComponentCategory | "ALL" | "MODULES")}
          >
            {CATEGORY_FILTERS.map((value) => (
              <option key={value} value={value}>
                {value === "ALL" ? "All categories" : value === "MODULES" ? "Prebuilt modules" : value}
              </option>
            ))}
          </select>
          <div className="flex rounded border border-line p-0.5">
            {[
              { id: "all" as const, label: "All" },
              { id: "individual" as const, label: "Individual" },
              { id: "module" as const, label: "Modules" },
            ].map((option) => (
              <button
                key={option.id}
                className={`rounded px-2 py-1 text-[11px] ${
                  kind === option.id ? "bg-rf/15 text-rf" : "text-muted hover:text-ink"
                }`}
                onClick={() => setKind(option.id)}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-2 flex items-center justify-between text-[11px] text-muted">
        <span>{results.length} component(s)</span>
        <span>Add to workspace opens the simulator in placement mode.</span>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {results.map((spec) => (
          <article key={spec.id} className="flex flex-col rounded-lg border border-line bg-panel p-4 transition-colors hover:border-rf/30">
            <div className="flex items-start justify-between gap-2">
              <div
                className={`flex h-9 w-9 items-center justify-center rounded-md border ${
                  spec.kind === "module"
                    ? "border-harvest/30 bg-harvest/10 text-harvest"
                    : "border-rf/25 bg-rf/10 text-rf"
                }`}
              >
                {spec.kind === "module" ? <Boxes size={16} /> : <Cpu size={16} />}
              </div>
              <span className="mono text-[9px] uppercase tracking-wide text-muted">{spec.category}</span>
            </div>
            <h2 className="mt-3 text-[13.5px] font-semibold text-ink">{spec.name}</h2>
            <p className="mt-1 flex-1 text-[11.5px] leading-relaxed text-muted">{spec.short}</p>
            <div className="mt-2 flex items-center gap-1">
              <span className="chip">{spec.kind === "module" ? "Prebuilt module" : "Individual"}</span>
              <span className="mono text-[9.5px] text-muted/70">{spec.pins.length} pins</span>
            </div>
            <div className="mt-3 flex gap-1.5">
              <button className="btn flex-1 px-2 py-1 text-[11px]" onClick={() => setDetails(spec)}>
                View details
              </button>
              <button
                className="btn btn-primary flex-1 px-2 py-1 text-[11px]"
                onClick={() => addToWorkspace(spec)}
              >
                <Plus size={12} /> Add
              </button>
            </div>
          </article>
        ))}
      </div>

      {results.length === 0 && (
        <div className="mt-8 rounded-lg border border-dashed border-line py-14 text-center">
          <p className="text-[13px] text-muted">No components match those filters.</p>
          <button
            className="btn mt-3"
            onClick={() => {
              setQuery("");
              setCategory("ALL");
              setKind("all");
            }}
          >
            Clear filters
          </button>
        </div>
      )}

      {details && (
        <Modal
          title={details.name}
          subtitle={`${details.category} · ${details.kind === "module" ? "prebuilt module" : "individual component"}`}
          onClose={() => setDetails(null)}
          width="max-w-2xl"
          footer={
            <>
              <button className="btn" onClick={() => setDetails(null)}>
                Close
              </button>
              <button className="btn btn-primary" onClick={() => addToWorkspace(details)}>
                Add to workspace <ArrowRight size={13} />
              </button>
            </>
          }
        >
          <div className="space-y-4">
            <p className="text-[12.5px] leading-relaxed text-muted">{details.info.fn}</p>

            <div>
              <div className="section-title mb-1.5">Pins</div>
              <div className="grid grid-cols-2 gap-1">
                {details.pins.map((pin) => (
                  <div
                    key={pin.id}
                    className="flex items-start gap-1.5 rounded border border-line/70 bg-panel2/40 px-2 py-1.5"
                  >
                    <span className="mt-1 h-2 w-2 shrink-0 rounded-full" style={{ background: PIN_COLOR[pin.type] }} />
                    <div>
                      <div className="mono text-[11px] text-ink">{pin.label}</div>
                      <div className="text-[10px] leading-snug text-muted">{pin.description}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <div className="section-title mb-1">Specifications</div>
                <ul className="space-y-1 text-[11px] text-muted">
                  {details.info.specs.map((line) => (
                    <li key={line}>· {line}</li>
                  ))}
                </ul>
              </div>
              <div>
                <div className="section-title mb-1">Common mistakes</div>
                <ul className="space-y-1 text-[11px] text-muted">
                  {details.info.mistakes.map((line) => (
                    <li key={line}>· {line}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div>
              <div className="section-title mb-1">Connections</div>
              <p className="text-[11.5px] leading-relaxed text-muted">{details.info.connections}</p>
            </div>
            <div>
              <div className="section-title mb-1">Simulation behaviour</div>
              <p className="text-[11.5px] leading-relaxed text-muted">{details.info.simulation}</p>
            </div>
            <div className="rounded border border-rf/20 bg-rf/5 p-3">
              <div className="section-title mb-1 text-rf">How it works</div>
              <p className="text-[11.5px] leading-relaxed text-ink/90">{details.info.learn}</p>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
