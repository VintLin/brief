import type { ScenarioId, ScenarioTemplate } from "../types/brief";

export const SCENARIOS: ScenarioTemplate[] = [
  {
    id: "web",
    shortLabel: "网页端 · SPA / 控制台",
    title: "情况 1：网页端 · 交互型 SPA / 本地控制台",
    subtitle: "适合在浏览器里用的交互小工具、数据看板，或跑在本机的个人 Web 控制台。",
    stackBadge: "Vite + React 19 + coss ui + Motion + Hono",
    isCli: false,
    exampleDraft: {
      projectName: "我的日常数据看板",
      summary: "一个在电脑浏览器里打开的本地整理工具，用来查看数据和记录日常条目",
      audience: "主要我自己用，平时在电脑宽屏浏览器打开，偶尔也会把窗口缩窄看",
      painPoint: "平时信息散落在不同地方，找起来很麻烦，用现成软件又太重或担心数据传到云端",
      features: [
        "首页数据看板：打开就能看到最近录入的关键条目和统计摘要",
        "快速新增与编辑：点一下即可录入新条目，支持按标签或关键词实时筛选",
        "导入导出备份：一键把全部数据导出成 JSON 文件，也能随时导入恢复"
      ],
      nonGoals: "不要登录注册，不要云端同步，不要广告和复杂权限系统",
      appearance: "简洁干净的 Bento 大圆角卡片风格，支持浅色和深色切换，重点信息一眼能看到，数字等宽对齐",
      acceptance: "我打开网页新增 3 条记录，刷新浏览器后数据还在，搜关键词能立刻找到对应那条"
    },
    defaultPreset: {
      communicationStyle:
        "我不是专业程序员，请你作为全栈工程师，带我一步步把它做出来。全程用大白话沟通，不要直接丢一堆专业术语或英文报错让我猜；需要我做决定、装软件或填密钥时，先停下来给我选项。",
      dataStorage: [
        "- 界面偏好（如主题、筛选状态）保存在浏览器 `localStorage`；",
        "- 业务数据存在本地 JSON 文件或 SQLite 数据库里，刷新和重启都不丢；",
        "- 本地服务默认仅本机访问（`127.0.0.1`），如用到 API Key 只放 `.env` 并加入 `.gitignore`，不写死在代码里。"
      ].join("\n"),
      techStack: [
        "- **前端基础**：Vite（https://vite.dev / https://github.com/vitejs/vite）+ React 19（https://react.dev / https://github.com/facebook/react）+ TypeScript",
        "- **样式**：Tailwind CSS v4（`@tailwindcss/vite`，https://tailwindcss.com / https://github.com/tailwindlabs/tailwindcss），使用语义化 CSS 变量支持浅色/深色主题",
        "- **组件库**：coss ui（https://coss.com/ui/docs / https://github.com/cosscom/ui）+ Base UI（`@base-ui/react`，https://base-ui.com / https://github.com/mui/base-ui）+ `class-variance-authority` + `clsx` + `tailwind-merge`",
        "- **图标与动效**：",
        "  - Lucide React（https://lucide.dev / https://github.com/lucide-icons/lucide）",
        "  - Morphicons（状态切换形变图标，https://github.com/guillermolg00/morphicons）",
        "  - Motion（`motion/react`，https://motion.dev / https://github.com/motiondivision/motion）",
        "- **本地轻量后端（按需）**：Bun（https://bun.sh / https://github.com/oven-sh/bun）或 Node.js + Hono（https://hono.dev / https://github.com/honojs/hono）+ Zod（https://zod.dev / https://github.com/colinhacks/zod）"
      ].join("\n"),
      workingPrinciples: [
        "1. **先不要写代码**。先检查我这台电脑缺不缺 Node.js / Bun / Git（缺就给我可复制的安装命令），然后用 5–8 句大白话复述需求、列出目录结构和分步计划，等我确认再动手。",
        "2. 确认后再分步开发，每完成一步给我可直接复制的启动命令和浏览器访问地址。",
        "3. 自动初始化本地 Git 仓库方便随时回退，未经我同意不要 `git push` 或删文件。",
        "4. 做完后跑通类型检查、测试与构建，按上面的验收标准自检一遍再告诉我结果。",
        "5. 在项目根目录建 `AGENTS.md` 和 `DESIGN.md`，记下项目约定、设计规范和常用启动/检查命令，后续开工前先读它们。"
      ].join("\n")
    }
  },
  {
    id: "desktop",
    shortLabel: "桌面端 · 跨平台应用",
    title: "情况 2：桌面端 · 跨平台本地优先应用",
    subtitle: "适合做成安装包、双击就能离线运行的桌面软件（Mac/Win/Linux），安装包小、启动快。",
    stackBadge: "Tauri v2 + Rust + React 19 + coss ui",
    isCli: false,
    exampleDraft: {
      projectName: "离线知识卡片工作台",
      summary: "一个离线可用的跨平台桌面笔记与卡片工作台，支持快速记录、分类和全文搜索",
      audience: "主要我自己用，需要同时兼容 macOS 和 Windows 桌面端",
      painPoint: "网页工具断网打不开、响应慢，传统桌面软件又太占内存，或者担心数据存在别人服务器上",
      features: [
        "左侧分类栏 + 中间列表 + 右侧详情编辑",
        "本地中文全文搜索",
        "删除先进入回收站，支持一键恢复和导出备份"
      ],
      nonGoals: "不要云端账号与多端同步，不要插件市场，不要自定义皮肤编辑器",
      appearance: "界面干净、信息密度适中的三栏桌面布局，支持浅色/深色主题和常用键盘快捷键",
      acceptance: "新建 3 条带中文标题和正文的记录，彻底关掉软件重新打开后记录都在，在搜索框输入中文关键词能立刻搜出来"
    },
    defaultPreset: {
      communicationStyle:
        "我不是专业程序员，请你作为桌面应用工程师，带我一步步把它做出来。全程用大白话沟通；需要装环境、给权限或做决定时，先停下来给我明确的操作步骤。",
      dataStorage: [
        "- 全部业务数据存在本机 SQLite 数据库里（放到系统标准的应用数据目录，兼容 macOS / Windows / Linux），支持离线使用和导出备份；",
        "- 如用到 API Key 等敏感信息，优先使用操作系统原生凭据库（Keychain / Windows Credential Manager）保存，不写进明文文件。"
      ].join("\n"),
      techStack: [
        "- **桌面壳与后端核心**：Tauri v2（https://v2.tauri.app / https://github.com/tauri-apps/tauri）+ Rust（https://www.rust-lang.org）",
        "  - 数据库与异步：rusqlite（https://github.com/rusqlite/rusqlite）、Tokio（https://tokio.rs / https://github.com/tokio-rs/tokio）",
        "  - 本地开发桥接（按需）：Axum（https://github.com/tokio-rs/axum），支持用浏览器快速调试前端界面",
        "  - 前后端类型同步：ts-rs（https://github.com/Aleph-Alpha/ts-rs）",
        "  - 错误与凭据：thiserror（https://github.com/dtolnay/thiserror）、keyring（https://github.com/open-source-credentials/keyring-rs）",
        "- **前端界面**：Vite（https://vite.dev）+ React 19（https://react.dev）+ TypeScript + Tailwind CSS v4（https://tailwindcss.com）+ TanStack Query（https://tanstack.com/query）",
        "- **组件库**：",
        "  - coss ui（https://coss.com/ui/docs / https://github.com/cosscom/ui）+ Base UI（`@base-ui/react`，https://base-ui.com / https://github.com/mui/base-ui）+ `class-variance-authority` + `clsx` + `tailwind-merge`",
        "  - Lucide React（https://lucide.dev / https://github.com/lucide-icons/lucide）、Sonner Toast（https://github.com/emilkowalski/sonner）、Motion（https://motion.dev）"
      ].join("\n"),
      workingPrinciples: [
        "1. **先不要写代码**。先帮我检查本机是否已装好 Node.js、pnpm、Rust 和系统编译工具（缺就给可复制的安装命令），再用 5–8 句大白话复述需求、列出架构分工和分步计划，等我确认。",
        "2. 确认后先搭好 Rust 核心与数据库，再搭前端界面；前端通过统一服务层调用后端，同时支持浏览器快速预览与 Tauri 原生窗口运行。",
        "3. 处理中文等文本时注意 UTF-8 字符安全；自动初始化本地 Git 仓库，未经我同意不要 `git push`。",
        "4. 做完后跑通前后端类型检查、编译与测试，按验收标准自检一遍再告诉我怎么启动和试用。",
        "5. 在根目录创建 `AGENTS.md`、`CONTEXT.md` 和 `DESIGN.md`，方便后续迭代。"
      ].join("\n")
    }
  },
  {
    id: "cli-ts",
    shortLabel: "CLI 端 · TypeScript + TUI",
    title: "情况 3：CLI 端 · TypeScript 命令行 + 交互式 TUI",
    subtitle: "适合跨平台终端小工具、自动化批处理脚本，或带键盘上下选择界面的命令行工具。",
    stackBadge: "TypeScript + Commander + Ink + esbuild + Vitest",
    isCli: true,
    exampleDraft: {
      projectName: "配置同步助手 / 命令名：mytool",
      summary: "一个在终端里运行的批量整理与配置同步工具",
      audience: "我自己平时在 macOS / Windows 终端里用，后续也会让 Claude Code 或 Codex 自动调用它",
      painPoint: "手动反复改文件容易漏掉或改坏，想用一条命令稳妥处理",
      features: [
        "查询类命令：`mytool list` 查看当前项目/条目清单",
        "检查类命令：`mytool doctor` 检查配置有没有缺失或错误",
        "执行类命令：`mytool apply` 一键同步或应用修改"
      ],
      nonGoals: "不要远程服务器，不要账号登录，不要自动执行 `git push` 或不可逆删除",
      appearance: "平时输出整齐好读；需要多选时支持方向键上下勾选；报错时直接给出修复建议或下一步命令",
      acceptance: "运行 `mytool --help` 能看到清晰说明；运行 `mytool apply --dry-run` 只打印预览不改任何文件；真实运行后文件按预期更新"
    },
    defaultPreset: {
      communicationStyle:
        "我不太熟命令行工具的工程搭建，请你带我一步步做出来。全程用大白话说明每一步在做什么；每写完一个命令，直接给我一条能贴进终端试跑的示例命令。",
      dataStorage: [
        "- 配置和状态存在本地 JSON 文件里（放到系统标准的用户配置目录，兼容 macOS / Windows / Linux）；",
        "- 修改本地文件时先预览（支持 `--dry-run`），写入时避免写坏原文件。"
      ].join("\n"),
      techStack: [
        "- **运行时与构建**：Node.js（>= 22）+ TypeScript + tsx（https://github.com/privatenumber/tsx）+ esbuild（https://esbuild.github.io / https://github.com/evanw/esbuild）",
        "- **CLI 与终端界面**：",
        "  - 命令解析：Commander.js（https://github.com/tj/commander.js）",
        "  - 交互式终端界面（按需）：Ink（https://github.com/vadimdemedes/ink）+ React 19（https://react.dev）",
        "- **测试**：Vitest（https://vitest.dev / https://github.com/vitest-dev/vitest）",
        "- **Agent 友好约定**：核心命令支持 `--json` 机器可读输出与 `--dry-run` 预览，并附带一份 `SKILL.md` 说明如何调用。"
      ].join("\n"),
      workingPrinciples: [
        "1. **先不要写代码**。先检查本机 Node.js 版本（缺或版本低先给安装命令），再用 5–8 句大白话复述需求、列出子命令清单和分步计划，等我确认。",
        "2. 确认后按“核心逻辑 → 存储 → 命令行入口”分层实现，测试一律在临时目录跑，不污染我电脑的真实文件。",
        "3. 做完后跑通打包、单元测试和真实命令冒烟测试，按验收标准自检后再给我可直接复制试跑的命令。",
        "4. 在根目录创建 `AGENTS.md` 和 `README.md`，说明怎么安装、运行和测试。"
      ].join("\n")
    }
  },
  {
    id: "cli-rust",
    shortLabel: "CLI 端 · Rust / Agent-First",
    title: "情况 4：CLI 端 · Rust 高性能 / Agent-First 命令行",
    subtitle: "适合看重启动速度、单文件分发随处运行，或专门给 AI Agent 安全读写的命令行工具。",
    stackBadge: "Rust + clap + serde + rusqlite",
    isCli: true,
    exampleDraft: {
      projectName: "本地索引检索工具 / 命令名：fastindex",
      summary: "一个快速的本地文件/条目索引与检索命令行工具，我自己在终端能用，AI 也能安全调用它读写数据",
      audience: "给我在 macOS / Windows 终端使用，同时作为本地 AI Agent 的安全命令行入口",
      painPoint: "脚本工具启动慢、换台电脑还要配半天环境；而且 AI 自动操作数据时容易把数据写乱",
      features: [
        "查询类命令：`fastindex list` / `search <关键词>`，快速查询本地数据",
        "写入类命令：`fastindex add` / `update`，安全新增或修改数据",
        "自描述命令（建议保留）：`fastindex contract --json` 与 `fastindex skill`"
      ],
      nonGoals: "不要复杂全屏终端界面，不要网络同步，不要无确认的永久清空命令",
      appearance: "普通模式下输出整齐的纯文本列表；加上 `--json` 后输出干净的 JSON，不夹杂多余的提示文字",
      acceptance: "在终端依次运行“预览新增（--dry-run）→ 真正新增一条中文数据 → 搜索该中文关键词”，结果全部准确无报错"
    },
    defaultPreset: {
      communicationStyle:
        "我不太懂 Rust 语法和工程配置，请你作为系统工程师带我一步步做出来。全程用大白话沟通；本机缺 Rust 环境就先给安装命令；每完成一步给我一条能直接贴进终端跑的测试命令。",
      dataStorage: [
        "- 使用本地 SQLite 数据库或 JSON 文件存储（放到系统标准的用户数据目录，兼容 macOS / Windows / Linux）；",
        "- 写入类命令默认支持 `--dry-run` 预览，并做好并发与重复执行保护。"
      ].join("\n"),
      techStack: [
        "- **语言与核心库**：Rust（https://www.rust-lang.org）",
        "  - 参数解析：clap（https://github.com/clap-rs/clap）",
        "  - 序列化：serde + serde_json（https://serde.rs / https://github.com/serde-rs/serde）",
        "  - 错误处理：thiserror（https://github.com/dtolnay/thiserror）",
        "  - 本地存储（按需）：rusqlite（https://github.com/rusqlite/rusqlite）",
        "  - 异步运行时（按需）：Tokio（https://tokio.rs / https://github.com/tokio-rs/tokio）",
        "- **Agent 友好约定**：核心查询支持 `--json` 输出与结果裁剪（如 `--limit`），不同错误返回清晰退出码，处理中文时保证 UTF-8 字符安全。"
      ].join("\n"),
      workingPrinciples: [
        "1. **先不要写代码**。先检查本机有没有装 `rustc` 和 `cargo`（没装先给官方 `rustup` 安装命令），再用 5–8 句大白话复述需求、列出命令树和分步计划，等我确认。",
        "2. 确认后把核心逻辑与命令行入口分开写，测试一律使用临时目录，不污染本机真实数据。",
        "3. 做完后跑通 `cargo fmt --check`、`cargo clippy`、`cargo test` 与真实命令冒烟测试，按验收标准自检后再给我可直接复制试跑的示例命令。",
        "4. 在根目录创建 `AGENTS.md`、`README.md` 和 `skills/<cli>/SKILL.md`。"
      ].join("\n")
    }
  },
  {
    id: "general",
    shortLabel: "通用极简 · 不指定技术栈",
    title: "情况 5：通用极简 · 不指定技术栈",
    subtitle: "不提前绑定框架，让 AI 自动为你挑选最简单、最少依赖、零额外花钱的实现方案。",
    stackBadge: "自动选型 · 最简零成本方案",
    isCli: false,
    exampleDraft: {
      projectName: "个人灵感与待办整理器",
      summary: "一个帮我把零散想法快速记录、分类和整理成清单的轻量小工具",
      audience: "主要我自己日常使用，打开就能直接上手，不折腾复杂环境配置",
      painPoint: "现成软件功能太多太重，我只需要把核心的几件事顺手做完，数据只留在自己手里",
      features: [
        "打开就能快速新增和查看条目，不绕弯子",
        "支持按关键词或状态筛选，马上找到想要的那一条",
        "支持一键导出成文件备份，随时清空重来"
      ],
      nonGoals: "不要账号登录，不要云端服务器，不要多余的设置页面",
      appearance: "界面清爽简洁、重点突出，字体舒服易读，电脑和手机上都能顺手使用",
      acceptance: "我能直接打开使用，自己走完“新增一条内容 → 筛选找到它 → 导出保存”全过程，没有报错卡住"
    },
    defaultPreset: {
      communicationStyle:
        "我不是专业程序员，请你用最简单、最少依赖、不用额外花钱的方案，带我一步步把它做出来。全程用大白话沟通，不要丢一堆专业术语让我猜；需要我做决定时，直接给出你的推荐方案并说明理由。",
      dataStorage: [
        "- 优先采用最简单的本地存储（如浏览器 `localStorage` 或本机文件），刷新和重新打开不丢数据；",
        "- 不依赖云端数据库、账号系统或付费第三方服务。"
      ].join("\n"),
      techStack: [
        "- **技术选型原则**：不指定固定框架，请你自动选择最简单、零成本、开箱即用、维护门槛最低的方案（如单文件 HTML、轻量静态网页或最简本地脚本）；",
        "- **决策规则**：遇到方案分叉时，直接帮我选最简单、最少依赖、不用额外花钱的那个方案。"
      ].join("\n"),
      workingPrinciples: [
        "1. **先不要写代码**。先用 5–8 句大白话复述你理解的需求，给出最简方案和实现步骤，等我确认后再动手。",
        "2. 开发过程中尽量少引入外部依赖和复杂配置，确保我拿到就能直接打开或一条命令跑起来。",
        "3. 做完后对照上面的验收标准自己走一遍流程，再给我清晰的使用说明。"
      ].join("\n")
    }
  }
];

export const SCENARIO_MAP: Record<ScenarioId, ScenarioTemplate> = {
  web: SCENARIOS[0],
  desktop: SCENARIOS[1],
  "cli-ts": SCENARIOS[2],
  "cli-rust": SCENARIOS[3],
  general: SCENARIOS[4]
};

export function getScenarioTemplate(id: ScenarioId): ScenarioTemplate {
  return SCENARIO_MAP[id];
}
