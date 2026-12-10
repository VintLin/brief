import { Plus, Trash2 } from "lucide-react";
import { getScenarioTemplate } from "../data/scenarios";
import { MAX_FEATURES } from "../lib/brief";
import type { DraftFieldKey, DraftFields, ScenarioId } from "../types/brief";

interface DraftFormProps {
  scenarioId: ScenarioId;
  draft: DraftFields;
  dirtyFields: Partial<Record<DraftFieldKey, boolean>>;
  onUpdateField: <K extends Exclude<DraftFieldKey, "features">>(
    key: K,
    value: string
  ) => void;
  onUpdateFeature: (index: number, value: string) => void;
  onAddFeature: () => void;
  onRemoveFeature: (index: number) => void;
}

interface TextFieldConfig {
  key: Exclude<DraftFieldKey, "features">;
  number: string;
  label: string;
  hint: string;
  multiline?: boolean;
  rows?: number;
}

export function DraftForm({
  scenarioId,
  draft,
  dirtyFields,
  onUpdateField,
  onUpdateFeature,
  onAddFeature,
  onRemoveFeature
}: DraftFormProps) {
  const template = getScenarioTemplate(scenarioId);
  const example = template.exampleDraft;

  const topFields: TextFieldConfig[] = [
    {
      key: "projectName",
      number: "01",
      label: template.isCli ? "项目名称（建议附带命令名）" : "项目名称",
      hint: template.isCli
        ? "写清楚项目名与终端命令名，例如：配置同步助手 / 命令名：mytool"
        : "给这个小工具起个直白好记的名字"
    },
    {
      key: "summary",
      number: "02",
      label: "一句话说它是什么",
      hint: "说清它帮谁解决什么问题",
      multiline: true,
      rows: 2
    },
    {
      key: "audience",
      number: "03",
      label: "给谁用、在哪用",
      hint: "越具体越好，例如：主要我自己用，平时在电脑浏览器或终端打开",
      multiline: true,
      rows: 2
    },
    {
      key: "painPoint",
      number: "04",
      label: "现在的痛点",
      hint: "为什么要做它？现在遇到什么麻烦",
      multiline: true,
      rows: 2
    }
  ];

  const bottomFields: TextFieldConfig[] = [
    {
      key: "nonGoals",
      number: "06",
      label: "第一版明确不要",
      hint: "提前划清边界，避免 AI 擅自加登录、云同步或复杂后台",
      multiline: true,
      rows: 2
    },
    {
      key: "appearance",
      number: "07",
      label: template.isCli ? "输出风格与交互方式" : "长什么样 / 界面风格",
      hint: template.isCli
        ? "平时怎么输出、是否需要 --json 或交互式选择"
        : "给感觉或布局参考，例如 Bento 卡片、三栏布局、浅色/深色切换",
      multiline: true,
      rows: 2
    },
    {
      key: "acceptance",
      number: "08",
      label: "怎么算做完（验收标准）",
      hint: "写一个你能亲自点一遍或运行一遍的具体场景",
      multiline: true,
      rows: 2
    }
  ];

  const renderTextField = (field: TextFieldConfig) => {
    const value = draft[field.key];
    const isDirty = Boolean(dirtyFields[field.key]);
    const isEmpty = value.trim().length === 0;

    return (
      <div
        key={field.key}
        className="rounded-2xl border p-4 transition-colors"
        style={{
          borderColor: isEmpty ? "var(--warn-border)" : "var(--border-subtle)",
          backgroundColor: "var(--bg-card)"
        }}
      >
        <div className="mb-1.5 flex items-center justify-between gap-2">
          <label
            htmlFor={`field-${field.key}`}
            className="flex items-center gap-2 text-sm font-medium"
          >
            <span
              className="font-mono-code tabular-nums text-xs"
              style={{ color: "var(--text-muted)" }}
            >
              {field.number}
            </span>
            <span>{field.label}</span>
          </label>
          {isEmpty ? (
            <span
              className="rounded-md px-1.5 py-0.5 text-[11px] font-medium"
              style={{
                backgroundColor: "var(--warn-bg)",
                color: "var(--warn-text)"
              }}
            >
              待填写
            </span>
          ) : isDirty ? (
            <span
              className="rounded-md px-1.5 py-0.5 text-[11px]"
              style={{
                backgroundColor: "var(--accent-soft)",
                color: "var(--accent)"
              }}
            >
              已修改
            </span>
          ) : (
            <span className="text-[11px]" style={{ color: "var(--text-muted)" }}>
              示例态
            </span>
          )}
        </div>

        <p className="mb-2.5 text-xs" style={{ color: "var(--text-muted)" }}>
          {field.hint}
        </p>

        {field.multiline ? (
          <textarea
            id={`field-${field.key}`}
            rows={field.rows ?? 2}
            value={value}
            placeholder={example[field.key]}
            onChange={(e) => onUpdateField(field.key, e.target.value)}
            className="w-full resize-y rounded-xl border px-3 py-2 text-sm leading-relaxed outline-none transition-colors focus:ring-2"
            style={{
              borderColor: "var(--border-subtle)",
              backgroundColor: "var(--bg-input)",
              color: "var(--text-primary)"
            }}
          />
        ) : (
          <input
            id={`field-${field.key}`}
            type="text"
            value={value}
            placeholder={example[field.key]}
            onChange={(e) => onUpdateField(field.key, e.target.value)}
            className="w-full rounded-xl border px-3 py-2 text-sm outline-none transition-colors focus:ring-2"
            style={{
              borderColor: "var(--border-subtle)",
              backgroundColor: "var(--bg-input)",
              color: "var(--text-primary)"
            }}
          />
        )}
      </div>
    );
  };

  const featuresEmpty = draft.features.every((f) => f.trim().length === 0);

  return (
    <div className="space-y-3.5">
      {topFields.map(renderTextField)}

      {/* 05: 第一版必须有的功能（1~3 条结构化列表） */}
      <div
        className="rounded-2xl border p-4 transition-colors"
        style={{
          borderColor: featuresEmpty ? "var(--warn-border)" : "var(--border-subtle)",
          backgroundColor: "var(--bg-card)"
        }}
      >
        <div className="mb-1.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-sm font-medium">
            <span
              className="font-mono-code tabular-nums text-xs"
              style={{ color: "var(--text-muted)" }}
            >
              05
            </span>
            <span>第一版必须有的功能（3 条以内，越小越容易成）</span>
          </div>
          {featuresEmpty ? (
            <span
              className="rounded-md px-1.5 py-0.5 text-[11px] font-medium"
              style={{
                backgroundColor: "var(--warn-bg)",
                color: "var(--warn-text)"
              }}
            >
              待填写
            </span>
          ) : dirtyFields.features ? (
            <span
              className="rounded-md px-1.5 py-0.5 text-[11px]"
              style={{
                backgroundColor: "var(--accent-soft)",
                color: "var(--accent)"
              }}
            >
              已修改
            </span>
          ) : (
            <span className="text-[11px]" style={{ color: "var(--text-muted)" }}>
              示例态
            </span>
          )}
        </div>

        <p className="mb-3 text-xs" style={{ color: "var(--text-muted)" }}>
          每条写清楚“做什么、看到什么”（支持 1~3 条）
        </p>

        <div className="space-y-2">
          {draft.features.map((feature, index) => (
            <div key={index} className="flex items-center gap-2">
              <span
                className="font-mono-code tabular-nums flex h-8 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-medium"
                style={{
                  backgroundColor: "var(--bg-subtle)",
                  color: "var(--text-secondary)"
                }}
              >
                {index + 1}
              </span>
              <input
                type="text"
                aria-label={`第一版核心功能 ${index + 1}`}
                value={feature}
                placeholder={example.features[index] ?? "写清楚做什么、看到什么"}
                onChange={(e) => onUpdateFeature(index, e.target.value)}
                className="min-w-0 flex-1 rounded-xl border px-3 py-1.5 text-sm outline-none transition-colors focus:ring-2"
                style={{
                  borderColor: "var(--border-subtle)",
                  backgroundColor: "var(--bg-input)",
                  color: "var(--text-primary)"
                }}
              />
              <button
                type="button"
                onClick={() => onRemoveFeature(index)}
                title={draft.features.length <= 1 ? "清空本条" : "删除这条功能"}
                aria-label={draft.features.length <= 1 ? "清空本条" : `删除第 ${index + 1} 条功能`}
                className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border transition-colors"
                style={{
                  borderColor: "var(--border-subtle)",
                  backgroundColor: "var(--bg-page)",
                  color: "var(--text-muted)"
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
            onClick={onAddFeature}
            className="mt-2.5 inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-dashed px-3 py-1.5 text-xs font-medium transition-colors"
            style={{
              borderColor: "var(--border-strong)",
              color: "var(--text-secondary)"
            }}
          >
            <Plus className="h-3.5 w-3.5" />
            <span>添加一条功能（{draft.features.length}/{MAX_FEATURES}）</span>
          </button>
        )}
      </div>

      {bottomFields.map(renderTextField)}
    </div>
  );
}
