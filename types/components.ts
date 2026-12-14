export type PinType = "power" | "ground" | "rf" | "digital" | "analog";
export type PinDirection = "in" | "out" | "bidir";

export interface PinDef {
  id: string;
  label: string;
  type: PinType;
  direction: PinDirection;
  offset: [number, number, number];
  description: string;
}

export type ModelShape =
  | "board"
  | "module"
  | "cylinder"
  | "can"
  | "cap"
  | "diode"
  | "ic"
  | "antenna"
  | "meter"
  | "display"
  | "coil"
  | "battery"
  | "mcu"
  | "switch";

export interface ModelSpec {
  shape: ModelShape;
  size: [number, number, number];
  color: string;
  accent?: string;
}

export type FieldType = "number" | "text" | "select" | "boolean";

export interface FieldDef {
  key: string;
  label: string;
  type: FieldType;
  unit?: string;
  min?: number;
  max?: number;
  step?: number;
  options?: { value: string; label: string }[];
  help?: string;
}

export type ComponentKind = "individual" | "module";

export type ComponentCategory =
  | "POWER"
  | "RF SOURCES"
  | "ANTENNAS"
  | "RF ENERGY HARVESTING"
  | "BACKSCATTER"
  | "SEMICONDUCTORS"
  | "PASSIVE"
  | "DIGITAL"
  | "RECEIVERS"
  | "DISPLAY & OUTPUT"
  | "MICROCONTROLLERS";

export interface ComponentInfo {
  fn: string;
  specs: string[];
  connections: string;
  simulation: string;
  mistakes: string[];
  learn: string;
  blocks?: string[];
}

export interface ComponentSpec {
  id: string;
  name: string;
  category: ComponentCategory;
  kind: ComponentKind;
  short: string;
  model: ModelSpec;
  pins: PinDef[];
  defaults: Record<string, string | number | boolean>;
  fields: FieldDef[];
  info: ComponentInfo;
}

export interface PlacedComponent {
  id: string;
  specId: string;
  name: string;
  position: [number, number, number];
  rotation: number;
  /** 0 = unassigned, 1..3 = Device 1..3 */
  device: 0 | 1 | 2 | 3;
  props: Record<string, string | number | boolean>;
  locked?: boolean;
  /** Set when the leads of this part sit in breadboard holes. */
  mount?: ComponentMount;
}

/** Leads of one component, mapped to the holes that hold them. */
export interface ComponentMount {
  breadboardId: string;
  /** pinId -> holeId */
  holes: Record<string, string>;
}

/** A solderless breadboard on the bench. */
export interface PlacedBreadboard {
  id: string;
  name: string;
  position: [number, number, number];
  rotation: number;
  /** true = each power rail is split into two nodes at the centre. */
  splitRails: boolean;
}

export interface PinRef {
  componentId: string;
  pinId: string;
}

export interface Wire {
  id: string;
  from: PinRef;
  to: PinRef;
  kind: PinType;
  /** Optional manual insulation colour that overrides the kind colour. */
  color?: string;
}

export interface CameraCommand {
  type: "zoom-in" | "zoom-out" | "fit" | "top" | "perspective" | "front" | "side" | "iso";
  nonce: number;
}

export type SimStatus = "idle" | "running" | "paused" | "stopped" | "complete";

export interface SimSettings {
  frequencyMHz: number;
  txPowerDbm: number;
  bitSequence: string;
  bitRateBps: number;
  repeat: boolean;
  speed: number;
  device2Mode: "lowpower" | "harvesting";
  noiseFigureDb: number;
  bandwidthHz: number;
  thresholdDbm: number;
  directRejectionDb: number;
  reflectionContrastDb: number;
  harvesterEfficiency: number;
  harvesterThresholdDbm: number;
  storageInitialVoltage: number;
  obstacleEnabled: boolean;
  obstacleAttenuationDb: number;
}

export interface LogEntry {
  id: string;
  t: number;
  level: "info" | "success" | "warn" | "error";
  message: string;
}

export interface Project {
  id: string;
  name: string;
  description: string;
  difficulty: "Beginner" | "Intermediate" | "Advanced";
  components: PlacedComponent[];
  wires: Wire[];
  breadboards?: PlacedBreadboard[];
  settings: SimSettings;
  createdAt: number;
  updatedAt: number;
  example?: boolean;
  featured?: boolean;
  previewHint?: string;
}

export interface ValidationCheck {
  label: string;
  ok: boolean;
  detail?: string;
  /** A warning is shown but does not block the simulation. */
  severity?: "error" | "warn";
}

export interface ValidationGroup {
  title: string;
  checks: ValidationCheck[];
}

export interface ValidationReport {
  groups: ValidationGroup[];
  ready: boolean;
  problems: string[];
}
