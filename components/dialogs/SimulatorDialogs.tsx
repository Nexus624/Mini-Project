"use client";

import React from "react";
import { useWorkspace } from "@/lib/simulator-store";
import {
  DeleteSelectionDialog,
  ExportProjectDialog,
  ImportProjectDialog,
  NewProjectDialog,
  OpenProjectDialog,
  ResetWorkspaceDialog,
  SaveProjectDialog,
} from "./ProjectDialogs";
import { HelpDialog, ModuleInfoDialog, ValidationDialog } from "./InfoDialogs";

export function SimulatorDialogs() {
  const { state } = useWorkspace();

  switch (state.dialog.kind) {
    case "new":
      return <NewProjectDialog />;
    case "save":
      return <SaveProjectDialog />;
    case "open":
      return <OpenProjectDialog />;
    case "export":
      return <ExportProjectDialog />;
    case "import":
      return <ImportProjectDialog />;
    case "delete":
      return <DeleteSelectionDialog />;
    case "reset":
      return <ResetWorkspaceDialog />;
    case "help":
      return <HelpDialog />;
    case "validation":
      return <ValidationDialog />;
    case "module":
      return <ModuleInfoDialog />;
    default:
      return null;
  }
}
