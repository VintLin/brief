import { Check, Copy, Eye } from "lucide-react";

interface MobileFloatingBarProps {
  missingCount: number;
  copied: boolean;
  onJumpToPreview: () => void;
  onCopy: () => void;
}

export function MobileFloatingBar({
  missingCount,
  copied,
  onJumpToPreview,
  onCopy
}: MobileFloatingBarProps) {
  return (
    <div
      className="fixed inset-x-0 bottom-0 z-40 border-t px-4 py-2.5 backdrop-blur-md lg:hidden"
      style={{
        borderColor: "var(--border-subtle)",
        backgroundColor: "color-mix(in srgb, var(--bg-card) 92%, transparent)"
      }}
    >
      <div className="mx-auto flex max-w-xl items-center justify-between gap-2.5">
        <button
          type="button"
          onClick={onJumpToPreview}
          className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium"
          style={{
            borderColor: "var(--border-subtle)",
            backgroundColor: "var(--bg-page)",
            color: "var(--text-primary)"
          }}
        >
          <Eye className="h-3.5 w-3.5" />
          <span>
            预览{missingCount > 0 ? `（待填 ${missingCount} 项）` : "（已完整）"}
          </span>
        </button>

        <button
          type="button"
          onClick={onCopy}
          className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-medium"
          style={{
            backgroundColor: "var(--accent)",
            color: "var(--accent-text)"
          }}
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5" />
              <span>已复制说明书</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" />
              <span>一键复制</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
