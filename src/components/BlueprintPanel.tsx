import { useEffect, useRef, useState } from "react";
import { Check, Copy, Download, RotateCcw, Trash2 } from "lucide-react";
import { SCENARIOS, getScenarioTemplate } from "../data/scenarios";
import { TOTAL_DRAFT_FIELDS } from "../lib/brief";
import {
  getRegionMeta,
  mountBlueprintFigure,
  type BlueprintFigureController
} from "../lib/hairline-scenarios";
import type { BlueprintRegion, ScenarioId } from "../types/brief";

interface BlueprintPanelProps {
  scenarioId: ScenarioId;
  activeRegion: BlueprintRegion | null;
  filledFeatures: number;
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
  missingCount,
  copied,
  onSelectRegion,
  onCopy,
  onDownload,
  onRestoreExamples,
  onClearDraft
}: BlueprintPanelProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const controllerRef = useRef<BlueprintFigureController | null>(null);
  const [hoveredRegion, setHoveredRegion] = useState<BlueprintRegion | null>(null);

  const onSelectRegionRef = useRef(onSelectRegion);
  onSelectRegionRef.current = onSelectRegion;

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const controller = mountBlueprintFigure(host, {
      scenarioId,
      activeRegion,
      filledFeatures,
      onHoverRegion: setHoveredRegion,
      onSelectRegion: (region) => onSelectRegionRef.current(region)
    });
    controllerRef.current = controller;

    return () => {
      controller.destroy();
      controllerRef.current = null;
    };
    // Mount once; updates flow through controller.update()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    controllerRef.current?.update({
      scenarioId,
      activeRegion,
      filledFeatures
    });
  }, [scenarioId, activeRegion, filledFeatures]);

  const template = getScenarioTemplate(scenarioId);
  const figIndex = String(SCENARIOS.findIndex((s) => s.id === scenarioId) + 1).padStart(2, "0");
  const effectiveRegion = hoveredRegion ?? activeRegion;
  const regionMeta = getRegionMeta(effectiveRegion, scenarioId, filledFeatures);

  const filledFields = TOTAL_DRAFT_FIELDS - missingCount;
  const statusText =
    missingCount === 0
      ? `${template.shortLabel} · ${filledFields}/${TOTAL_DRAFT_FIELDS} 已填 · 数据仅保存在本机浏览器`
      : `${template.shortLabel} · ${filledFields}/${TOTAL_DRAFT_FIELDS} 已填 · 还有 ${missingCount} 项未填 · 数据仅保存在本机浏览器`;

  return (
    <aside className="space-y-4 lg:sticky lg:top-8">
      {/* Hairline 等轴测结构图画布 */}
      <div className="ds-frame p-4 sm:p-5">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <span
            className="font-mono-label text-[11.5px] tracking-[0.02em]"
            style={{ color: "var(--muted)" }}
          >
            FIG. {figIndex} · {template.shortLabel}
          </span>
          <span
            className="font-mono-label text-[11.5px] tracking-[0.02em] transition-colors"
            style={{ color: effectiveRegion ? "var(--ink)" : "var(--muted)" }}
          >
            {regionMeta.tag}
          </span>
        </div>

        <div
          ref={hostRef}
          role="img"
          aria-label={`${template.shortLabel}等轴测结构图，${regionMeta.hint}`}
          className="mx-auto aspect-[420/308] w-full max-w-[460px] cursor-pointer select-none"
        />

        <div
          className="mt-2 flex items-center justify-between gap-2 border-t pt-2.5"
          style={{ borderColor: "var(--line)" }}
        >
          <span
            className="font-mono-label truncate text-[11.5px]"
            style={{ color: "var(--muted)" }}
          >
            {regionMeta.hint}
          </span>
          <span
            className="font-mono-label shrink-0 text-[11px]"
            style={{ color: "var(--subtle)" }}
          >
            1PX ISO
          </span>
        </div>
      </div>

      {/* 极简操作区 */}
      <div className="space-y-3">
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

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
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
          </div>
        </div>

        <p
          className="font-mono-label m-0 text-[11.5px] leading-relaxed"
          style={{ color: "var(--muted)" }}
        >
          {statusText}
        </p>
      </div>
    </aside>
  );
}
