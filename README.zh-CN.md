<p align="right">
  <a href="./README.md">English</a> · <strong>简体中文</strong>
</p>

<p align="center">
  <img src="./assets/readme/hero.svg" width="100%" alt="Brief：纯静态、本地优先的 AI 需求提示词生成器">
</p>

<p align="center">
  <a href="https://vintlin.com/brief/"><img src="https://img.shields.io/badge/live-vintlin.com%2Fbrief-2563EB?style=flat-square" alt="线上体验"></a>
  <img src="https://img.shields.io/badge/React-19-0F172A?style=flat-square" alt="React 19">
  <img src="https://img.shields.io/badge/Vite-6-646CFF?style=flat-square" alt="Vite 6">
  <img src="https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=flat-square" alt="Tailwind CSS v4">
</p>

把大白话产品想法整理成 Claude Code、Codex、Cursor 等 Coding Agent 一读就懂的结构化需求提示词。

直接在线使用：**[vintlin.com/brief](https://vintlin.com/brief/)**（配套博文：[AI 开发提示词模版](https://vintlin.com/posts/agent-starter-prompt-templates/)）。

## 界面预览

<p align="center">
  <img src="./assets/readme/preview.png" width="100%" alt="Brief 界面预览：左侧 9 题大白话业务表单与右侧交互式正视 Hairline 蓝图">
</p>

## 核心功能

- **极简 9 题表单**：第 1 题用大白话选择产品类型（网页应用、桌面软件、命令行工具、还不确定），后 8 题聚焦目标、痛点、最多 3 条核心功能、边界与验收标准。
- **工程规范自动内置**：沟通方式、本地数据存储、推荐技术栈与组件库链接、做事方式等工程预设随产品类型自动拼入最终提示词，不在表单中堆砌复杂技术选项。
- **交互式正视 Hairline 蓝图**：右侧画布按产品形态实时绘制极简正视 1px 线框图（浏览器窗口 / 三栏桌面窗口 / 终端窗口 / 虚线草图），聚焦或悬停字段时联动高亮对应部位，并支持点击图元反向聚焦输入框。
- **智能切换与纯本地暂存**：切换产品类型时保留已编辑业务字段，未改动字段自动切换对应示例；所有草稿仅保存在本机浏览器 `localStorage`，支持一键复制提示词与下载 `.md`。

## 快速开始

```bash
npm install
npm run dev
```

类型检查、单元测试与生产构建：

```bash
npm run check
npm test
npm run build
```

部署到 GitHub Pages（`gh-pages` 分支）：

```bash
npm run deploy:pages
```

## 架构与文档

- **技术栈**：React 19、TypeScript 5.8、Vite 6、Tailwind CSS v4、Vitest 与 `lucide-react`。
- **隐私与部署边界**：纯静态前端运行，不向外部服务器上传任何草稿；保留 `base: "/brief/"` 以适配 GitHub Pages 子路径挂载。
- **项目文档**：[`AGENTS.md`](./AGENTS.md) · [`GLOSSARY.md`](./GLOSSARY.md) · [`docs/adr/0001-static-client-and-gh-pages-subpath.md`](./docs/adr/0001-static-client-and-gh-pages-subpath.md)。

## Star History

<a href="https://www.star-history.com/#VintLin/brief&Date">
 <picture>
   <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/svg?repos=VintLin/brief&type=Date&theme=dark" />
   <source media="(prefers-color-scheme: light)" srcset="https://api.star-history.com/svg?repos=VintLin/brief&type=Date" />
   <img alt="Star History Chart" src="https://api.star-history.com/svg?repos=VintLin/brief&type=Date" />
 </picture>
</a>

## 开源协议

当前为私有仓库；转为公开仓库后按对应协议文件执行。
