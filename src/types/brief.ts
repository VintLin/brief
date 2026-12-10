export type ScenarioId = "web" | "desktop" | "cli-ts" | "cli-rust" | "general";

export type ThemeMode = "light" | "dark";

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

export type PresetFieldKey = keyof PresetFields;

export interface ScenarioTemplate {
  id: ScenarioId;
  shortLabel: string;
  title: string;
  subtitle: string;
  stackBadge: string;
  isCli: boolean;
  exampleDraft: DraftFields;
  defaultPreset: PresetFields;
}

export interface SkillPackItem {
  id: string;
  name: string;
  summary: string;
  url: string;
  urlLabel: string;
}

export interface BriefState {
  scenarioId: ScenarioId;
  draft: DraftFields;
  dirtyFields: Partial<Record<DraftFieldKey, boolean>>;
  customPresets: Partial<Record<ScenarioId, PresetFields>>;
  selectedSkillIds: string[];
}

export interface GeneratedBriefResult {
  markdown: string;
  missingCount: number;
  missingFields: DraftFieldKey[];
}
