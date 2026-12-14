"use client";

import React, { useEffect, useState } from "react";
import { WorkspaceProvider, useWorkspace } from "@/lib/simulator-store";
import { findProject } from "@/lib/project-storage";
import { getSpec } from "@/lib/component-registry";
import { SimulationProvider } from "@/lib/simulation-context";
import { Toolbar } from "@/components/simulation-controls/Toolbar";
import { ComponentLibrary } from "@/components/component-library/ComponentLibrary";
import { PropertiesPanel } from "@/components/properties-panel/PropertiesPanel";
import { BottomPanel } from "@/components/simulation-controls/BottomPanel";
import { SimulatorDialogs } from "@/components/dialogs/SimulatorDialogs";
import { LogToasts } from "@/components/notifications/LogPanel";
import { Workbench } from "./Workbench";

export function SimulatorShell() {
  return (
    <WorkspaceProvider>
      <SimulationProvider>
        <SimulatorLayout />
      </SimulationProvider>
    </WorkspaceProvider>
  );
}

function SimulatorLayout() {
  const { state, dispatch } = useWorkspace();
  const [leftWidth, setLeftWidth] = useState(268);
  const [rightWidth, setRightWidth] = useState(304);

  // The workbench is the main surface: both side panels start open but narrow,
  // and every panel can be collapsed from the toolbar.
  useEffect(() => {
    dispatch({ type: "leftOpen", open: true });
    dispatch({ type: "rightOpen", open: true });
  }, [dispatch]);

  // Components/Projects pages hand work over through localStorage, because the
  // simulator workspace only exists inside this provider tree.
  useEffect(() => {
    try {
      const pendingComponent = window.localStorage.getItem("ambient-lab.pending-component");
      if (pendingComponent && getSpec(pendingComponent)) {
        window.localStorage.removeItem("ambient-lab.pending-component");
        dispatch({ type: "placeMode", specId: pendingComponent });
        dispatch({ type: "leftOpen", open: true });
        dispatch({
          type: "log",
          entry: {
            id: "",
            t: Date.now(),
            level: "info",
            message: `${getSpec(pendingComponent)!.name} ready — click the workbench to place it.`,
          },
        });
      }
      // A deep link (?project=<id>) opens a project directly, so a lesson or a
      // screenshot can point at one circuit.
      const urlProject = new URLSearchParams(window.location.search).get("project");
      const pendingProject = urlProject ?? window.localStorage.getItem("ambient-lab.pending-project");
      if (pendingProject) {
        if (!urlProject) window.localStorage.removeItem("ambient-lab.pending-project");
        const project = findProject(pendingProject);
        if (project) dispatch({ type: "load", project });
      }
    } catch {
      /* storage unavailable */
    }
  }, [dispatch]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const meta = event.ctrlKey || event.metaKey;
      if (!meta) {
        if (event.key === "Escape" && state.fullscreen) dispatch({ type: "fullscreen", open: false });
        return;
      }
      const key = event.key.toLowerCase();
      if (key === "z") {
        event.preventDefault();
        dispatch({ type: event.shiftKey ? "redo" : "undo" });
      } else if (key === "y") {
        event.preventDefault();
        dispatch({ type: "redo" });
      } else if (key === "s") {
        event.preventDefault();
        dispatch({ type: "dialog", kind: "save" });
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [dispatch, state.fullscreen]);

  // While the bench owns the window, the page behind must not scroll.
  useEffect(() => {
    if (!state.fullscreen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [state.fullscreen]);

  const beginResize = (side: "left" | "right") => (event: React.PointerEvent) => {
    event.preventDefault();
    const startX = event.clientX;
    const startWidth = side === "left" ? leftWidth : rightWidth;
    const move = (moveEvent: PointerEvent) => {
      const delta = moveEvent.clientX - startX;
      if (side === "left") setLeftWidth(Math.min(430, Math.max(220, startWidth + delta)));
      else setRightWidth(Math.min(470, Math.max(240, startWidth - delta)));
    };
    const up = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      document.body.style.cursor = "";
    };
    document.body.style.cursor = "col-resize";
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  };

  return (
    <div
      className={
        state.fullscreen
          ? "fixed inset-0 z-[60] overflow-hidden bg-bg"
          : "h-[calc(100vh-56px)] overflow-x-auto overflow-y-hidden bg-bg"
      }
    >
      <div className="flex h-full min-w-[1180px] flex-col overflow-hidden">
        <Toolbar />

        <div className="relative flex min-h-0 flex-1">
          {state.leftOpen && (
            <>
              <aside
                className="flex w-[var(--left-width)] shrink-0 flex-col border-r border-line bg-panel"
                style={{ ["--left-width" as string]: `${leftWidth}px` }}
              >
                <ComponentLibrary />
              </aside>
              <div
                onPointerDown={beginResize("left")}
                className="w-1 shrink-0 cursor-col-resize bg-line/50 transition-colors hover:bg-rf/50"
                role="separator"
                aria-label="Resize component library"
              />
            </>
          )}

          <div className="flex min-w-0 flex-1 flex-col">
            <div className="relative min-h-0 flex-1">
              <Workbench />
              <LogToasts />
            </div>
            <BottomPanel />
          </div>

          {state.rightOpen && (
            <>
              <div
                onPointerDown={beginResize("right")}
                className="w-1 shrink-0 cursor-col-resize bg-line/50 transition-colors hover:bg-rf/50"
                role="separator"
                aria-label="Resize properties panel"
              />
              <aside
                className="flex w-[var(--right-width)] shrink-0 flex-col border-l border-line bg-panel"
                style={{ ["--right-width" as string]: `${rightWidth}px` }}
              >
                <div className="flex items-center justify-between border-b border-line px-3 py-2">
                  <span className="section-title">Inspector</span>
                  <button
                    className="text-[10px] text-muted hover:text-ink"
                    onClick={() => dispatch({ type: "rightOpen", open: false })}
                  >
                    Hide
                  </button>
                </div>
                <div className="min-h-0 flex-1 overflow-hidden">
                  <PropertiesPanel />
                </div>
              </aside>
            </>
          )}
        </div>

        <SimulatorDialogs />
      </div>
    </div>
  );
}
