import { describe, expect, it } from "vitest";
import { SCENARIOS, getScenarioTemplate } from "../src/data/scenarios";
import {
  addFeatureItem,
  buildDownloadFilename,
  clearDraft,
  countFilledFeatures,
  createInitialState,
  generateBrief,
  removeFeatureItem,
  restoreExamples,
  switchScenario,
  updateDraftField,
  updateFeatureItem
} from "../src/lib/brief";
import { getRegionMeta } from "../src/lib/hairline-scenarios";
import {
  BRIEF_STORAGE_KEY,
  loadBriefState,
  saveBriefState
} from "../src/lib/storage";

describe("Product types and built-in engineering presets", () => {
  it("provides all 5 plain-language product types", () => {
    expect(SCENARIOS.map((s) => s.id)).toEqual([
      "web",
      "desktop",
      "cli-ts",
      "cli-rust",
      "general"
    ]);
    expect(SCENARIOS.map((s) => s.shortLabel)).toEqual([
      "网页应用",
      "桌面软件",
      "命令行工具 · 交互式",
      "命令行工具 · 高性能单文件",
      "还不确定"
    ]);
  });

  it("embeds full engineering presets and links automatically in generated Markdown", () => {
    const webMd = generateBrief(createInitialState("web")).markdown;
    expect(webMd).toContain("https://coss.com/ui/docs");
    expect(webMd).toContain("https://github.com/honojs/hono");
    expect(webMd).toContain("## 背景与沟通方式");
    expect(webMd).toContain("## 数据保存方式");
    expect(webMd).toContain("## 技术栈与组件库");
    expect(webMd).toContain("## 做事方式");
    expect(webMd).toContain("AGENTS.md");

    const desktopMd = generateBrief(createInitialState("desktop")).markdown;
    expect(desktopMd).toContain("https://v2.tauri.app");
    expect(desktopMd).toContain("rusqlite");
    expect(desktopMd).toContain("Keychain");

    const cliTsMd = generateBrief(createInitialState("cli-ts")).markdown;
    expect(cliTsMd).toContain("Commander.js");
    expect(cliTsMd).toContain("https://github.com/vadimdemedes/ink");

    const cliRustMd = generateBrief(createInitialState("cli-rust")).markdown;
    expect(cliRustMd).toContain("https://github.com/clap-rs/clap");
    expect(cliRustMd).toContain("cargo clippy");

    const generalMd = generateBrief(createInitialState("general")).markdown;
    expect(generalMd).toContain("不指定固定框架");
  });
});

describe("Product type switching and dirty field preservation", () => {
  it("keeps user-modified business fields while updating unmodified example fields", () => {
    let state = createInitialState("web");
    state = updateDraftField(state, "projectName", "家庭账本助手");
    state = updateDraftField(state, "summary", "记录每月家庭收支的本地工具");
    state = updateFeatureItem(state, 0, "按月份查看支出统计图表");

    const switched = switchScenario(state, "desktop");

    expect(switched.scenarioId).toBe("desktop");
    expect(switched.draft.projectName).toBe("家庭账本助手");
    expect(switched.draft.summary).toBe("记录每月家庭收支的本地工具");
    expect(switched.draft.features[0]).toBe("按月份查看支出统计图表");

    const desktopExample = getScenarioTemplate("desktop").exampleDraft;
    expect(switched.draft.audience).toBe(desktopExample.audience);
    expect(switched.draft.painPoint).toBe(desktopExample.painPoint);
    expect(switched.draft.nonGoals).toBe(desktopExample.nonGoals);
    expect(switched.draft.appearance).toBe(desktopExample.appearance);
    expect(switched.draft.acceptance).toBe(desktopExample.acceptance);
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

describe("Feature list bounds and blueprint region metadata", () => {
  it("enforces 1 to 3 features and counts non-empty items", () => {
    let state = createInitialState("general");
    expect(state.draft.features).toHaveLength(3);
    expect(countFilledFeatures(state.draft.features)).toBe(3);

    state = addFeatureItem(state);
    expect(state.draft.features).toHaveLength(3);

    state = removeFeatureItem(state, 2);
    state = removeFeatureItem(state, 1);
    expect(state.draft.features).toHaveLength(1);
    expect(countFilledFeatures(state.draft.features)).toBe(1);

    state = removeFeatureItem(state, 0);
    expect(state.draft.features).toEqual([""]);
    expect(countFilledFeatures(state.draft.features)).toBe(0);

    state = addFeatureItem(state);
    expect(state.draft.features).toHaveLength(2);
  });

  it("maps form regions to concise blueprint labels", () => {
    expect(getRegionMeta("identity", "web", 3).tag).toBe("REGION / 顶栏与定位");
    expect(getRegionMeta("features", "web", 2).tag).toBe("REGION / 核心功能 · 2/3 项");
    expect(getRegionMeta("guardrail", "desktop", 3).tag).toBe("REGION / 范围边界");
    expect(getRegionMeta("shell", "cli-ts", 3).tag).toBe("REGION / 视觉壳层");
    expect(getRegionMeta("acceptance", "cli-rust", 3).tag).toBe("REGION / 验收闭环");
    expect(getRegionMeta(null, "general", 1).tag).toBe("MORPHOLOGY / 极简原型");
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

  it("persists and safely restores state from localStorage (ignoring legacy fields)", () => {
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

      saveBriefState(state);
      const loaded = loadBriefState();
      expect(loaded.scenarioId).toBe("cli-rust");
      expect(loaded.draft.projectName).toBe("fastindex");
      expect(loaded.dirtyFields.projectName).toBe(true);

      // Legacy v1 payloads with customPresets / selectedSkillIds still parse cleanly
      store.set(
        BRIEF_STORAGE_KEY,
        JSON.stringify({
          scenarioId: "desktop",
          draft: { projectName: "legacy-app" },
          dirtyFields: { projectName: true },
          customPresets: { desktop: { techStack: "old" } },
          selectedSkillIds: ["mattpocock-skills"]
        })
      );
      const legacyLoaded = loadBriefState();
      expect(legacyLoaded.scenarioId).toBe("desktop");
      expect(legacyLoaded.draft.projectName).toBe("legacy-app");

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
