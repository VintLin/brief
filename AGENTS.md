# Brief 协作约定（AGENTS.md）

## 项目定位

**Brief** 是纯静态、本地优先的 AI 需求说明书生成器，部署于 `https://vintlin.com/brief/`，源码托管在 `VintLin/brief`（`main` 主分支 + `gh-pages` 发布分支）。

## 核心文档导航

- 领域术语：[GLOSSARY.md](./GLOSSARY.md)
- 架构决策：[docs/adr/0001-static-client-and-gh-pages-subpath.md](./docs/adr/0001-static-client-and-gh-pages-subpath.md)
- 项目说明：[README.md](./README.md)

## 目录结构

```text
├── src/
│   ├── components/   # 双栏编辑器、场景切换器、预设折叠区、Skill Pack、移动端悬浮栏
│   ├── data/         # 5 大场景模版与 5 组开源 Skills 数据
│   ├── lib/          # 纯函数状态流转、Markdown 生成器、localStorage 读写
│   ├── types/        # TypeScript 领域类型定义
│   ├── App.tsx       # 页面主状态编排
│   └── index.css     # Tailwind CSS v4 与浅/深色语义化变量
├── tests/            # Vitest 单元测试（场景切换、清空占位、Skill Pack、持久化）
├── public/           # 静态图标等资源
└── .github/workflows/deploy.yml
```

## 开发与校验命令

- 本地开发：`npm run dev`
- 类型检查：`npm run check`
- 单元测试：`npm test`
- 生产构建：`npm run build`
- 发布 Pages：`npm run deploy:pages`

## 改动约束

1. **保持纯静态与本地隐私承诺**：不得引入任何向外部服务器上传用户草稿的网络请求。
2. **保留 `base: "/brief/"`**：确保线上子路径 `https://vintlin.com/brief/` 资源加载正常。
3. **规则边界回归**：修改模版、状态切换或 Markdown 拼装逻辑后，必须执行 `npm run check && npm test && npm run build`。
