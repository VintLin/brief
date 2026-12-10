import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  Download,
  Eraser,
  RotateCcw
} from "lucide-react";

interface MarkdownPreviewProps {
  markdown: string;
  missingCount: number;
  copied: boolean;
  onCopy: () => void;
  onDownload: () => void;
  onRestoreExamples: () => void;
  onClearDraft: () => void;
}

export function MarkdownPreview({
  markdown,
  missingCount,
  copied,
  onCopy,
  onDownload,
  onRestoreExamples,
  onClearDraft
}: MarkdownPreviewProps) {
  const lines = markdown.split("\n");

  return (
    <aside
      id="preview-pane"
      className="flex flex-col overflow-hidden rounded-2xl border lg:sticky lg:top-6 lg:max-h-[calc(100vh-3rem)]"
      style={{
        borderColor: "var(--border-subtle)",
        backgroundColor: "var(--bg-card)"
      }}
    >
      {/* 预览头部状态与操作栏 */}
      <div
        className="flex flex-wrap items-center justify-between gap-2.5 border-b px-4 py-3"
        style={{ borderColor: "var(--border-subtle)" }}
      >
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm font-semibold">需求说明书（Markdown）</span>
          {missingCount > 0 ? (
            <span
              role="status"
              className="inline-flex items-center gap-1 rounded-lg border px-2 py-0.5 text-xs font-medium tabular-nums"
              style={{
                backgroundColor: "var(--warn-bg)",
                color: "var(--warn-text)",
                borderColor: "var(--warn-border)"
              }}
            >
              <AlertCircle className="h-3.5 w-3.5" />
              <span>还有 {missingCount} 项待填写</span>
            </span>
          ) : (
            <span
              role="status"
              className="inline-flex items-center gap-1 rounded-lg border px-2 py-0.5 text-xs font-medium"
              style={{
                backgroundColor: "var(--ok-bg)",
                color: "var(--ok-text)",
                borderColor: "var(--ok-border)"
              }}
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>内容完整 · 可直接发送</span>
            </span>
          )}
          <span
            className="font-mono-code tabular-nums text-[11px]"
            style={{ color: "var(--text-muted)" }}
          >
            {lines.length} 行
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={onRestoreExamples}
            className="inline-flex cursor-pointer items-center gap-1 rounded-xl border px-2.5 py-1.5 text-xs font-medium transition-colors"
            style={{
              borderColor: "var(--border-subtle)",
              backgroundColor: "var(--bg-page)",
              color: "var(--text-secondary)"
            }}
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>恢复示例</span>
          </button>

          <button
            type="button"
            onClick={onClearDraft}
            className="inline-flex cursor-pointer items-center gap-1 rounded-xl border px-2.5 py-1.5 text-xs font-medium transition-colors"
            style={{
              borderColor: "var(--border-subtle)",
              backgroundColor: "var(--bg-page)",
              color: "var(--text-secondary)"
            }}
          >
            <Eraser className="h-3.5 w-3.5" />
            <span>清空草稿</span>
          </button>

          <button
            type="button"
            onClick={onDownload}
            className="inline-flex cursor-pointer items-center gap-1 rounded-xl border px-2.5 py-1.5 text-xs font-medium transition-colors"
            style={{
              borderColor: "var(--border-subtle)",
              backgroundColor: "var(--bg-page)",
              color: "var(--text-primary)"
            }}
          >
            <Download className="h-3.5 w-3.5" />
            <span>下载 .md</span>
          </button>

          <button
            type="button"
            onClick={onCopy}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium transition-colors"
            style={{
              backgroundColor: "var(--accent)",
              color: "var(--accent-text)"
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
                <span>一键复制</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* 带行号等宽 Markdown 源码预览 */}
      <div
        className="font-mono-code flex-1 overflow-auto text-xs leading-6"
        style={{ backgroundColor: "var(--bg-code)" }}
      >
        <table className="w-full border-collapse">
          <tbody>
            {lines.map((line, index) => {
              const isHeading = /^#{1,3}\s/.test(line);
              const isMissing = line.includes("[待填写：");

              return (
                <tr
                  key={index}
                  style={{
                    backgroundColor: isMissing
                      ? "var(--line-missing-bg)"
                      : "transparent"
                  }}
                >
                  <td
                    className="tabular-nums w-11 select-none border-r px-2.5 py-0.5 text-right align-top"
                    style={{
                      borderColor: "var(--border-subtle)",
                      backgroundColor: "var(--bg-code-gutter)",
                      color: "var(--text-muted)"
                    }}
                  >
                    {index + 1}
                  </td>
                  <td
                    className="whitespace-pre-wrap break-words px-3.5 py-0.5 align-top"
                    style={{
                      color: isMissing
                        ? "var(--warn-text)"
                        : isHeading
                          ? "var(--heading-text)"
                          : "var(--text-primary)",
                      fontWeight: isHeading ? 600 : 400
                    }}
                  >
                    {line.length > 0 ? line : " "}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </aside>
  );
}
