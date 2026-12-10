import { describe, expect, it } from "vitest";
import { SCENARIOS, getScenarioTemplate } from "../src/data/scenarios";
import { SKILL_PACKS } from "../src/data/skills";
import {
  addFeatureItem,
  buildDownloadFilename,
  clearDraft,
  createInitialState,
  generateBrief,
  getEffectivePreset,
  isPresetCustomized,
  removeFeatureItem,
  resetScenarioPreset,
  restoreExamples,
  switchScenario,
  toggleSkillPack,
  updateDraftField,
  updateFeatureItem,
  updatePresetField
} from "../src/lib/brief";
import {
  BRIEF_STORAGE_KEY,
  loadBriefState,
  saveBriefState
} from "../src/lib/storage";

describe("Scenario templates and Skill Packs", () => {
  it("provides all 5 scenarios and 5 skill packs", () => {
    expect(SCENARIOS.map((s) => s.id)).toEqual([
      "web",
      "desktop",
      "cli-ts",
      "cli-rust",
      "general"
    ]);
    expect(SKILL_PACKS.map((s) => s.name)).toEqual([
      "mattpocock/skills",
      "emilkowalski/skills",
      "pbakaus/impeccable",
      "jakubkrehel/oklch-skill",
      "ego-browser"
    ]);
  });

  it("preserves key links and engineering presets from the blog post", () => {
    const web = getScenarioTemplate("web");
    expect(web.defaultPreset.techStack).toContain("https://coss.com/ui/docs");
    expect(web.defaultPreset.techStack).toContain("https://github.com/honojs/hono");
    expect(web.defaultPreset.workingPrinciples).toContain("AGENTS.md");

    const desktop = getScenarioTemplate("desktop");
    expect(desktop.defaultPreset.techStack).toContain("https://v2.tauri.app");
    expect(desktop.defaultPreset.techStack).toContain("rusqlite");
    expect(desktop.defaultPreset.dataStorage).toContain("Keychain");

    const cliTs = getScenarioTemplate("cli-ts");
    expect(cliTs.defaultPreset.techStack).toContain("Commander.js");
    expect(cliTs.defaultPreset.techStack).toContain("https://github.com/vadimdemedes/ink");

    const cliRust = getScenarioTemplate("cli-rust");
    expect(cliRust.defaultPreset.techStack).toContain("https://github.com/clap-rs/clap");
    expect(cliRust.defaultPreset.workingPrinciples).toContain("cargo clippy");

    const general = getScenarioTemplate("general");
    expect(general.defaultPreset.techStack).toContain("不指定固定框架");
  });
});

describe("Scenario switching and dirty field preservation", () => {
  it("keeps user-modified business fields while updating unmodified example fields", () => {
    let state = createInitialState("web");
    state = updateDraftField(state, "projectName", "家庭账本助手");
    state = updateDraftField(state, "summary", "记录每月家庭收支的本地工具");
    state = updateFeatureItem(state, 0, "按月份查看支出统计图表");

    const switched = switchScenario(state, "desktop");

    expect(switched.scenarioId).toBe("desktop");
    // Modified fields stay intact
    expect(switched.draft.projectName).toBe("家庭账本助手");
    expect(switched.draft.summary).toBe("记录每月家庭收支的本地工具");
    expect(switched.draft.features[0]).toBe("按月份查看支出统计图表");

    // Unmodified fields switch to desktop scenario examples
    const desktopExample = getScenarioTemplate("desktop").exampleDraft;
    expect(switched.draft.audience).toBe(desktopExample.audience);
    expect(switched.draft.painPoint).toBe(desktopExample.painPoint);
    expect(switched.draft.nonGoals).toBe(desktopExample.nonGoals);
    expect(switched.draft.appearance).toBe(desktopExample.appearance);
    expect(switched.draft.acceptance).toBe(desktopExample.acceptance);
  });

  it("switches presets per scenario and isolates custom preset edits", () => {
    let state = createInitialState("web");
    expect(isPresetCustomized(state)).toBe(false);

    state = updatePresetField(state, "techStack", "- 自定义前端栈：React + Vite");
    expect(isPresetCustomized(state)).toBe(true);

    const inRust = switchScenario(state, "cli-rust");
    expect(isPresetCustomized(inRust)).toBe(false);
    expect(getEffectivePreset(inRust).techStack).toBe(
      getScenarioTemplate("cli-rust").defaultPreset.techStack
    );

    const backToWeb = switchScenario(inRust, "web");
    expect(isPresetCustomized(backToWeb)).toBe(true);
    expect(getEffectivePreset(backToWeb).techStack).toBe("- 自定义前端栈：React + Vite");

    const reset = resetScenarioPreset(backToWeb);
    expect(isPresetCustomized(reset)).toBe(false);
    expect(getEffectivePreset(reset).techStack).toBe(
      getScenarioTemplate("web").defaultPreset.techStack
    );
  });
});

describe("Clear draft, placeholders, and restore examples", () => {
  it("renders [待填写：...] placeholders and counts all 8 missing fields after clearing", () => {
    let state = createInitialState("web");
    expect(generateBrief(state).missingCount).toBe(0);

    state = clearDraft(state);
    const result = generateBrief(state);

    expect(result.missingCount).toBe(8);
    expect(result.missingFields).toEqual([
      "projectName",
      "summary",
      "audience",
      "painPoint",
      "features",
      "nonGoals",
      "appearance",
      "acceptance"
    ]);
    expect(result.markdown).toContain("# 项目需求：[待填写：项目名称]");
    expect(result.markdown).toContain("1. [待填写：第一版必须有的功能（至少 1 条）]");
    expect(result.markdown).toContain("[待填写：怎么算做完（验收标准）]");
  });

  it("keeps cleared fields blank across scenario switch until restoreExamples is called", () => {
    let state = clearDraft(createInitialState("web"));
    state = switchScenario(state, "cli-ts");

    const clearedCli = generateBrief(state);
    expect(clearedCli.missingCount).toBe(8);
    expect(clearedCli.markdown).toContain("# 项目需求：[待填写：项目名称与命令名]");

    const restored = restoreExamples(state);
    const restoredResult = generateBrief(restored);
    expect(restoredResult.missingCount).toBe(0);
    expect(restored.draft.projectName).toBe(
      getScenarioTemplate("cli-ts").exampleDraft.projectName
    );
  });
});

describe("Feature list bounds and Skill Packs", () => {
  it("enforces 1 to 3 features", () => {
    let state = createInitialState("general");
    expect(state.draft.features).toHaveLength(3);

    // Adding beyond 3 is a no-op
    state = addFeatureItem(state);
    expect(state.draft.features).toHaveLength(3);

    // Removing down to 1 works, removing the last clears it instead of emptying array
    state = removeFeatureItem(state, 2);
    state = removeFeatureItem(state, 1);
    expect(state.draft.features).toHaveLength(1);

    state = removeFeatureItem(state, 0);
    expect(state.draft.features).toEqual([""]);

    state = addFeatureItem(state);
    expect(state.draft.features).toHaveLength(2);
  });

  it("appends selected Skill Packs at the end of the generated Markdown", () => {
    let state = createInitialState("web");
    expect(generateBrief(state).markdown).not.toContain("## 推荐搭配的开源 Skills（可选）");

    state = toggleSkillPack(state, "mattpocock-skills");
    state = toggleSkillPack(state, "ego-browser");

    const md = generateBrief(state).markdown;
    expect(md).toContain("## 推荐搭配的开源 Skills（可选）");
    expect(md).toContain("**mattpocock/skills**");
    expect(md).toContain("https://github.com/mattpocock/skills");
    expect(md).toContain("**ego-browser**");
    expect(md).toContain("https://lite.ego.app/");

    // Deselecting all removes the section again
    state = toggleSkillPack(state, "mattpocock-skills");
    state = toggleSkillPack(state, "ego-browser");
    expect(generateBrief(state).markdown).not.toContain("## 推荐搭配的开源 Skills（可选）");
  });
});

describe("Filename generation and localStorage persistence", () => {
  it("builds predictable download filenames", () => {
    expect(buildDownloadFilename("My Project", "web")).toBe("my-project-brief.md");
    expect(buildDownloadFilename("配置同步助手 / 命令名：mytool", "cli-ts")).toBe(
      "mytool-brief.md"
    );
    expect(buildDownloadFilename("我的日常数据看板", "web")).toBe(
      "我的日常数据看板-brief.md"
    );
    expect(buildDownloadFilename("   ", "desktop")).toBe("desktop-brief.md");
  });

  it("persists and safely restores state from localStorage", () => {
    const store = new Map<string, string>();
    const originalWindow = globalThis.window;

    Object.defineProperty(globalThis, "window", {
      configurable: true,
      value: {
        localStorage: {
          getItem: (k: string) => store.get(k) ?? null,
          setItem: (k: string, v: string) => {
            store.set(k, v);
          }
        }
      }
    });

    try {
      let state = createInitialState("cli-rust");
      state = updateDraftField(state, "projectName", "fastindex");
      state = toggleSkillPack(state, "mattpocock-skills");

      saveBriefState(state);
      const loaded = loadBriefState();
      expect(loaded.scenarioId).toBe("cli-rust");
      expect(loaded.draft.projectName).toBe("fastindex");
      expect(loaded.dirtyFields.projectName).toBe(true);
      expect(loaded.selectedSkillIds).toEqual(["mattpocock-skills"]);

      // Corrupted JSON falls back cleanly to initial state
      store.set(BRIEF_STORAGE_KEY, "{broken json");
      const fallback = loadBriefState();
      expect(fallback.scenarioId).toBe("web");
    } finally {
      Object.defineProperty(globalThis, "window", {
        configurable: true,
        value: originalWindow
      });
    }
  });
});
