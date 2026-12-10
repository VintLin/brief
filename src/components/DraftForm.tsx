import { Plus, Trash2 } from "lucide-react";
import { SCENARIOS, getScenarioTemplate } from "../data/scenarios";
import { MAX_FEATURES } from "../lib/brief";
import type {
  BlueprintRegion,
  DraftFieldKey,
  DraftFields,
  ScenarioId
} from "../types/brief";

interface DraftFormProps {
  scenarioId: ScenarioId;
  draft: DraftFields;
  focusedRegion: BlueprintRegion | null;
  onSelectScenario: (id: ScenarioId) => void;
  onUpdateField: <K extends Exclude<DraftFieldKey, "features">>(
    key: K,
    value: string
  ) => void;
  onUpdateFeature: (index: number, value: string) => void;
  onAddFeature: () => void;
  onRemoveFeature: (index: number) => void;
  onRegionFocus: (region: BlueprintRegion) => void;
  onRegionBlur: () => void;
}

interface TextFieldConfig {
  key: Exclude<DraftFieldKey, "features">;
  number: string;
  region: BlueprintRegion;
  label: string;
  placeholder: string;
  multiline?: boolean;
  rows?: number;
}

export function DraftForm({
  scenarioId,
  draft,
  focusedRegion,
  onSelectScenario,
  onUpdateField,
  onUpdateFeature,
  onAddFeature,
  onRemoveFeature,
  onRegionFocus,
  onRegionBlur
}: DraftFormProps) {
  const template = getScenarioTemplate(scenarioId);

  const topFields: TextFieldConfig[] = [
    {
      key: "projectName",
      number: "02",
      region: "identity",
      label: "项目叫什么",
      placeholder: template.isCli
        ? "起个直白名字并带上命令名，如：配置同步助手 / 命令名：mytool"
        : "给这个工具起个直白好记的名字"
    },
    {
      key: "summary",
      number: "03",
      region: "identity",
      label: "一句话介绍",
      placeholder: "说清它帮谁解决什么问题",
      multiline: true,
      rows: 2
    },
    {
      key: "audience",
      number: "04",
      region: "context",
      label: "给谁用",
      placeholder: "谁来用、在哪用（如：主要自己用，在电脑浏览器或终端打开）",
      multiline: true,
      rows: 2
    },
    {
      key: "painPoint",
      number: "05",
      region: "context",
      label: "现在的痛点",
      placeholder: "现在怎么凑合处理的，最烦哪一步",
      multiline: true,
      rows: 2
    }
  ];

  const bottomFields: TextFieldConfig[] = [
    {
      key: "nonGoals",
      number: "07",
      region: "guardrail",
      label: "第一版不要什么",
      placeholder: "提前划清边界，防止 AI 擅自加功能（如：不要登录、不要云同步）",
      multiline: true,
      rows: 2
    },
    {
      key: "appearance",
      number: "08",
      region: "shell",
      label: "长什么样",
      placeholder: template.isCli
        ? "输出格式、是否要方向键菜单或报错提示"
        : "喜欢的布局或风格（如：三栏布局、支持浅/深色切换）",
      multiline: true,
      rows: 2
    },
    {
      key: "acceptance",
      number: "09",
      region: "acceptance",
      label: "怎么算做完",
      placeholder: "写一个你能亲自走一遍的具体场景，跑通就算合格",
      multiline: true,
      rows: 2
    }
  ];

  const handleContainerBlur = (e: React.FocusEvent<HTMLElement>) => {
    const next = e.relatedTarget as Node | null;
    if (!next || !e.currentTarget.contains(next)) {
      onRegionBlur();
    }
  };

  const renderTextField = (field: TextFieldConfig) => {
    const value = draft[field.key];
    const isEmpty = value.trim().length === 0;
    const isRegionFocused = focusedRegion === field.region;

    return (
      <div
        key={field.key}
        className="border-t px-4 py-3.5 sm:px-5 sm:py-4"
        style={{ borderColor: "var(--line)" }}
      >
        <div className="mb-2 flex items-center justify-between gap-2">
          <label
            htmlFor={`field-${field.key}`}
            className="flex items-center gap-2 text-[13.5px] font-medium"
            style={{ color: "var(--ink)" }}
          >
            <span
              className="font-mono-label text-[12px] font-normal transition-colors"
              style={{ color: isRegionFocused ? "var(--ink)" : "var(--muted)" }}
            >
              {field.number}
            </span>
            <span>{field.label}</span>
          </label>
          {isEmpty && (
            <span
              className="font-mono-label text-[11px]"
              style={{ color: "var(--subtle)" }}
            >
              未填
            </span>
          )}
        </div>

        {field.multiline ? (
          <textarea
            id={`field-${field.key}`}
            rows={field.rows ?? 2}
            value={value}
            placeholder={field.placeholder}
            onFocus={() => onRegionFocus(field.region)}
            onChange={(e) => {
              onRegionFocus(field.region);
              onUpdateField(field.key, e.target.value);
            }}
            className="ds-input resize-y"
          />
        ) : (
          <input
            id={`field-${field.key}`}
            type="text"
            value={value}
            placeholder={field.placeholder}
            onFocus={() => onRegionFocus(field.region)}
            onChange={(e) => {
              onRegionFocus(field.region);
              onUpdateField(field.key, e.target.value);
            }}
            className="ds-input"
          />
        )}
      </div>
    );
  };

  const featuresEmpty = draft.features.every((f) => f.trim().length === 0);
  const featuresFocused = focusedRegion === "features";
  const morphologyFocused = focusedRegion === "morphology";

  return (
    <form
      onSubmit={(e) => e.preventDefault()}
      onBlur={handleContainerBlur}
      className="ds-frame"
    >
      {/* 01: 产品类型 */}
      <fieldset id="scenario-group" className="px-4 py-3.5 sm:px-5 sm:py-4">
        <legend className="sr-only">产品类型</legend>
        <div className="mb-2.5 flex items-center gap-2 text-[13.5px] font-medium" style={{ color: "var(--ink)" }}>
          <span
            className="font-mono-label text-[12px] font-normal transition-colors"
            style={{ color: morphologyFocused ? "var(--ink)" : "var(--muted)" }}
          >
            01
          </span>
          <span>产品类型</span>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {SCENARIOS.map((item) => {
            const selected = item.id === scenarioId;
            return (
              <label
                key={item.id}
                className="inline-flex cursor-pointer items-center rounded-[var(--radius-sm)] border px-2.5 py-1 text-[13px] transition-colors has-[:focus-visible]:ring-1 has-[:focus-visible]:ring-[var(--ink)]"
                style={{
                  borderColor: selected ? "var(--ink)" : "var(--line)",
                  backgroundColor: selected ? "var(--surface-subtle)" : "transparent",
                  color: selected ? "var(--ink)" : "var(--body)",
                  fontWeight: selected ? 500 : 400
                }}
              >
                <input
                  type="radio"
                  name="scenario-type"
                  value={item.id}
                  checked={selected}
                  onFocus={() => onRegionFocus("morphology")}
                  onChange={() => {
                    onRegionFocus("morphology");
                    onSelectScenario(item.id);
                  }}
                  className="sr-only"
                />
                <span>{item.shortLabel}</span>
              </label>
            );
          })}
        </div>
      </fieldset>

      {topFields.map(renderTextField)}

      {/* 06: 第一版核心功能 */}
      <div
        className="border-t px-4 py-3.5 sm:px-5 sm:py-4"
        style={{ borderColor: "var(--line)" }}
      >
        <div className="mb-2 flex items-center justify-between gap-2">
          <div
            className="flex items-center gap-2 text-[13.5px] font-medium"
            style={{ color: "var(--ink)" }}
          >
            <span
              className="font-mono-label text-[12px] font-normal transition-colors"
              style={{ color: featuresFocused ? "var(--ink)" : "var(--muted)" }}
            >
              06
            </span>
            <span>第一版核心功能</span>
          </div>
          {featuresEmpty && (
            <span
              className="font-mono-label text-[11px]"
              style={{ color: "var(--subtle)" }}
            >
              未填
            </span>
          )}
        </div>

        <div className="space-y-2">
          {draft.features.map((feature, index) => (
            <div key={index} className="flex items-center gap-2">
              <span
                className="font-mono-label w-4 shrink-0 text-center text-[12px]"
                style={{ color: "var(--muted)" }}
              >
                {index + 1}
              </span>
              <input
                id={`field-feature-${index}`}
                type="text"
                aria-label={`第一版核心功能 ${index + 1}`}
                value={feature}
                placeholder={
                  index === 0
                    ? "写清做什么、看到什么（1–3 条，越少越容易一次做对）"
                    : "继续补充一条核心功能"
                }
                onFocus={() => onRegionFocus("features")}
                onChange={(e) => {
                  onRegionFocus("features");
                  onUpdateFeature(index, e.target.value);
                }}
                className="ds-input min-w-0 flex-1 py-1.5"
              />
              <button
                type="button"
                onClick={() => {
                  onRegionFocus("features");
                  onRemoveFeature(index);
                }}
                title={draft.features.length <= 1 ? "清空本条" : "删除这条功能"}
                aria-label={draft.features.length <= 1 ? "清空本条" : `删除第 ${index + 1} 条功能`}
                className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-[var(--radius-sm)] transition-colors hover:bg-[var(--surface-subtle)]"
                style={{ color: "var(--muted)" }}
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>

        {draft.features.length < MAX_FEATURES && (
          <button
            type="button"
            onClick={() => {
              onRegionFocus("features");
              onAddFeature();
            }}
            className="mt-2 inline-flex cursor-pointer items-center gap-1.5 rounded-[var(--radius-sm)] border border-dashed px-2.5 py-1 text-[12px] transition-colors"
            style={{
              borderColor: "var(--line-strong)",
              color: "var(--body)"
            }}
          >
            <Plus className="h-3.5 w-3.5" />
            <span>
              添加一条 ({draft.features.length}/{MAX_FEATURES})
            </span>
          </button>
        )}
      </div>

      {bottomFields.map(renderTextField)}
    </form>
  );
}
