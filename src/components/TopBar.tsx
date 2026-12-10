import { ArrowLeft, Moon, Sun } from "lucide-react";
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
        borderColor: "var(--line)",
        backgroundColor: "var(--bg)"
      }}
    >
      <div className="mx-auto flex max-w-[1160px] items-center justify-between gap-4 px-5 py-3.5 sm:px-8">
        <a
          href="./"
          className="text-[15px] font-medium tracking-[-0.01em]"
          style={{ color: "var(--ink)" }}
        >
          Brief
        </a>

        <div className="flex items-center gap-4">
          <a
            href="https://vintlin.com/"
            className="inline-flex items-center gap-1.5 text-[13px] transition-colors hover:opacity-100"
            style={{ color: "var(--muted)" }}
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>vintlin.com</span>
          </a>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === "dark" ? "切换到浅色主题" : "切换到深色主题"}
            title={theme === "dark" ? "切换到浅色主题" : "切换到深色主题"}
            className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md border transition-colors"
            style={{
              borderColor: "var(--line)",
              backgroundColor: "transparent",
              color: "var(--muted)"
            }}
          >
            {theme === "dark" ? (
              <Sun className="h-3.5 w-3.5" />
            ) : (
              <Moon className="h-3.5 w-3.5" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
