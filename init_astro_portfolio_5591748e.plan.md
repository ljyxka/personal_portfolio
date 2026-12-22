---
name: Init Astro Portfolio
overview: 在空目录用 Astro + Tailwind 按 PRD / TECH_DESIGN / AGENTS 搭好个人作品站骨架，分 6 步从脚手架到可本地预览的首页（Hero + 作品区），作品数据与页面分离。
todos:
  - id: scaffold
    content: 初始化 Astro + Tailwind + TS，保留现有 PRD/TECH_DESIGN/AGENTS
    status: completed
  - id: layout-styles
    content: 实现 global.css 变量与 BaseLayout.astro
    status: completed
  - id: projects-data
    content: 新增 src/data/projects.ts 接口与占位数据
    status: completed
  - id: components
    content: 实现 Nav、FluidBackground、ProjectCard 组件
    status: completed
  - id: index-page
    content: 组装 index.astro：Hero + 作品网格（数据驱动）
    status: completed
  - id: verify
    content: dev/build 验证响应式与外链行为
    status: completed
isProject: false
---

# 个人作品网站初始化计划

当前目录仅有 [PRD.md](PRD.md)、[TECH_DESIGN.md](TECH_DESIGN.md)、[AGENTS.md](AGENTS.md)，无代码。按文档用 **Astro + Tailwind CSS + TypeScript** 从零搭建。

> 说明：TECH_DESIGN 中的 `astro.config.mx` 按官方惯例落为 `astro.config.mjs`。**每完成一步即 `git commit` 并推送到 GitHub**（用户已要求）。

## 目标结构

```
personal_portfolio/
├── astro.config.mjs
├── package.json
├── tailwind.config.* / postcss（随 Astro Tailwind 集成）
├── tsconfig.json
├── public/images/
└── src/
    ├── components/   Nav / ProjectCard / FluidBackground
    ├── data/         projects.ts
    ├── layouts/      BaseLayout.astro
    ├── pages/        index.astro
    └── styles/       global.css
```

## 分步实施

### Step 1 — 脚手架与依赖
- 在当前目录用 `npm create astro@latest`（或等价非交互脚手架）初始化，保留现有三份文档不覆盖。
- 接入 Tailwind（`@astrojs/tailwind` 或当前官方推荐方式）、开启 TypeScript。
- 确认 `npm run dev` / `npm run build` 可跑。
- **提交断点（可选）**：`chore: 初始化 Astro + Tailwind 项目`

### Step 2 — 全局样式与布局底座
- 新建 [src/styles/global.css](src/styles/global.css)：用 CSS 变量定义色板、圆角、间距（暖色艺术风：浅底 + 琥珀/珊瑚流体色块 + 深灰字，避免紫白渐变与默认 Inter）。
- 新建 [src/layouts/BaseLayout.astro](src/layouts/BaseLayout.astro)：`<html>`/`<head>`/`<body>`、引入全局样式与字体、插槽。
- 顶部注释标明职责与对应 PRD 章节（AGENTS 1.1）。
- **提交断点（可选）**：`feat: 添加 BaseLayout 与全局样式变量`

### Step 3 — 作品数据层
- 新建 [src/data/projects.ts](src/data/projects.ts)：`Project` 接口 + `projects` 数组；字段带中文注释（AGENTS 1.3）。
- 放入 TECH_DESIGN 示例的 2 条占位作品（GitHub 链接可后续改成真实仓库）。
- **提交断点（可选）**：`feat: 添加作品数据 projects.ts`

### Step 4 — 三个核心组件
按 TECH_DESIGN 与 PRD 实现，均写顶部功能注释 + 必要行内动效/外链注释：

| 组件 | 职责 |
|------|------|
| `Nav.astro` | Logo、主题/菜单入口（PRD 2.1） |
| `FluidBackground.astro` | Hero 流体渐变艺术色块背景 |
| `ProjectCard.astro` | 年份、名称、简介；整卡链到 GitHub，`target="_blank"` + `rel="noopener noreferrer"`；轻微 `hover` 上移 |

- **提交断点（可选）**：可拆成 1～3 次 `feat:` 提交，或合并为 `feat: 添加 Nav、FluidBackground、ProjectCard`

### Step 5 — 首页组装（Hero + Projects）
- 实现 [src/pages/index.astro](src/pages/index.astro)：
  - Hero：主标题「嘿，我是牛庆红」、副标题「一名C++程序员，AI应用开发者」、按钮「查看我的作品」「了解更多」（锚点滚到作品区 / 可先链到作品区或页内简介）。
  - 作品区：标题 + 简介；从 `projects` `map` 渲染 `ProjectCard`（**禁止硬编码作品内容**）。
  - 响应式网格（桌面多列、手机单列）；语义化类名如 `hero-title`、`card-grid`、`project-card`。
- 首屏为一块完整构图：品牌名/人名为主视觉信号 + 一句副标 + CTA + 流体背景；作品区在下一屏。
- **提交断点（可选）**：`feat: 完成首页 Hero 与作品区`

### Step 6 — 联调与收尾
- `npm run dev` 检查桌面/窄屏布局、卡片悬浮、外链新窗口。
- `npm run build` 确保静态构建通过。
- `public/images/` 预留目录（可放 `.gitkeep`）；部署（GitHub Pages / Vercel）本阶段只保证构建产物可用，**不默认配置远程部署**，除非你后续要求。
- **提交断点（可选）**：`chore: 预留 public/images 并确认构建通过`

## 不做的范围（本轮）
- 真实 GitHub 仓库链接替换、多页面、CMS、主题切换完整逻辑（Nav 可先留入口 UI）。
- 自动部署流水线配置。

## 实施顺序示意

```mermaid
flowchart LR
  S1[Scaffold] --> S2[Layout_Styles]
  S2 --> S3[projects_ts]
  S3 --> S4[Components]
  S4 --> S5[index_page]
  S5 --> S6[Verify_build]
```
