# 技术设计文档 — 个人作品网站

> 基于 PRD.md，采用 **Astro + Tailwind CSS**

---

## 1. 技术栈

| 技术 | 用途 |
|------|------|
| **Astro** | 静态站点生成器，输出纯 HTML；仅首页内联一小段原生 JS 负责「首屏 ↔ 作品新窗口」转场（无框架、无外部依赖） |
| **Tailwind CSS** | 原子化 CSS，快速实现流体渐变、圆角卡片、悬浮动画 |
| **TypeScript** | 作品数据类型检查，减少低级错误 |
| **GitHub Pages / Vercel** | 免费静态托管，推代码自动部署 |

---

## 2. 核心特点

- **性能最好**：构建出纯静态 HTML，浏览器打开即显示，几乎不加载 JavaScript，移动端也秒开。
- **SEO 最友好**：页面内容直接写在 HTML 里，搜索引擎爬虫一抓就准，无需执行 JavaScript 也能读取全部内容。
- **维护最简单**：写法像写 HTML，无需理解 React 等复杂框架概念；作品数据与页面分离，改数据不动页面结构。
- **部署简单**：构建产物是纯静态文件，可直接部署到任意静态托管平台，无需服务器。

---

## 3. 项目结构

```
personal_portfolio/
├── astro.config.mjs          # 只注册 @tailwindcss/vite 插件
├── package.json
├── tsconfig.json
├── public/
│   └── images/              # 作品图片、背景图
└── src/
    ├── components/          # 页面组件
    │   ├── ProjectCard.astro # 作品卡片
    │   ├── ProjectsWindow.astro # 作品「新窗口」：铺满整屏（与首屏同尺寸），查看我的作品 → 转场出现，右上角返回
    │   └── FluidBackground.astro # 流体渐变背景（首页与作品窗口共用）
    ├── data/
    │   └── projects.ts      # 作品数据（唯一维护文件）
    ├── layouts/
    │   └── BaseLayout.astro # 页面通用布局
    ├── pages/
    │   └── index.astro      # 首页（Hero + 内联转场脚本；无吸顶导航、无关于区）
    └── styles/
        └── global.css
```

---

## 4. 数据管理（容易修改和添加）

### 设计原则
所有作品信息统一维护在 **一个文件** `src/data/projects.ts` 中。新增/修改/删除作品**只需改这个文件**，无需动页面代码。

### 数据结构

```ts
// src/data/projects.ts

export interface Project {
  year: number;    // 年份，如 2025
  name: string;    // 项目名
  desc: string;    // 一句话简介
  github: string;  // GitHub 链接
}

export const projects: Project[] = [
  {
    year: 2025,
    name: "AI 聊天助手",
    desc: "基于 C++ 和 LLM 的本地知识库应用",
    github: "https://github.com/yourname/ai-assistant",
  },
  {
    year: 2024,
    name: "高性能网络库",
    desc: "用 C++ 实现的异步 IO 网络通信库",
    github: "https://github.com/yourname/net-lib",
  },
  // 新增作品：在这里复制一项，改内容即可，无需触动页面代码
];
```

### 页面如何使用

首页 `src/pages/index.astro` 只需导入该数组并循环渲染卡片：

```astro
---
import { projects } from '../data/projects.ts';
import ProjectCard from '../components/ProjectCard.astro';
---

<h1>嘿，我是牛庆红</h1>
<p>一名C++程序员，AI应用开发者</p>

<div class="card-grid">
  {projects.map((project) => (
    <ProjectCard {...project} />
  ))}
</div>
```

### 维护操作示例

| 操作 | 修改文件 | 是否动页面结构 |
|------|---------|--------------|
| 新增一个作品 | `src/data/projects.ts`（在数组里加一项） | ❌ 不需要 |
| 修改作品简介/链接 | `src/data/projects.ts`（改对应字段） | ❌ 不需要 |
| 删除一个作品 | `src/data/projects.ts`（删对应数组项） | ❌ 不需要 |
| 调整卡片样式 | `src/components/ProjectCard.astro` | ✅ 需要（属于样式调整） |

---

## 5. 部署建议

- **GitHub Pages**：免费，与代码同仓，适合个人项目。
- **Vercel**：免费，连接 GitHub 后每次推送自动部署。

两者均支持 HTTPS，无需购买服务器。

---

*文档版本：v1.2（简化版，基于 PRD.md）*

> 技术栈、关键 API 与操作步骤的逐项速查见 `STACK_AND_STEPS.md`。