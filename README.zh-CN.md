<p align="right">
  <a href="./README.md">English</a> · <strong>简体中文</strong>
</p>

<p align="center">
  <img src="./assets/readme/hero.svg" width="100%" alt="Brief：单卡极简 9 题表单、4 种正视 Hairline 蓝图与一键复制结构化需求提示词">
</p>

<p align="center">
  <a href="https://vintlin.com/brief/"><img src="https://img.shields.io/badge/live-vintlin.com%2Fbrief-2563EB?style=flat-square" alt="线上地址"></a>
  <img src="https://img.shields.io/badge/React-19-0F172A?style=flat-square" alt="React 19">
  <img src="https://img.shields.io/badge/Vite-6-646CFF?style=flat-square" alt="Vite 6">
  <img src="https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=flat-square" alt="Tailwind CSS v4">
</p>

**Brief** 把大白话产品想法整理成 Claude Code、Codex、Cursor 等 Coding Agent 一读就懂的结构化需求提示词。立即在线使用：**[vintlin.com/brief](https://vintlin.com/brief/)**（配套博文：[AI 开发提示词模版](https://vintlin.com/posts/agent-starter-prompt-templates/)）。

## 界面预览

<p align="center">
  <a href="https://vintlin.com/brief/">
    <img src="./assets/readme/preview.png" width="100%" alt="Brief 界面预览：左侧单卡 9 题大白话业务表单与右侧交互式正视 Hairline 蓝图及一键复制操作区">
  </a>
</p>

## 核心功能

- **四种产品形态**：第 1 题用大白话选择网页应用、桌面软件、命令行工具或还不确定；切换形态时保留已编辑业务字段，未改动字段自动切换对应示例。
- **单卡极简 9 题表单**：所有业务问题收敛在单张卡片中，覆盖项目名称、定位、使用人群、痛点、最多 3 条核心功能、范围边界、外观感受与验收标准。
- **内置工程预设**：沟通方式、本地数据存储、推荐技术栈与组件库官网/GitHub 链接、做事方式等工程约束随产品形态自动拼入最终提示词，不污染表单视野。
- **正视 Hairline 联动蓝图**：右侧实时绘制对应形态的正视 1px 线框图（浏览器窗口、带本地存储底座的三栏桌面窗口、终端窗口或虚线草图），聚焦或悬停字段时联动高亮对应部位，点击图元即可跳回对应输入框。
- **纯本地零上传与一键导出**：全部草稿仅保存在浏览器 `localStorage`，零服务端上传；支持一键复制完整 Markdown 提示词或直接下载 `.md` 文件。

## 快速开始

安装依赖并启动本地 Vite 开发服务器：

```bash
npm install
npm run dev
```

运行类型检查、单元测试、生产构建或发布到 GitHub Pages（`gh-pages` 分支）：

```bash
npm run check
npm test
npm run build
npm run deploy:pages
```

## 架构与文档

Brief 是通过 GitHub Pages 部署在 `https://vintlin.com/brief/` 的纯静态 React + Vite 应用，所有草稿编辑与 Markdown 拼装均在浏览器本地完成。

- **技术栈**：React 19、TypeScript 5.8、Vite 6、Tailwind CSS v4、Vitest 与 `lucide-react`。
- **隐私与部署边界**：零外部草稿上传；`vite.config.ts` 固定 `base: "/brief/"` 以适配 GitHub Pages 子路径挂载。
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

公开仓库，使用条款以仓库说明与源码声明为准。
