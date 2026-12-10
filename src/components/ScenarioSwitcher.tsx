import { Globe, Monitor, Sparkles, Terminal, Cpu } from "lucide-react";
import { SCENARIOS } from "../data/scenarios";
import type { ScenarioId } from "../types/brief";

interface ScenarioSwitcherProps {
  activeScenarioId: ScenarioId;
  onSelect: (id: ScenarioId) => void;
}

const SCENARIO_ICONS: Record<ScenarioId, typeof Globe> = {
  web: Globe,
  desktop: Monitor,
  "cli-ts": Terminal,
  "cli-rust": Cpu,
  general: Sparkles
};

export function ScenarioSwitcher({
  activeScenarioId,
  onSelect
}: ScenarioSwitcherProps) {
  const activeTemplate =
    SCENARIOS.find((item) => item.id === activeScenarioId) ?? SCENARIOS[0];

  return (
    <section
      aria-label="选择开发场景"
      className="border-b"
      style={{
        borderColor: "var(--border-subtle)",
        backgroundColor: "var(--bg-page)"
      }}
    >
      <div className="mx-auto max-w-[1440px] px-4 py-3.5 sm:px-6">
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="五大开发场景">
          {SCENARIOS.map((scenario) => {
            const Icon = SCENARIO_ICONS[scenario.id];
            const isActive = scenario.id === activeScenarioId;

            return (
              <button
                key={scenario.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => onSelect(scenario.id)}
                className="inline-flex cursor-pointer items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-medium transition-all sm:text-sm"
                style={{
                  borderColor: isActive ? "var(--accent)" : "var(--border-subtle)",
                  backgroundColor: isActive ? "var(--accent)" : "var(--bg-card)",
                  color: isActive ? "var(--accent-text)" : "var(--text-primary)"
                }}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" />
                <span>{scenario.shortLabel}</span>
              </button>
            );
          })}
        </div>

        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
          <p style={{ color: "var(--text-secondary)" }}>{activeTemplate.subtitle}</p>
          <span
            className="font-mono-code rounded-lg border px-2 py-0.5 text-[11px]"
            style={{
              borderColor: "var(--border-subtle)",
              backgroundColor: "var(--bg-card)",
              color: "var(--text-muted)"
            }}
          >
            {activeTemplate.stackBadge}
          </span>
        </div>
      </div>
    </section>
  );
}
