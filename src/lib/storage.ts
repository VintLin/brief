import { SCENARIO_MAP } from "../data/scenarios";
import { SKILL_PACKS } from "../data/skills";
import { createInitialState } from "./brief";
import type { BriefState, PresetFields, ScenarioId, ThemeMode } from "../types/brief";

export const BRIEF_STORAGE_KEY = "brief:state:v1";
export const THEME_STORAGE_KEY = "brief:theme";

const VALID_SCENARIO_IDS = new Set<string>(Object.keys(SCENARIO_MAP));
const VALID_SKILL_IDS = new Set<string>(SKILL_PACKS.map((s) => s.id));

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function asString(value: unknown, fallback = ""): string {
  return typeof value === "string" ? value : fallback;
}

function isValidPreset(value: unknown): value is PresetFields {
  if (!isRecord(value)) return false;
  return (
    typeof value.communicationStyle === "string" &&
    typeof value.dataStorage === "string" &&
    typeof value.techStack === "string" &&
    typeof value.workingPrinciples === "string"
  );
}

export function loadBriefState(): BriefState {
  try {
    const raw = window.localStorage.getItem(BRIEF_STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed: unknown = JSON.parse(raw);
    if (!isRecord(parsed)) return createInitialState();

    const scenarioId: ScenarioId =
      typeof parsed.scenarioId === "string" && VALID_SCENARIO_IDS.has(parsed.scenarioId)
        ? (parsed.scenarioId as ScenarioId)
        : "web";

    const base = createInitialState(scenarioId);
    const rawDraft = isRecord(parsed.draft) ? parsed.draft : {};
    const rawFeatures = Array.isArray(rawDraft.features)
      ? rawDraft.features.filter((x): x is string => typeof x === "string").slice(0, 3)
      : base.draft.features;

    const features = rawFeatures.length > 0 ? rawFeatures : [""];

    const dirtyFields: BriefState["dirtyFields"] = {};
    if (isRecord(parsed.dirtyFields)) {
      for (const key of Object.keys(base.draft) as Array<keyof BriefState["draft"]>) {
        if (parsed.dirtyFields[key] === true) {
          dirtyFields[key] = true;
        }
      }
    }

    const customPresets: BriefState["customPresets"] = {};
    if (isRecord(parsed.customPresets)) {
      for (const id of Object.keys(SCENARIO_MAP) as ScenarioId[]) {
        const candidate = parsed.customPresets[id];
        if (isValidPreset(candidate)) {
          customPresets[id] = candidate;
        }
      }
    }

    const selectedSkillIds = Array.isArray(parsed.selectedSkillIds)
      ? parsed.selectedSkillIds.filter(
          (id): id is string => typeof id === "string" && VALID_SKILL_IDS.has(id)
        )
      : [];

    return {
      scenarioId,
      draft: {
        projectName: asString(rawDraft.projectName, base.draft.projectName),
        summary: asString(rawDraft.summary, base.draft.summary),
        audience: asString(rawDraft.audience, base.draft.audience),
        painPoint: asString(rawDraft.painPoint, base.draft.painPoint),
        features,
        nonGoals: asString(rawDraft.nonGoals, base.draft.nonGoals),
        appearance: asString(rawDraft.appearance, base.draft.appearance),
        acceptance: asString(rawDraft.acceptance, base.draft.acceptance)
      },
      dirtyFields,
      customPresets,
      selectedSkillIds
    };
  } catch {
    return createInitialState();
  }
}

export function saveBriefState(state: BriefState): void {
  try {
    window.localStorage.setItem(BRIEF_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // 忽略无痕模式或存储配额异常，保证界面正常使用
  }
}

export function loadTheme(): ThemeMode {
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === "dark" || saved === "light") {
      return saved;
    }
    if (
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(prefers-color-scheme: dark)").matches
    ) {
      return "dark";
    }
  } catch {
    // ignore
  }
  return "light";
}

export function saveTheme(theme: ThemeMode): void {
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    document.documentElement.dataset.theme = theme;
    document.documentElement.classList.toggle("dark", theme === "dark");
  } catch {
    // ignore
  }
}
