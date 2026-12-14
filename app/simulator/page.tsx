import type { Metadata } from "next";
import { SimulatorShell } from "@/components/workbench/SimulatorShell";

export const metadata: Metadata = {
  title: "Simulator — AMBIENT LAB",
  description:
    "Build circuits in 3D, wire component pins and simulate an ambient backscatter link with energy harvesting and binary decoding.",
};

export default function SimulatorPage() {
  return <SimulatorShell />;
}
