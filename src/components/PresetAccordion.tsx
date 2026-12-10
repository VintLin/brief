import { useState } from "react";
import { ChevronDown, ChevronRight, RotateCcw, Settings2 } from "lucide-react";
import type { PresetFieldKey, PresetFields } from "../types/brief";

interface PresetAccordionProps {
  scenarioLabel: string;
  preset: PresetFields;
  isCustomized: boolean;
  onUpdatePreset: (key: PresetFieldKey, value: string) => void;
  onResetPreset: () => void;
}

const PRESET_LABELS: Array<{
  key: PresetFieldKey;
  title: string;
  rows: number;
}> = [
  { key: "communicationStyle", title: "背景与沟通方式", rows: 3 },
  { key: "dataStorage", title: "数据保存方式", rows: 4 },
  { key: "techStack", title: "技术栈与组件库", rows: 7 },
  { key: "workingPrinciples", title: "做事方式", rows: 6 }
];

export function PresetAccordion({
  scenarioLabel,
  preset,
  isCustomized,
  onUpdatePreset,
  onResetPreset
}: PresetAccordionProps) {
  const [expanded, setExpanded] = useState(false);

  return (
    <section
      className="rounded-2xl border"
      style={{
        borderColor: "var(--border-subtle)",
        backgroundColor: "var(--bg-card)"
      }}
    >
      <button
        type="button"
        aria-expanded={expanded}
        onClick={() => setExpanded((prev) => !prev)}
        className="flex w-full cursor-pointer items-center justify-between gap-3 p-4 text-left"
      >
        <div className="flex min-w-0 items-center gap-2.5">
          <div
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl"
            style={{
              backgroundColor: "var(--bg-subtle)",
              color: "var(--text-secondary)"
            }}
          >
            <Settings2 className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-medium">工程预设（Preset）</span>
              <span
                className="rounded-md px-1.5 py-0.5 text-[11px] font-medium"
                style={{
                  backgroundColor: isCustomized
                    ? "var(--accent-soft)"
                    : "var(--bg-subtle)",
                  color: isCustomized ? "var(--accent)" : "var(--text-secondary)"
                }}
              >
                {isCustomized ? "已自定义" : "默认已生效 · 可展开微调"}
              </span>
            </div>
            <p className="truncate text-xs" style={{ color: "var(--text-muted)" }}>
              当前场景：{scenarioLabel}（含沟通方式、存储、技术栈与做事方式）
            </p>
          </div>
        </div>

        <span style={{ color: "var(--text-muted)" }}>
          {expanded ? (
            <ChevronDown className="h-4 w-4" />
          ) : (
            <ChevronRight className="h-4 w-4" />
          )}
        </span>
      </button>

      {expanded && (
        <div
          className="space-y-4 border-t p-4"
          style={{ borderColor: "var(--border-subtle)" }}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
              不懂技术可以保持默认，直接复制右侧说明书发给 AI 即可。
            </p>
            <button
              type="button"
              disabled={!isCustomized}
              onClick={onResetPreset}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border px-2.5 py-1 text-xs font-medium transition-opacity disabled:cursor-not-allowed disabled:opacity-45"
              style={{
                borderColor: "var(--border-subtle)",
                backgroundColor: "var(--bg-page)",
                color: "var(--text-primary)"
              }}
            >
              <RotateCcw className="h-3 w-3" />
              <span>恢复本场景默认预设</span>
            </button>
          </div>

          {PRESET_LABELS.map((item) => (
            <div key={item.key}>
              <label
                htmlFor={`preset-${item.key}`}
                className="mb-1.5 block text-xs font-medium"
                style={{ color: "var(--text-secondary)" }}
              >
                {item.title}
              </label>
              <textarea
                id={`preset-${item.key}`}
                rows={item.rows}
                value={preset[item.key]}
                onChange={(e) => onUpdatePreset(item.key, e.target.value)}
                className="font-mono-code w-full resize-y rounded-xl border px-3 py-2 text-xs leading-relaxed outline-none focus:ring-2"
                style={{
                  borderColor: "var(--border-subtle)",
                  backgroundColor: "var(--bg-input)",
                  color: "var(--text-primary)"
                }}
              />
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
