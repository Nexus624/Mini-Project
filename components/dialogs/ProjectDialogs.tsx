"use client";

import React, { useMemo, useState } from "react";
import { Download, FolderOpen, Upload } from "lucide-react";
import { ConfirmDialog, Modal } from "@/components/ui/Modal";
import { useWorkspace } from "@/lib/simulator-store";
import {
  deleteProject,
  duplicateProject,
  exportProjectJson,
  importProjectJson,
  loadSavedProjects,
  saveProject,
} from "@/lib/project-storage";
import { ALL_PROJECTS } from "@/lib/examples";
import type { Project } from "@/types/components";

export function workspaceToProject(state: ReturnType<typeof useWorkspace>["state"]): Project {
  const ws = state.workspace;
  return {
    id: ws.projectId,
    name: ws.name,
    description: ws.description,
    difficulty: "Intermediate",
    components: ws.components,
    wires: ws.wires,
    breadboards: ws.breadboards ?? [],
    settings: ws.settings,
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };
}

export function NewProjectDialog() {
  const { state, dispatch } = useWorkspace();
  return (
    <ConfirmDialog
      title="Start a new project?"
      message={`“${state.workspace.name}” has unsaved changes. Creating a new workspace discards them unless you save first.`}
      confirmLabel="Discard and start new"
      danger
      onCancel={() => dispatch({ type: "dialog", kind: null })}
      onConfirm={() => dispatch({ type: "resetWorkspace" })}
    />
  );
}

export function SaveProjectDialog() {
  const { state, dispatch } = useWorkspace();
  const [name, setName] = useState(state.workspace.name);

  const save = () => {
    const project = { ...workspaceToProject(state), name: name.trim() || "Untitled project" };
    saveProject(project);
    dispatch({ type: "load", project });
    dispatch({ type: "saved" });
    dispatch({ type: "dialog", kind: null });
    dispatch({
      type: "log",
      entry: { id: "", t: Date.now(), level: "success", message: `Project saved as “${project.name}”.` },
    });
  };

  return (
    <Modal
      title="Save project"
      subtitle="Stored in this browser (localStorage). No account or server required."
      onClose={() => dispatch({ type: "dialog", kind: null })}
      footer={
        <>
          <button className="btn" onClick={() => dispatch({ type: "dialog", kind: null })}>
            Cancel
          </button>
          <button className="btn btn-primary" onClick={save}>
            Save project
          </button>
        </>
      }
    >
      <label className="block">
        <span className="field-label">Project name</span>
        <input
          className="input"
          value={name}
          onChange={(event) => setName(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") save();
          }}
          autoFocus
        />
      </label>
      <div className="mt-3 grid grid-cols-2 gap-2 text-[11.5px] text-muted">
        <div className="rounded border border-line bg-panel2/40 px-2 py-1.5">
          {state.workspace.components.length} components
        </div>
        <div className="rounded border border-line bg-panel2/40 px-2 py-1.5">
          {state.workspace.wires.length} wires
        </div>
      </div>
      <p className="mt-3 text-[11.5px] text-muted">
        Saving stores component positions, wires, settings and simulation parameters as one project.
      </p>
    </Modal>
  );
}

export function OpenProjectDialog() {
  const { state, dispatch } = useWorkspace();
  const [refresh, setRefresh] = useState(0);
  const saved = useMemo(() => loadSavedProjects(), [refresh]);
  const examples = ALL_PROJECTS;

  const open = (project: Project) => {
    dispatch({ type: "load", project });
    dispatch({
      type: "log",
      entry: { id: "", t: Date.now(), level: "success", message: `Opened “${project.name}”.` },
    });
  };

  const ProjectRow = ({ project, example }: { project: Project; example?: boolean }) => (
    <div className="flex items-center justify-between gap-3 rounded border border-line bg-panel2/40 px-3 py-2">
      <div className="min-w-0">
        <div className="truncate text-[12.5px] font-medium text-ink">{project.name}</div>
        <div className="mono text-[10px] text-muted">
          {project.components.length} components · {project.wires.length} wires ·{" "}
          {example ? "built-in example" : new Date(project.updatedAt).toLocaleDateString()}
        </div>
      </div>
      <div className="flex shrink-0 gap-1">
        {!example && (
          <button
            className="btn px-2 py-1 text-[10.5px]"
            onClick={() => {
              deleteProject(project.id);
              setRefresh((v) => v + 1);
              dispatch({
                type: "log",
                entry: { id: "", t: Date.now(), level: "info", message: `Deleted “${project.name}”.` },
              });
            }}
          >
            Delete
          </button>
        )}
        <button className="btn px-2 py-1 text-[10.5px]" onClick={() => {
          const copy = duplicateProject(project);
          saveProject(copy);
          setRefresh((v) => v + 1);
          open(copy);
        }}>
          Duplicate
        </button>
        <button className="btn btn-primary px-2 py-1 text-[10.5px]" onClick={() => open(project)}>
          Open
        </button>
      </div>
    </div>
  );

  return (
    <Modal
      title="Open project"
      onClose={() => dispatch({ type: "dialog", kind: null })}
      width="max-w-2xl"
      footer={
        <button className="btn" onClick={() => dispatch({ type: "dialog", kind: null })}>
          Close
        </button>
      }
    >
      <div className="space-y-4">
        <div>
          <span className="section-title">Saved in this browser ({saved.length})</span>
          <div className="mt-2 space-y-1.5">
            {saved.length === 0 && (
              <p className="rounded border border-dashed border-line px-3 py-4 text-center text-[11.5px] text-muted">
                No saved projects yet. Use Save project to store the current workspace.
              </p>
            )}
            {saved.map((project) => (
              <ProjectRow key={project.id} project={project} />
            ))}
          </div>
        </div>
        <div>
          <span className="section-title">Built-in examples ({examples.length})</span>
          <div className="mt-2 space-y-1.5">
            {examples.map((project) => (
              <ProjectRow key={project.id} project={project} example />
            ))}
          </div>
        </div>
        <p className="text-[11px] text-muted">
          Opening a project replaces the current workspace. Current unsaved changes are kept in undo history.
        </p>
      </div>
    </Modal>
  );
}

export function ExportProjectDialog() {
  const { state, dispatch } = useWorkspace();
  const json = useMemo(() => exportProjectJson(workspaceToProject(state)), [state.workspace]);

  const download = () => {
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `${state.workspace.name.replace(/[^a-z0-9-_]+/gi, "-").toLowerCase()}.json`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
    dispatch({
      type: "log",
      entry: { id: "", t: Date.now(), level: "success", message: "Project exported as JSON." },
    });
  };

  return (
    <Modal
      title="Export project"
      subtitle="Portable JSON containing components, wires and simulation settings."
      onClose={() => dispatch({ type: "dialog", kind: null })}
      width="max-w-2xl"
      footer={
        <>
          <button className="btn" onClick={() => dispatch({ type: "dialog", kind: null })}>
            Close
          </button>
          <button className="btn btn-primary" onClick={download}>
            <Download size={14} /> Download JSON
          </button>
        </>
      }
    >
      <pre className="mono max-h-64 overflow-auto rounded border border-line bg-bg p-3 text-[10.5px] leading-relaxed text-muted">
        {json.slice(0, 4000)}
        {json.length > 4000 ? "\n…" : ""}
      </pre>
    </Modal>
  );
}

export function ImportProjectDialog() {
  const { dispatch, toast } = useWorkspace();
  const [error, setError] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);

  const handleFile = async (file: File) => {
    setFileName(file.name);
    const text = await file.text();
    const result = importProjectJson(text);
    if (result.error || !result.project) {
      setError(result.error ?? "Unknown import error.");
      return;
    }
    setError(null);
    dispatch({ type: "load", project: result.project });
    toast(`Imported “${result.project.name}” with ${result.project.components.length} components.`, "success");
  };

  return (
    <Modal
      title="Import project"
      subtitle="Select a JSON file previously exported from AMBIENT LAB."
      onClose={() => dispatch({ type: "dialog", kind: null })}
      footer={
        <button className="btn" onClick={() => dispatch({ type: "dialog", kind: null })}>
          Close
        </button>
      }
    >
      <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded border border-dashed border-line bg-panel2/30 px-4 py-8 text-center hover:border-rf/40">
        <Upload size={20} className="text-rf" />
        <span className="text-[12.5px] font-medium text-ink">Choose a project JSON file</span>
        <span className="text-[11px] text-muted">{fileName ?? "Click to browse"}</span>
        <input
          type="file"
          accept="application/json,.json"
          className="hidden"
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) void handleFile(file);
          }}
        />
      </label>
      {error && (
        <p className="mt-3 rounded border border-err/40 bg-err/5 px-3 py-2 text-[11.5px] text-err">{error}</p>
      )}
    </Modal>
  );
}

export function DeleteSelectionDialog() {
  const { state, dispatch } = useWorkspace();
  const selection = state.selection;
  const component =
    selection?.type === "component" ? state.workspace.components.find((c) => c.id === selection.id) : null;
  const isWire = selection?.type === "wire";

  return (
    <ConfirmDialog
      title={isWire ? "Delete connection?" : "Delete component?"}
      message={
        isWire
          ? "The wire will be removed. The circuit validation will report any pins left open."
          : `“${component?.name ?? "Component"}” and every wire attached to it will be removed.`
      }
      confirmLabel="Delete"
      danger
      onCancel={() => dispatch({ type: "dialog", kind: null })}
      onConfirm={() => {
        dispatch({ type: "deleteSelected" });
        dispatch({ type: "dialog", kind: null });
      }}
    />
  );
}

export function ResetWorkspaceDialog() {
  const { state, dispatch } = useWorkspace();
  return (
    <ConfirmDialog
      title="Reset workspace?"
      message={`This clears all ${state.workspace.components.length} components and ${state.workspace.wires.length} wires. Undo is available after the reset.`}
      confirmLabel="Reset workspace"
      danger
      onCancel={() => dispatch({ type: "dialog", kind: null })}
      onConfirm={() => dispatch({ type: "resetWorkspace" })}
    />
  );
}

export function SavedProjectsHint() {
  if (typeof window === "undefined") return null;
  return (
    <span className="flex items-center gap-1 text-[10px] text-muted">
      <FolderOpen size={11} /> browser storage
    </span>
  );
}
