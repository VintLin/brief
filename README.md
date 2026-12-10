# Brief — AI 需求提示词生成器

把你的大白话想法整理成 Claude Code、Codex、Cursor 等 Coding Agent 一读就懂的结构化需求提示词。

- **线上地址**：<https://vintlin.com/brief/>
- **配套博文**：[AI 开发提示词模版](https://vintlin.com/posts/agent-starter-prompt-templates/)

## 核心特性

- **极简 9 题表单**：第 1 题用大白话选择产品类型（网页应用、桌面软件、命令行工具、还不确定），后 8 题聚焦目标、痛点、最多 3 条核心功能、边界与验收标准。
- **工程规范自动内置**：沟通方式、本地数据存储、推荐技术栈与组件库链接、做事方式等工程预设全部随产品类型自动拼入最终提示词，不在页面展示复杂技术选项。
- **交互式正视 Hairline 蓝图**：右侧画布根据产品类型实时展示对应形态的极简正视 1px 线框图（浏览器窗口 / 三栏桌面窗口 / 终端窗口 / 虚线草图）；聚焦或悬停左侧字段时高亮对应部位，并支持点击图元反向聚焦输入框。
- **智能切换与纯本地暂存**：切换产品类型时保留已修改业务字段，未修改字段自动切换对应示例；所有草稿仅保存在本机浏览器 `localStorage`，支持一键复制提示词与下载 `.md`。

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
