import { useState } from "react";
import { Check, Copy, Download, RotateCcw, Trash2 } from "lucide-react";
import { getScenarioTemplate } from "../data/scenarios";
import { TOTAL_DRAFT_FIELDS } from "../lib/brief";
import { getRegionMeta } from "../lib/hairline-scenarios";
import type { BlueprintRegion, ScenarioId } from "../types/brief";
import { BlueprintFigure } from "./BlueprintFigure";

interface BlueprintPanelProps {
  scenarioId: ScenarioId;
  activeRegion: BlueprintRegion | null;
  filledFeatures: number;
  projectName: string;
  missingCount: number;
  copied: boolean;
  onSelectRegion: (region: BlueprintRegion) => void;
  onCopy: () => void;
  onDownload: () => void;
  onRestoreExamples: () => void;
  onClearDraft: () => void;
}

export function BlueprintPanel({
  scenarioId,
  activeRegion,
  filledFeatures,
  projectName,
  missingCount,
  copied,
  onSelectRegion,
  onCopy,
  onDownload,
  onRestoreExamples,
  onClearDraft
}: BlueprintPanelProps) {
  const [hoveredRegion, setHoveredRegion] = useState<BlueprintRegion | null>(null);

  const template = getScenarioTemplate(scenarioId);
  const effectiveRegion = hoveredRegion ?? activeRegion;
  const regionMeta = getRegionMeta(effectiveRegion, scenarioId, filledFeatures);
  const filledFields = TOTAL_DRAFT_FIELDS - missingCount;

  return (
    <aside className="space-y-3 lg:sticky lg:top-8">
      <div className="ds-frame p-4 sm:p-5">
        <div className="mb-1 flex items-center justify-between gap-2">
          <span
            className="font-mono-label text-[11.5px]"
            style={{ color: "var(--muted)" }}
          >
            {template.shortLabel} · {filledFields}/{TOTAL_DRAFT_FIELDS}
          </span>
          <span
            className="font-mono-label text-[11.5px] transition-colors"
            style={{ color: effectiveRegion ? "var(--ink)" : "var(--subtle)" }}
          >
            {effectiveRegion ? regionMeta.tag : "点击图元定位"}
          </span>
        </div>

        <BlueprintFigure
          scenarioId={scenarioId}
          activeRegion={effectiveRegion}
          filledFeatures={filledFeatures}
          projectName={projectName}
          ariaLabel={`${template.shortLabel}正视结构蓝图，${regionMeta.hint}`}
          onEnterRegion={(region) => setHoveredRegion(region)}
          onLeaveRegion={(region) =>
            setHoveredRegion((prev) => (prev === region ? null : prev))
          }
          onClearHover={() => setHoveredRegion(null)}
          onSelectRegion={onSelectRegion}
        />
      </div>

      <button
        type="button"
        onClick={onCopy}
        className="inline-flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-[var(--radius-md)] px-4 text-[14px] font-medium transition-opacity hover:opacity-90"
        style={{
          backgroundColor: "var(--ink)",
          color: "var(--bg)"
        }}
      >
        {copied ? (
          <>
            <Check className="h-4 w-4" />
            <span>已复制需求提示词</span>
          </>
        ) : (
          <>
            <Copy className="h-4 w-4" />
            <span>复制需求提示词</span>
          </>
        )}
      </button>

      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          onClick={onDownload}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-[var(--radius-sm)] border px-2.5 py-1 text-[12px] transition-colors"
          style={{
            borderColor: "var(--line)",
            color: "var(--body)"
          }}
        >
          <Download className="h-3.5 w-3.5" />
          <span>下载 .md</span>
        </button>

        <button
          type="button"
          onClick={onRestoreExamples}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-[var(--radius-sm)] px-2 py-1 text-[12px] transition-colors hover:underline"
          style={{ color: "var(--muted)" }}
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>恢复示例</span>
        </button>

        <button
          type="button"
          onClick={onClearDraft}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-[var(--radius-sm)] px-2 py-1 text-[12px] transition-colors hover:underline"
          style={{ color: "var(--muted)" }}
        >
          <Trash2 className="h-3.5 w-3.5" />
          <span>清空</span>
        </button>

        <span
          className="font-mono-label ml-auto text-[11.5px]"
          style={{ color: "var(--muted)" }}
        >
          仅存本地
        </span>
      </div>
    </aside>
  );
}
