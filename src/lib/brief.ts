import { getScenarioTemplate } from "../data/scenarios";
import { SKILL_PACKS } from "../data/skills";
import type {
  BriefState,
  DraftFieldKey,
  DraftFields,
  GeneratedBriefResult,
  PresetFieldKey,
  PresetFields,
  ScenarioId
} from "../types/brief";

export const DEFAULT_SCENARIO_ID: ScenarioId = "web";
export const MAX_FEATURES = 3;
export const MIN_FEATURES = 1;

const ALL_DRAFT_KEYS: DraftFieldKey[] = [
  "projectName",
  "summary",
  "audience",
  "painPoint",
  "features",
  "nonGoals",
  "appearance",
  "acceptance"
];

function cloneDraft(draft: DraftFields): DraftFields {
  return {
    ...draft,
    features: [...draft.features]
  };
}

function clonePreset(preset: PresetFields): PresetFields {
  return { ...preset };
}

export function createInitialState(scenarioId: ScenarioId = DEFAULT_SCENARIO_ID): BriefState {
  const template = getScenarioTemplate(scenarioId);
  return {
    scenarioId,
    draft: cloneDraft(template.exampleDraft),
    dirtyFields: {},
    customPresets: {},
    selectedSkillIds: []
  };
}

/**
 * 切换场景时：
 * - 用户已修改过的业务字段保留不丢
 * - 未修改过（仍为示例态）的业务字段随新场景替换示例
 * - 工程预设随新场景切换（若该场景未单独自定义过）
 */
export function switchScenario(state: BriefState, nextScenarioId: ScenarioId): BriefState {
  if (state.scenarioId === nextScenarioId) {
    return state;
  }

  const nextTemplate = getScenarioTemplate(nextScenarioId);
  const nextDraft = cloneDraft(state.draft);

  for (const key of ALL_DRAFT_KEYS) {
    if (!state.dirtyFields[key]) {
      if (key === "features") {
        nextDraft.features = [...nextTemplate.exampleDraft.features];
      } else {
        nextDraft[key] = nextTemplate.exampleDraft[key];
      }
    }
  }

  return {
    ...state,
    scenarioId: nextScenarioId,
    draft: nextDraft
  };
}

export function updateDraftField<K extends Exclude<DraftFieldKey, "features">>(
  state: BriefState,
  key: K,
  value: string
): BriefState {
  return {
    ...state,
    draft: {
      ...state.draft,
      [key]: value
    },
    dirtyFields: {
      ...state.dirtyFields,
      [key]: true
    }
  };
}

export function updateFeatureItem(state: BriefState, index: number, value: string): BriefState {
  const nextFeatures = [...state.draft.features];
  if (index < 0 || index >= nextFeatures.length) {
    return state;
  }
  nextFeatures[index] = value;

  return {
    ...state,
    draft: {
      ...state.draft,
      features: nextFeatures
    },
    dirtyFields: {
      ...state.dirtyFields,
      features: true
    }
  };
}

export function addFeatureItem(state: BriefState): BriefState {
  if (state.draft.features.length >= MAX_FEATURES) {
    return state;
  }

  return {
    ...state,
    draft: {
      ...state.draft,
      features: [...state.draft.features, ""]
    },
    dirtyFields: {
      ...state.dirtyFields,
      features: true
    }
  };
}

export function removeFeatureItem(state: BriefState, index: number): BriefState {
  if (state.draft.features.length <= MIN_FEATURES) {
    return updateFeatureItem(state, 0, "");
  }

  const nextFeatures = state.draft.features.filter((_, i) => i !== index);
  return {
    ...state,
    draft: {
      ...state.draft,
      features: nextFeatures
    },
    dirtyFields: {
      ...state.dirtyFields,
      features: true
    }
  };
}

export function getEffectivePreset(state: BriefState): PresetFields {
  const custom = state.customPresets[state.scenarioId];
  if (custom) {
    return clonePreset(custom);
  }
  return clonePreset(getScenarioTemplate(state.scenarioId).defaultPreset);
}

export function isPresetCustomized(state: BriefState): boolean {
  return Boolean(state.customPresets[state.scenarioId]);
}

export function updatePresetField(
  state: BriefState,
  key: PresetFieldKey,
  value: string
): BriefState {
  const current = getEffectivePreset(state);
  return {
    ...state,
    customPresets: {
      ...state.customPresets,
      [state.scenarioId]: {
        ...current,
        [key]: value
      }
    }
  };
}

export function resetScenarioPreset(state: BriefState): BriefState {
  if (!state.customPresets[state.scenarioId]) {
    return state;
  }
  const nextCustomPresets = { ...state.customPresets };
  delete nextCustomPresets[state.scenarioId];
  return {
    ...state,
    customPresets: nextCustomPresets
  };
}

export function toggleSkillPack(state: BriefState, skillId: string): BriefState {
  const exists = state.selectedSkillIds.includes(skillId);
  const nextIds = exists
    ? state.selectedSkillIds.filter((id) => id !== skillId)
    : [...state.selectedSkillIds, skillId];

  return {
    ...state,
    selectedSkillIds: nextIds
  };
}

export function restoreExamples(state: BriefState): BriefState {
  const template = getScenarioTemplate(state.scenarioId);
  return {
    ...state,
    draft: cloneDraft(template.exampleDraft),
    dirtyFields: {}
  };
}

export function clearDraft(state: BriefState): BriefState {
  const dirtyAll: Partial<Record<DraftFieldKey, boolean>> = {};
  for (const key of ALL_DRAFT_KEYS) {
    dirtyAll[key] = true;
  }

  return {
    ...state,
    draft: {
      projectName: "",
      summary: "",
      audience: "",
      painPoint: "",
      features: [""],
      nonGoals: "",
      appearance: "",
      acceptance: ""
    },
    dirtyFields: dirtyAll
  };
}

function placeholderFor(key: DraftFieldKey, isCli: boolean): string {
  switch (key) {
    case "projectName":
      return isCli ? "[待填写：项目名称与命令名]" : "[待填写：项目名称]";
    case "summary":
      return "[待填写：一句话说清它帮谁解决什么问题]";
    case "audience":
      return "[待填写：给谁用、在哪用]";
    case "painPoint":
      return "[待填写：现在的痛点]";
    case "features":
      return "[待填写：第一版必须有的功能（至少 1 条）]";
    case "nonGoals":
      return "[待填写：第一版明确不要的内容]";
    case "appearance":
      return isCli ? "[待填写：输出风格与交互方式]" : "[待填写：长什么样 / 界面风格]";
    case "acceptance":
      return "[待填写：怎么算做完（验收标准）]";
  }
}

export function generateBrief(state: BriefState): GeneratedBriefResult {
  const template = getScenarioTemplate(state.scenarioId);
  const preset = getEffectivePreset(state);
  const missingFields: DraftFieldKey[] = [];

  const readText = (key: Exclude<DraftFieldKey, "features">): string => {
    const trimmed = state.draft[key].trim();
    if (!trimmed) {
      missingFields.push(key);
      return placeholderFor(key, template.isCli);
    }
    return trimmed;
  };

  const projectName = readText("projectName");
  const communication = preset.communicationStyle.trim() || template.defaultPreset.communicationStyle;
  const summary = readText("summary");
  const audience = readText("audience");
  const painPoint = readText("painPoint");

  const validFeatures = state.draft.features
    .map((item) => item.trim())
    .filter((item) => item.length > 0)
    .slice(0, MAX_FEATURES);

  let featuresBlock: string;
  if (validFeatures.length === 0) {
    missingFields.push("features");
    featuresBlock = `1. ${placeholderFor("features", template.isCli)}`;
  } else {
    featuresBlock = validFeatures.map((item, idx) => `${idx + 1}. ${item}`).join("\n");
  }

  const nonGoals = readText("nonGoals");
  const appearance = readText("appearance");
  const acceptance = readText("acceptance");
  const dataStorage = preset.dataStorage.trim() || template.defaultPreset.dataStorage;
  const techStack = preset.techStack.trim() || template.defaultPreset.techStack;
  const workingPrinciples =
    preset.workingPrinciples.trim() || template.defaultPreset.workingPrinciples;

  const sections: string[] = [
    `# 项目需求：${projectName}`,
    "",
    "## 背景与沟通方式",
    communication,
    "",
    "## 这是什么",
    summary,
    "",
    "## 给谁用、在哪用",
    audience,
    "",
    "## 现在的痛点",
    painPoint,
    "",
    "## 第一版必须有的功能（3 个以内，越小越容易成）",
    featuresBlock,
    "",
    "## 第一版明确不要",
    nonGoals,
    "",
    "## 长什么样",
    appearance,
    "",
    "## 怎么算做完（验收标准）",
    acceptance,
    "",
    "## 数据保存方式",
    dataStorage,
    "",
    "## 技术栈与组件库",
    techStack,
    "",
    "## 做事方式",
    workingPrinciples
  ];

  const selectedSkills = SKILL_PACKS.filter((skill) =>
    state.selectedSkillIds.includes(skill.id)
  );
  if (selectedSkills.length > 0) {
    sections.push(
      "",
      "## 推荐搭配的开源 Skills（可选）",
      "发完以上需求后，可在当前 Coding Agent 中按需搭配以下开源 Skills：",
      ...selectedSkills.map(
        (skill) => `- **${skill.name}**：${skill.summary}（${skill.url}）`
      )
    );
  }

  return {
    markdown: sections.join("\n"),
    missingCount: missingFields.length,
    missingFields
  };
}

export function buildDownloadFilename(projectName: string, scenarioId: ScenarioId): string {
  const trimmed = projectName.trim();
  if (!trimmed) {
    return `${scenarioId}-brief.md`;
  }

  // CLI 场景常见写法如 "配置同步助手 / 命令名：mytool"，优先提取命令名或整段转 slug
  const cmdMatch = trimmed.match(/命令名[:：]\s*([a-zA-Z0-9_-]+)/i);
  const rawBase = cmdMatch ? cmdMatch[1] : trimmed;

  const slug = rawBase
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-+|-+$/g, "");

  return `${slug || scenarioId}-brief.md`;
}
