import { ExternalLink, Layers } from "lucide-react";
import { SKILL_PACKS } from "../data/skills";

interface SkillPackSelectorProps {
  selectedIds: string[];
  onToggle: (id: string) => void;
}

export function SkillPackSelector({
  selectedIds,
  onToggle
}: SkillPackSelectorProps) {
  return (
    <section
      className="rounded-2xl border p-4"
      style={{
        borderColor: "var(--border-subtle)",
        backgroundColor: "var(--bg-card)"
      }}
    >
      <div className="mb-3 flex items-start gap-2.5">
        <div
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl"
          style={{
            backgroundColor: "var(--bg-subtle)",
            color: "var(--text-secondary)"
          }}
        >
          <Layers className="h-4 w-4" />
        </div>
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-sm font-medium">
              可选：附加推荐开源 Skills（Skill Pack）
            </h2>
            {selectedIds.length > 0 && (
              <span
                className="rounded-md px-1.5 py-0.5 text-[11px] font-medium tabular-nums"
                style={{
                  backgroundColor: "var(--accent-soft)",
                  color: "var(--accent)"
                }}
              >
                已选 {selectedIds.length} 组
              </span>
            )}
          </div>
          <p className="mt-0.5 text-xs" style={{ color: "var(--text-muted)" }}>
            默认不勾选；勾选后会自动追加到右侧需求说明书末尾，方便 Claude Code、Codex、Cursor 按需搭配。
          </p>
        </div>
      </div>

      <div className="space-y-2">
        {SKILL_PACKS.map((skill) => {
          const checked = selectedIds.includes(skill.id);
          return (
            <label
              key={skill.id}
              className="flex cursor-pointer items-start gap-3 rounded-xl border p-3 transition-colors"
              style={{
                borderColor: checked ? "var(--accent)" : "var(--border-subtle)",
                backgroundColor: checked ? "var(--accent-soft)" : "var(--bg-input)"
              }}
            >
              <input
                type="checkbox"
                checked={checked}
                onChange={() => onToggle(skill.id)}
                className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer accent-current"
                style={{ color: "var(--accent)" }}
              />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono-code text-xs font-semibold">
                    {skill.name}
                  </span>
                  <a
                    href={skill.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="inline-flex items-center gap-1 text-[11px] font-medium underline-offset-2 hover:underline"
                    style={{ color: "var(--accent)" }}
                  >
                    <span>{skill.urlLabel}</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
                <p
                  className="mt-1 text-xs leading-relaxed"
                  style={{ color: "var(--text-secondary)" }}
                >
                  {skill.summary}
                </p>
              </div>
            </label>
          );
        })}
      </div>
    </section>
  );
}
