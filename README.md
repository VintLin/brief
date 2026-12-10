# Brief — AI 需求说明书生成器

把你的大白话想法整理成 Claude Code、Codex、Cursor 等 Coding Agent 一读就懂的结构化需求说明书。

- **线上地址**：<https://vintlin.com/brief/>
- **配套博文**：[AI 开发提示词模版](https://vintlin.com/posts/agent-starter-prompt-templates/)

## 核心特性

- **五大开发场景模版**：覆盖网页端（SPA / 控制台）、桌面端（Tauri v2）、CLI 端（TypeScript + TUI）、CLI 端（Rust / Agent-First）与通用极简（不指定技术栈）。
- **实时双栏 Markdown 预览**：桌面端左右分栏、右侧吸顶与带行号等宽显示；移动端上下堆叠并配备底部快捷栏。
- **智能切换与占位提示**：切换场景时保留已修改业务字段，未修改字段自动切换对应示例；清空草稿后自动保留 `[待填写：...]` 占位符并统计待填项数量。
- **可折叠工程预设（Preset）**：默认折叠但实时生效，展开后可针对当前场景微调沟通方式、数据保存方式、技术栈与组件库、做事方式。
- **可选开源 Skills 推荐**：按需勾选 5 组开源 Skills，自动追加到生成的说明书末尾。
- **纯本地运行与暂存**：所有草稿仅保存在当前设备的浏览器 `localStorage`，不上传服务器；支持一键复制与下载 `.md` 文件。

## 本地开发与验证

```bash
# 安装依赖
npm install

# 启动本地开发服务器
npm run dev

# 类型检查
npm run check

# 运行单元测试
npm test

# 构建生产包
npm run build

# 部署到 GitHub Pages（gh-pages 分支）
npm run deploy:pages
```

## 文档

- [领域术语表（GLOSSARY.md）](./GLOSSARY.md)
- [架构决策：纯静态本地运行与 GitHub Pages 子路径挂载](./docs/adr/0001-static-client-and-gh-pages-subpath.md)
- [Agent 协作约定（AGENTS.md）](./AGENTS.md)
