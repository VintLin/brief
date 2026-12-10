import { Github, Moon, Sun } from "lucide-react";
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
      <div className="mx-auto flex max-w-[1080px] items-center justify-between gap-4 px-5 py-3.5 sm:px-8">
        <nav
          aria-label="站点导航"
          className="flex items-center gap-2 text-[14px] tracking-[-0.01em]"
        >
          <a
            href="https://vintlin.com/"
            className="text-[var(--muted)] transition-colors hover:text-[var(--ink)]"
          >
            vintlin.com
          </a>
          <span aria-hidden="true" style={{ color: "var(--subtle)" }}>
            /
          </span>
          <a
            href="./"
            className="font-medium tracking-[-0.01em]"
            style={{ color: "var(--ink)" }}
          >
            Brief
          </a>
        </nav>

        <div className="flex items-center gap-2">
          <a
            href="https://github.com/VintLin/brief"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="在 GitHub 查看 Brief"
            title="在 GitHub 查看 Brief"
            className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-[var(--line)] bg-transparent text-[var(--muted)] transition-colors hover:border-[var(--line-strong)] hover:text-[var(--ink)]"
          >
            <Github className="h-3.5 w-3.5" />
          </a>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === "dark" ? "切换到浅色主题" : "切换到深色主题"}
            title={theme === "dark" ? "切换到浅色主题" : "切换到深色主题"}
            className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md border border-[var(--line)] bg-transparent text-[var(--muted)] transition-colors hover:border-[var(--line-strong)] hover:text-[var(--ink)]"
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
