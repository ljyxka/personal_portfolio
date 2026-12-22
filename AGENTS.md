# 开发规范 — 个人作品网站

> 基于 PRD.md 与 TECH_DESIGN.md，适配 Astro + Tailwind CSS 项目

---

## 1. 代码注释（重点）

### 1.1 页面与组件顶部注释
每个 `.astro` 页面、组件文件顶部必须写功能说明，说明该文件负责什么、对应 PRD 哪个部分。

```astro
---
// src/pages/index.astro
// 功能：网站首页，包含 Hero 区（个人介绍）与作品卡片网格
// 对应 PRD：2.1 首页（Hero）、2.2 作品区（Projects）
---

<!-- src/components/ProjectCard.astro -->
<!-- 功能：单个作品卡片，展示年份、项目名、简介、GitHub 链接，点击新窗口跳转 -->
<!-- 对应 PRD：2.2 作品区（Projects）卡片 -->
```

### 1.2 复杂逻辑与动效行内注释
涉及状态变化、动画参数、条件渲染等必须写行内注释，说明为什么这么写。

```astro
{/* 卡片悬浮时轻微上移，配合 transition 实现轻量动效，避免过度动画影响可读性 */}
<div class="hover:-translate-y-1 transition-transform duration-200">

{/* 外链必须新窗口打开，rel="noopener noreferrer" 防止页面劫持安全风险 */}
<a href={project.github} target="_blank" rel="noopener noreferrer">
```

### 1.3 数据字段注释
数据文件中的每个字段用简短注释标明含义，方便后续维护。

```ts
// src/data/projects.ts
export interface Project {
  year: number;    // 作品年份，用于卡片左上角标注
  name: string;    // 项目名称，卡片主标题
  desc: string;    // 一句话简介，卡片副标题
  github: string;  // GitHub 仓库链接，点击卡片跳转目标
}
```

---

## 2. 结构与命名

- **分目录存放**：页面放 `src/pages/`，组件放 `src/components/`，数据放 `src/data/`，样式放 `src/styles/`，静态资源放 `public/`。
- **组件命名**：大驼峰（PascalCase），文件名与组件名一致，例如 `ProjectCard.astro`、`Nav.astro`。
- **样式类名**：语义化，避免随意缩写，例如使用 `card-grid`、`project-card`、`hero-title`，而非 `cg`、`pc`。
- **Astro 页面路由**：文件名即 URL 路径，首页为 `src/pages/index.astro`。

---

## 3. 数据与组件分离

- 作品信息统一放在 `src/data/projects.ts`，页面组件只负责读取并渲染，**不得在组件内硬编码作品内容**。
- 新增/修改/删除作品只需改 `projects.ts`，不动页面与组件代码。

```astro
// 正确：从数据文件读取，动态渲染
{projects.map((project) => (
  <ProjectCard {...project} />
))}

// 错误：在组件内硬编码作品
<ProjectCard year={2025} name="AI 助手" ... />
```

---

## 4. 样式与交互

- **CSS 变量**：颜色、圆角、间距统一用 Tailwind 配置或 CSS 变量管理，避免魔法数字分散在各处。
- **动效**：保持轻量，仅保留卡片悬浮、页面渐入等必要动画，避免影响内容可读性。
- **外链**：所有跳转 GitHub 的链统一使用 `target="_blank"` 新窗口打开，并加上 `rel="noopener noreferrer"` 安全属性。

---

## 5. Git 与版本控制（重点）

### 5.1 提交频率
- **小步修改**：每完成一个微小功能（如完成一个组件、调整一种颜色）后再提交，避免一次性提交大量混杂改动。
- **功能跑通后提交**：确保本地运行正常（`npm run dev` 无报错、页面显示正确）后再 `git commit`。

### 5.2 Commit 信息
简明说明改动内容，格式建议：

```
feat: 新增作品卡片组件 ProjectCard
fix: 修复手机端卡片重叠问题
docs: 更新 TECH_DESIGN.md 数据管理章节
style: 调整首页 Hero 区背景色
```

### 5.3 分支管理
- **大改前建分支**：重构样式、增加新页面、更改数据结构等较大改动前，先创建功能分支，例如 `git checkout -b feature/new-layout`。
- **保证可回滚**：主分支（main/master）始终保持可运行状态，实验性改动在分支上进行，验证无误后再合并。

---

*文档版本：v1.0（适配 Astro + Tailwind CSS 个人作品网站）*