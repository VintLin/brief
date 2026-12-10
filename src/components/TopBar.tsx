import { ArrowLeft, FileText, Moon, Sun } from "lucide-react";
import type { ThemeMode } from "../types/brief";

interface TopBarProps {
  theme: ThemeMode;
  onToggleTheme: () => void;
}

export function TopBar({ theme, onToggleTheme }: TopBarProps) {
  return (
    <header
      className="border-b"
      style={{
        borderColor: "var(--border-subtle)",
        backgroundColor: "var(--bg-card)"
      }}
    >
      <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
        <div className="flex items-center gap-3 min-w-0">
          <div
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl"
            style={{
              backgroundColor: "var(--accent)",
              color: "var(--accent-text)"
            }}
          >
            <FileText className="h-4.5 w-4.5" />
          </div>
          <div className="min-w-0">
            <div className="flex items-baseline gap-2">
              <span className="text-lg font-semibold tracking-tight">Brief</span>
              <span
                className="hidden text-xs sm:inline"
                style={{ color: "var(--text-muted)" }}
              >
                需求说明书生成器
              </span>
            </div>
            <p
              className="truncate text-xs"
              style={{ color: "var(--text-secondary)" }}
            >
              把大白话想法整理成 Coding Agent 一读就懂的结构化文档
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <a
            href="https://vintlin.com/"
            className="inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium transition-colors"
            style={{
              borderColor: "var(--border-subtle)",
              backgroundColor: "var(--bg-page)",
              color: "var(--text-secondary)"
            }}
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>vintlin.com</span>
          </a>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === "dark" ? "切换到浅色主题" : "切换到深色主题"}
            title={theme === "dark" ? "切换到浅色主题" : "切换到深色主题"}
            className="inline-flex h-8.5 w-8.5 cursor-pointer items-center justify-center rounded-xl border transition-colors"
            style={{
              borderColor: "var(--border-subtle)",
              backgroundColor: "var(--bg-page)",
              color: "var(--text-primary)"
            }}
          >
            {theme === "dark" ? (
              <Sun className="h-4 w-4" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
