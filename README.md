<p align="right">
  <strong>English</strong> · <a href="./README.zh-CN.md">简体中文</a>
</p>

<p align="center">
  <img src="./assets/readme/hero.svg" width="100%" alt="Brief: static local-first AI prompt and spec generator for coding agents">
</p>

<p align="center">
  <a href="https://vintlin.com/brief/"><img src="https://img.shields.io/badge/live-vintlin.com%2Fbrief-2563EB?style=flat-square" alt="Live Demo"></a>
  <img src="https://img.shields.io/badge/React-19-0F172A?style=flat-square" alt="React 19">
  <img src="https://img.shields.io/badge/Vite-6-646CFF?style=flat-square" alt="Vite 6">
  <img src="https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=flat-square" alt="Tailwind CSS v4">
</p>

Turn plain-language product ideas into structured requirement prompts that Claude Code, Codex, and Cursor can act on right away.

Try it live at **[vintlin.com/brief](https://vintlin.com/brief/)** (companion post: [AI Starter Prompt Templates](https://vintlin.com/posts/agent-starter-prompt-templates/)).

## Showcase

<p align="center">
  <img src="./assets/readme/preview.png" width="100%" alt="Brief web app showing the 9-question plain-language form alongside the interactive hairline blueprint and prompt export actions">
</p>

## Features

- **9-Question Plain-Language Form**: Start by choosing a product shape (web app, desktop app, CLI tool, or undecided), then fill in 8 focused prompts covering goals, pain points, up to 3 core features, boundaries, and acceptance criteria.
- **Built-In Engineering Defaults**: Communication style, local data storage, recommended stack and UI links, and working conventions are automatically assembled into the generated prompt based on product type—keeping technical clutter out of the form.
- **Interactive Hairline Blueprint**: The live front-elevation 1px schematic (browser window, 3-pane desktop app, terminal, or dashed sketch) highlights the matching region as you focus or hover fields, and lets you click any region to jump back to its input.
- **Smart Preset Switching & Local-Only Drafts**: Switching product types preserves your edited business fields while refreshing untouched examples. Drafts stay strictly in your browser's `localStorage`, with one-click copy and `.md` download.

## Quick Start

```bash
npm install
npm run dev
```

Verify types, tests, and production bundle:

```bash
npm run check
npm test
npm run build
```

Deploy to GitHub Pages (`gh-pages` branch):

```bash
npm run deploy:pages
```

## Architecture & Docs

- **Stack**: React 19, TypeScript 5.8, Vite 6, Tailwind CSS v4, Vitest, and `lucide-react`.
- **Privacy & Hosting Boundary**: Pure static client with zero external draft uploads; configured with `base: "/brief/"` for GitHub Pages subpath hosting.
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

Private repository — all rights reserved unless a license file is added upon public release.
