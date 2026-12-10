import { useEffect, useMemo, useRef, useState } from "react";
import { ShieldCheck } from "lucide-react";
import { DraftForm } from "./components/DraftForm";
import { MarkdownPreview } from "./components/MarkdownPreview";
import { MobileFloatingBar } from "./components/MobileFloatingBar";
import { PresetAccordion } from "./components/PresetAccordion";
import { ScenarioSwitcher } from "./components/ScenarioSwitcher";
import { SkillPackSelector } from "./components/SkillPackSelector";
import { TopBar } from "./components/TopBar";
import { getScenarioTemplate } from "./data/scenarios";
import {
  addFeatureItem,
  buildDownloadFilename,
  clearDraft,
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
} from "./lib/brief";
import {
  loadBriefState,
  loadTheme,
  saveBriefState,
  saveTheme
} from "./lib/storage";
import type {
  BriefState,
  DraftFieldKey,
  PresetFieldKey,
  ScenarioId,
  ThemeMode
} from "./types/brief";

export function App() {
  const [state, setState] = useState<BriefState>(() => loadBriefState());
  const [theme, setTheme] = useState<ThemeMode>(() => loadTheme());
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
  const effectivePreset = useMemo(() => getEffectivePreset(state), [state]);
  const presetCustomized = isPresetCustomized(state);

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

  const handleUpdatePreset = (key: PresetFieldKey, value: string) => {
    setState((prev) => updatePresetField(prev, key, value));
  };

  const handleResetPreset = () => {
    setState((prev) => resetScenarioPreset(prev));
  };

  const handleToggleSkill = (skillId: string) => {
    setState((prev) => toggleSkillPack(prev, skillId));
  };

  const handleRestoreExamples = () => {
    setState((prev) => restoreExamples(prev));
  };

  const handleClearDraft = () => {
    setState((prev) => clearDraft(prev));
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

  const handleJumpToPreview = () => {
    const target = document.getElementById("preview-pane");
    target?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="flex min-h-screen flex-col pb-16 lg:pb-0">
      <TopBar theme={theme} onToggleTheme={handleToggleTheme} />
      <ScenarioSwitcher
        activeScenarioId={state.scenarioId}
        onSelect={handleSelectScenario}
      />

      <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-6 sm:px-6">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.08fr)] lg:items-start">
          {/* 左侧：业务表单 + 工程预设折叠区 + 推荐开源 Skills */}
          <div className="space-y-4">
            <DraftForm
              scenarioId={state.scenarioId}
              draft={state.draft}
              dirtyFields={state.dirtyFields}
              onUpdateField={handleUpdateField}
              onUpdateFeature={handleUpdateFeature}
              onAddFeature={handleAddFeature}
              onRemoveFeature={handleRemoveFeature}
            />

            <PresetAccordion
              scenarioLabel={activeTemplate.shortLabel}
              preset={effectivePreset}
              isCustomized={presetCustomized}
              onUpdatePreset={handleUpdatePreset}
              onResetPreset={handleResetPreset}
            />

            <SkillPackSelector
              selectedIds={state.selectedSkillIds}
              onToggle={handleToggleSkill}
            />
          </div>

          {/* 右侧：带行号的实时 Markdown 需求说明书预览 */}
          <MarkdownPreview
            markdown={generated.markdown}
            missingCount={generated.missingCount}
            copied={copied}
            onCopy={handleCopy}
            onDownload={handleDownload}
            onRestoreExamples={handleRestoreExamples}
            onClearDraft={handleClearDraft}
          />
        </div>
      </main>

      <footer
        className="border-t py-4"
        style={{ borderColor: "var(--border-subtle)" }}
      >
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-4 text-xs sm:px-6">
          <div
            className="inline-flex items-center gap-1.5"
            style={{ color: "var(--text-secondary)" }}
          >
            <ShieldCheck className="h-4 w-4 shrink-0" style={{ color: "var(--accent)" }} />
            <span>你填的内容只存在这台设备的浏览器里，不会上传。</span>
          </div>
          <div className="flex items-center gap-3" style={{ color: "var(--text-muted)" }}>
            <a
              href="https://vintlin.com/posts/agent-starter-prompt-templates/"
              className="underline-offset-2 hover:underline"
            >
              阅读配套博文
            </a>
            <span>·</span>
            <a
              href="https://github.com/VintLin/brief"
              target="_blank"
              rel="noopener noreferrer"
              className="underline-offset-2 hover:underline"
            >
              GitHub
            </a>
          </div>
        </div>
      </footer>

      <MobileFloatingBar
        missingCount={generated.missingCount}
        copied={copied}
        onJumpToPreview={handleJumpToPreview}
        onCopy={handleCopy}
      />
    </div>
  );
}

export default App;
