import { Check, Copy } from "lucide-react";
import { TOTAL_DRAFT_FIELDS } from "../lib/brief";

interface MobileFloatingBarProps {
  scenarioLabel: string;
  missingCount: number;
  copied: boolean;
  onCopy: () => void;
}

export function MobileFloatingBar({
  scenarioLabel,
  missingCount,
  copied,
  onCopy
}: MobileFloatingBarProps) {
  const filledFields = TOTAL_DRAFT_FIELDS - missingCount;

  return (
    <div
      className="fixed inset-x-0 bottom-0 z-40 border-t px-5 py-2.5 lg:hidden"
      style={{
        borderColor: "var(--line)",
        backgroundColor: "rgb(var(--bg-rgb) / 0.94)"
      }}
    >
      <div className="mx-auto flex max-w-[1160px] items-center justify-between gap-3">
        <span
          className="font-mono-label truncate text-[12px]"
          style={{ color: "var(--muted)" }}
        >
          {scenarioLabel} ·{" "}
          {missingCount > 0
            ? `还有 ${missingCount} 项未填`
            : `${filledFields}/${TOTAL_DRAFT_FIELDS} 已填`}
        </span>

        <button
          type="button"
          onClick={onCopy}
          className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-[var(--radius-md)] px-3.5 py-2 text-[13px] font-medium transition-opacity"
          style={{
            backgroundColor: "var(--ink)",
            color: "var(--bg)"
          }}
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5" />
              <span>已复制</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" />
              <span>复制提示词</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
