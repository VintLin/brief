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
  hint: string;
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
  const example = template.exampleDraft;

  const topFields: TextFieldConfig[] = [
    {
      key: "projectName",
      number: "02",
      region: "identity",
      label: "项目叫什么",
      hint: template.isCli
        ? "起个直白的名字，顺便带上命令行名字（例如：配置同步助手 / 命令名：mytool）"
        : "给这个小工具起个直白好记的名字"
    },
    {
      key: "summary",
      number: "03",
      region: "identity",
      label: "一句话说它是什么",
      hint: "说清它帮谁解决什么问题",
      multiline: true,
      rows: 2
    },
    {
      key: "audience",
      number: "04",
      region: "context",
      label: "给谁用、在哪用",
      hint: "比如：主要我自己用，平时在电脑浏览器或终端里打开",
      multiline: true,
      rows: 2
    },
    {
      key: "painPoint",
      number: "05",
      region: "context",
      label: "现在怎么凑合的（痛点）",
      hint: "以前没有它时怎么处理？现在最烦的是哪一步",
      multiline: true,
      rows: 2
    }
  ];

  const bottomFields: TextFieldConfig[] = [
    {
      key: "nonGoals",
      number: "07",
      region: "guardrail",
      label: "第一版明确不要什么",
      hint: "提前划清边界，防止 AI 擅自加上登录、云同步或复杂设置",
      multiline: true,
      rows: 2
    },
    {
      key: "appearance",
      number: "08",
      region: "shell",
      label: "长什么样 / 什么感觉",
      hint: template.isCli
        ? "平时输出什么样子、要不要交互菜单或报错提示"
        : "简单说喜欢的质感或布局，例如：干净的三栏布局、支持浅/深色切换",
      multiline: true,
      rows: 2
    },
    {
      key: "acceptance",
      number: "09",
      region: "acceptance",
      label: "怎么算做完（验收标准）",
      hint: "写一个你能亲自走一遍的具体场景，跑通就算合格",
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
        className="rounded-[var(--radius-lg)] border p-4 transition-colors"
        style={{
          borderColor: isRegionFocused ? "var(--line-strong)" : "var(--line)",
          backgroundColor: "var(--surface)"
        }}
      >
        <div className="mb-1 flex items-center justify-between gap-2">
          <label
            htmlFor={`field-${field.key}`}
            className="flex items-center gap-2 text-[14px] font-medium"
            style={{ color: "var(--ink)" }}
          >
            <span
              className="font-mono-label text-[12px] font-normal"
              style={{ color: "var(--muted)" }}
            >
              {field.number}
            </span>
            <span>{field.label}</span>
          </label>
          {isEmpty && (
            <span
              className="font-mono-label text-[11px]"
              style={{ color: "var(--muted)" }}
            >
              未填
            </span>
          )}
        </div>

        <p className="mb-2.5 text-[12.5px] leading-relaxed" style={{ color: "var(--muted)" }}>
          {field.hint}
        </p>

        {field.multiline ? (
          <textarea
            id={`field-${field.key}`}
            rows={field.rows ?? 2}
            value={value}
            placeholder={example[field.key]}
            onFocus={() => onRegionFocus(field.region)}
            onChange={(e) => {
              onRegionFocus(field.region);
              onUpdateField(field.key, e.target.value);
            }}
            className="w-full resize-y rounded-[var(--radius-md)] border px-3 py-2 text-[14px] leading-relaxed transition-colors focus:outline-none"
            style={{
              borderColor: "var(--line)",
              backgroundColor: "var(--bg)",
              color: "var(--ink)"
            }}
          />
        ) : (
          <input
            id={`field-${field.key}`}
            type="text"
            value={value}
            placeholder={example[field.key]}
            onFocus={() => onRegionFocus(field.region)}
            onChange={(e) => {
              onRegionFocus(field.region);
              onUpdateField(field.key, e.target.value);
            }}
            className="w-full rounded-[var(--radius-md)] border px-3 py-2 text-[14px] transition-colors focus:outline-none"
            style={{
              borderColor: "var(--line)",
              backgroundColor: "var(--bg)",
              color: "var(--ink)"
            }}
          />
        )}
      </div>
    );
  };

  const featuresEmpty = draft.features.every((f) => f.trim().length === 0);

  return (
    <form
      onSubmit={(e) => e.preventDefault()}
      onBlur={handleContainerBlur}
      className="space-y-3"
    >
      {/* 01: 产品类型单选列表 */}
      <fieldset
        id="scenario-group"
        className="rounded-[var(--radius-lg)] border p-4 transition-colors"
        style={{
          borderColor:
            focusedRegion === "morphology" ? "var(--line-strong)" : "var(--line)",
          backgroundColor: "var(--surface)"
        }}
      >
        <legend className="sr-only">你想做什么类型的产品？</legend>
        <div className="mb-1 flex items-center gap-2 text-[14px] font-medium" style={{ color: "var(--ink)" }}>
          <span
            className="font-mono-label text-[12px] font-normal"
            style={{ color: "var(--muted)" }}
          >
            01
          </span>
          <span>你想做什么类型的产品？</span>
        </div>
        <p className="mb-3 text-[12.5px] leading-relaxed" style={{ color: "var(--muted)" }}>
          选一个最接近的形态，配套技术方案会自动附进提示词里
        </p>

        <div
          className="overflow-hidden rounded-[var(--radius-md)] border"
          style={{ borderColor: "var(--line)" }}
        >
          {SCENARIOS.map((item) => {
            const selected = item.id === scenarioId;
            return (
              <label
                key={item.id}
                className="flex cursor-pointer items-center gap-3 border-b px-3.5 py-2.5 transition-colors last:border-b-0"
                style={{
                  backgroundColor: selected ? "var(--surface-subtle)" : "var(--bg)",
                  borderColor: "var(--line)"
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
                <span
                  aria-hidden="true"
                  className="flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-full border"
                  style={{
                    borderColor: selected ? "var(--ink)" : "var(--line-strong)"
                  }}
                >
                  {selected && (
                    <span
                      className="h-1.5 w-1.5 rounded-full"
                      style={{ backgroundColor: "var(--ink)" }}
                    />
                  )}
                </span>
                <span className="min-w-0 flex-1">
                  <span
                    className="block text-[13.5px] font-medium leading-snug"
                    style={{ color: selected ? "var(--ink)" : "var(--body)" }}
                  >
                    {item.shortLabel}
                  </span>
                  <span
                    className="block text-[12px] leading-snug"
                    style={{ color: "var(--muted)" }}
                  >
                    {item.plainDesc}
                  </span>
                </span>
              </label>
            );
          })}
        </div>
      </fieldset>

      {topFields.map(renderTextField)}

      {/* 06: 第一版必须有的功能（最多 3 条） */}
      <div
        className="rounded-[var(--radius-lg)] border p-4 transition-colors"
        style={{
          borderColor:
            focusedRegion === "features" ? "var(--line-strong)" : "var(--line)",
          backgroundColor: "var(--surface)"
        }}
      >
        <div className="mb-1 flex items-center justify-between gap-2">
          <div
            className="flex items-center gap-2 text-[14px] font-medium"
            style={{ color: "var(--ink)" }}
          >
            <span
              className="font-mono-label text-[12px] font-normal"
              style={{ color: "var(--muted)" }}
            >
              06
            </span>
            <span>第一版必须有的功能（最多 3 条）</span>
          </div>
          {featuresEmpty && (
            <span
              className="font-mono-label text-[11px]"
              style={{ color: "var(--muted)" }}
            >
              未填
            </span>
          )}
        </div>

        <p className="mb-3 text-[12.5px] leading-relaxed" style={{ color: "var(--muted)" }}>
          每条写清楚“做什么、看到什么”，越少越容易一次做对
        </p>

        <div className="space-y-2">
          {draft.features.map((feature, index) => (
            <div key={index} className="flex items-center gap-2">
              <span
                className="font-mono-label flex h-8 w-6 shrink-0 items-center justify-center text-[12px]"
                style={{ color: "var(--muted)" }}
              >
                {index + 1}
              </span>
              <input
                id={`field-feature-${index}`}
                type="text"
                aria-label={`第一版核心功能 ${index + 1}`}
                value={feature}
                placeholder={example.features[index] ?? "写清楚做什么、看到什么"}
                onFocus={() => onRegionFocus("features")}
                onChange={(e) => {
                  onRegionFocus("features");
                  onUpdateFeature(index, e.target.value);
                }}
                className="min-w-0 flex-1 rounded-[var(--radius-md)] border px-3 py-1.5 text-[14px] transition-colors focus:outline-none"
                style={{
                  borderColor: "var(--line)",
                  backgroundColor: "var(--bg)",
                  color: "var(--ink)"
                }}
              />
              <button
                type="button"
                onClick={() => {
                  onRegionFocus("features");
                  onRemoveFeature(index);
                }}
                title={draft.features.length <= 1 ? "清空本条" : "删除这条功能"}
                aria-label={draft.features.length <= 1 ? "清空本条" : `删除第 ${index + 1} 条功能`}
                className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-[var(--radius-md)] border transition-colors"
                style={{
                  borderColor: "var(--line)",
                  backgroundColor: "transparent",
                  color: "var(--muted)"
                }}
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
            className="mt-2.5 inline-flex cursor-pointer items-center gap-1.5 rounded-[var(--radius-md)] border border-dashed px-3 py-1.5 text-[12.5px] transition-colors"
            style={{
              borderColor: "var(--line-strong)",
              color: "var(--body)"
            }}
          >
            <Plus className="h-3.5 w-3.5" />
            <span>
              添加一条功能（{draft.features.length}/{MAX_FEATURES}）
            </span>
          </button>
        )}
      </div>

      {bottomFields.map(renderTextField)}
    </form>
  );
}
