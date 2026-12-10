import { useEffect, useMemo, useRef, useState } from "react";
import { BlueprintPanel } from "./components/BlueprintPanel";
import { DraftForm } from "./components/DraftForm";
import { MobileFloatingBar } from "./components/MobileFloatingBar";
import { TopBar } from "./components/TopBar";
import { getScenarioTemplate } from "./data/scenarios";
import {
  addFeatureItem,
  buildDownloadFilename,
  clearDraft,
  countFilledFeatures,
  generateBrief,
  removeFeatureItem,
  restoreExamples,
  switchScenario,
  updateDraftField,
  updateFeatureItem
} from "./lib/brief";
import {
  loadBriefState,
  loadTheme,
  saveBriefState,
  saveTheme
} from "./lib/storage";
import type {
  BlueprintRegion,
  BriefState,
  DraftFieldKey,
  ScenarioId,
  ThemeMode
} from "./types/brief";

const REGION_TARGET_ID: Record<BlueprintRegion, string> = {
  morphology: "scenario-group",
  identity: "field-projectName",
  context: "field-audience",
  features: "field-feature-0",
  guardrail: "field-nonGoals",
  shell: "field-appearance",
  acceptance: "field-acceptance"
};

export function App() {
  const [state, setState] = useState<BriefState>(() => loadBriefState());
  const [theme, setTheme] = useState<ThemeMode>(() => loadTheme());
  const [focusedRegion, setFocusedRegion] = useState<BlueprintRegion | null>(null);
  const [copied, setCopied] = useState(false);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    saveBriefState(state);
  }, [state]);

  useEffect(() => {
    saveTheme(theme);
  }, [theme]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const generated = useMemo(() => generateBrief(state), [state]);
  const activeTemplate = useMemo(
    () => getScenarioTemplate(state.scenarioId),
    [state.scenarioId]
  );
  const filledFeatures = useMemo(
    () => countFilledFeatures(state.draft.features),
    [state.draft.features]
  );

  const handleToggleTheme = () => {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  };

  const handleSelectScenario = (id: ScenarioId) => {
    setState((prev) => switchScenario(prev, id));
  };

  const handleUpdateField = <K extends Exclude<DraftFieldKey, "features">>(
    key: K,
    value: string
  ) => {
    setState((prev) => updateDraftField(prev, key, value));
  };

  const handleUpdateFeature = (index: number, value: string) => {
    setState((prev) => updateFeatureItem(prev, index, value));
  };

  const handleAddFeature = () => {
    setState((prev) => addFeatureItem(prev));
  };

  const handleRemoveFeature = (index: number) => {
    setState((prev) => removeFeatureItem(prev, index));
  };

  const handleRestoreExamples = () => {
    setState((prev) => restoreExamples(prev));
  };

  const handleClearDraft = () => {
    setState((prev) => clearDraft(prev));
  };

  const handleSelectBlueprintRegion = (region: BlueprintRegion) => {
    setFocusedRegion(region);
    const targetId = REGION_TARGET_ID[region];
    const el = document.getElementById(targetId);
    if (!el) return;
    el.scrollIntoView({ behavior: "smooth", block: "center" });
    if (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement) {
      el.focus({ preventScroll: true });
    }
  };

  const markCopied = () => {
    setCopied(true);
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => {
      setCopied(false);
    }, 2000);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(generated.markdown);
      markCopied();
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = generated.markdown;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
      markCopied();
    }
  };

  const handleDownload = () => {
    const filename = buildDownloadFilename(state.draft.projectName, state.scenarioId);
    const blob = new Blob([generated.markdown], {
      type: "text/markdown;charset=utf-8"
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex min-h-screen flex-col pb-16 lg:pb-0">
      <TopBar theme={theme} onToggleTheme={handleToggleTheme} />

      <main className="mx-auto w-full max-w-[1160px] flex-1 px-5 py-7 sm:px-8 sm:py-10">
        <div className="mb-7 max-w-[39rem]">
          <p
            className="font-mono-label m-0 mb-1.5 text-[12px] tracking-[0.02em]"
            style={{ color: "var(--muted)" }}
          >
            AI 需求提示词生成器
          </p>
          <p className="m-0 text-[15px]" style={{ color: "var(--body)" }}>
            用大白话回答下面 9 个问题，直接复制发给 Coding Agent，配套技术选型与约束会自动附带。
          </p>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)] lg:items-start">
          <DraftForm
            scenarioId={state.scenarioId}
            draft={state.draft}
            focusedRegion={focusedRegion}
            onSelectScenario={handleSelectScenario}
            onUpdateField={handleUpdateField}
            onUpdateFeature={handleUpdateFeature}
            onAddFeature={handleAddFeature}
            onRemoveFeature={handleRemoveFeature}
            onRegionFocus={setFocusedRegion}
            onRegionBlur={() => setFocusedRegion(null)}
          />

          <BlueprintPanel
            scenarioId={state.scenarioId}
            activeRegion={focusedRegion}
            filledFeatures={filledFeatures}
            missingCount={generated.missingCount}
            copied={copied}
            onSelectRegion={handleSelectBlueprintRegion}
            onCopy={handleCopy}
            onDownload={handleDownload}
            onRestoreExamples={handleRestoreExamples}
            onClearDraft={handleClearDraft}
          />
        </div>
      </main>

      <footer className="border-t py-5" style={{ borderColor: "var(--line)" }}>
        <div className="mx-auto flex max-w-[1160px] flex-wrap items-center justify-between gap-3 px-5 text-[12.5px] sm:px-8">
          <span className="font-mono-label" style={{ color: "var(--muted)" }}>
            仅保存在本机浏览器 · 不上传服务器
          </span>
          <div className="flex items-center gap-4" style={{ color: "var(--muted)" }}>
            <a
              href="https://vintlin.com/posts/agent-starter-prompt-templates/"
              className="ds-link text-[12.5px]"
            >
              配套博文
            </a>
            <a
              href="https://github.com/VintLin/brief"
              target="_blank"
              rel="noopener noreferrer"
              className="ds-link text-[12.5px]"
            >
              GitHub
            </a>
          </div>
        </div>
      </footer>

      <MobileFloatingBar
        scenarioLabel={activeTemplate.shortLabel}
        missingCount={generated.missingCount}
        copied={copied}
        onCopy={handleCopy}
      />
    </div>
  );
}

export default App;
