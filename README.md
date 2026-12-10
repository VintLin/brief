<p align="right">
  <strong>English</strong> · <a href="./README.zh-CN.md">简体中文</a>
</p>

<p align="center">
  <img src="./assets/readme/hero.svg" width="100%" alt="Brief: single-card plain-language form, four front-elevation hairline blueprints, and one-click structured prompt export">
</p>

<p align="center">
  <a href="https://vintlin.com/brief/"><img src="https://img.shields.io/badge/live-vintlin.com%2Fbrief-2563EB?style=flat-square" alt="Live Demo"></a>
  <img src="https://img.shields.io/badge/React-19-0F172A?style=flat-square" alt="React 19">
  <img src="https://img.shields.io/badge/Vite-6-646CFF?style=flat-square" alt="Vite 6">
  <img src="https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=flat-square" alt="Tailwind CSS v4">
</p>

**Brief** turns plain-language product ideas into structured requirement prompts that Claude Code, Codex, and Cursor can act on right away. Try it live at **[vintlin.com/brief](https://vintlin.com/brief/)** (companion post: [AI Starter Prompt Templates](https://vintlin.com/posts/agent-starter-prompt-templates/)).

## Showcase

<p align="center">
  <a href="https://vintlin.com/brief/">
    <img src="./assets/readme/preview.png" width="100%" alt="Brief web app showing the single-card 9-question form alongside the interactive front-elevation hairline blueprint and prompt export actions">
  </a>
</p>

## Features

- **4 Product Shapes**: Start by picking Web App, Desktop App, CLI Tool, or Undecided—switching shapes keeps any fields you edited while refreshing untouched examples.
- **Single-Card 9-Question Form**: Answer 8 focused plain-language prompts (name, summary, audience, pain point, up to 3 core features, non-goals, look & feel, and acceptance criteria) inside one clean card.
- **Built-In Engineering Presets**: Communication style, local storage rules, recommended tech stacks with official links, and working conventions are automatically assembled into the prompt based on product shape.
- **Interactive Front-View Hairline Blueprint**: The live 1px schematic (browser window, 3-pane desktop app with offline dock, terminal, or dashed sketch) highlights the active section on focus or hover and jumps back to its field on click.
- **Strictly Local & One-Click Export**: Drafts stay in your browser's `localStorage` with zero external uploads—copy the complete Markdown prompt in one click or download it as a `.md` file.

## Quick Start

Install dependencies and start the local Vite dev server:

```bash
npm install
npm run dev
```

Run type checks, unit tests, production build, or deploy to GitHub Pages (`gh-pages` branch):

```bash
npm run check
npm test
npm run build
npm run deploy:pages
```

## Architecture & Docs

Brief is a static React + Vite app deployed to `https://vintlin.com/brief/` via GitHub Pages. All draft editing and Markdown assembly run strictly client-side.

- **Stack**: React 19, TypeScript 5.8, Vite 6, Tailwind CSS v4, Vitest, and `lucide-react`.
- **Privacy & Hosting Boundary**: Zero external draft uploads; `vite.config.ts` sets `base: "/brief/"` for GitHub Pages subpath hosting.
- **Documentation**: [`AGENTS.md`](./AGENTS.md) · [`GLOSSARY.md`](./GLOSSARY.md) · [`docs/adr/0001-static-client-and-gh-pages-subpath.md`](./docs/adr/0001-static-client-and-gh-pages-subpath.md).

## Star History

<a href="https://www.star-history.com/#VintLin/brief&Date">
 <picture>
   <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/svg?repos=VintLin/brief&type=Date&theme=dark" />
   <source media="(prefers-color-scheme: light)" srcset="https://api.star-history.com/svg?repos=VintLin/brief&type=Date" />
   <img alt="Star History Chart" src="https://api.star-history.com/svg?repos=VintLin/brief&type=Date" />
 </picture>
</a>

## License

Public repository — see repository settings and source notices for usage terms.
