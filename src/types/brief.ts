export type ScenarioId = "web" | "desktop" | "cli-ts" | "cli-rust" | "general";

export type ThemeMode = "light" | "dark";

export type BlueprintRegion =
  | "morphology"
  | "identity"
  | "context"
  | "features"
  | "guardrail"
  | "shell"
  | "acceptance";

export interface DraftFields {
  projectName: string;
  summary: string;
  audience: string;
  painPoint: string;
  features: string[];
  nonGoals: string;
  appearance: string;
  acceptance: string;
}

export type DraftFieldKey = keyof DraftFields;

export interface PresetFields {
  communicationStyle: string;
  dataStorage: string;
  techStack: string;
  workingPrinciples: string;
}

export interface ScenarioTemplate {
  id: ScenarioId;
  shortLabel: string;
  plainDesc: string;
  isCli: boolean;
  exampleDraft: DraftFields;
  defaultPreset: PresetFields;
}

export interface BriefState {
  scenarioId: ScenarioId;
  draft: DraftFields;
  dirtyFields: Partial<Record<DraftFieldKey, boolean>>;
}

export interface GeneratedBriefResult {
  markdown: string;
  missingCount: number;
  missingFields: DraftFieldKey[];
}
