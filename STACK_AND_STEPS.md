# 技术栈与关键实现速查（STACK_AND_STEPS）

> 配套文档：`PRD.md`（需求）、`TECH_DESIGN.md`（技术设计）、`AGENTS.md`（开发规范）。
> 本文只做速查：用了什么技术、关键 API 在哪、要按什么步骤操作。

---

## 1. 技术栈一览

| 技术 | 版本 / 来源 | 在本项目里干什么 |
|------|-------------|------------------|
| **Astro** | `astro ^7.5.2` | 静态站点生成器（SSG）。`src/pages/index.astro` → 构建出纯 HTML 的 `dist/index.html`，零前端框架 |
| **Tailwind CSS** | `tailwindcss ^4.3.5` + `@tailwindcss/vite` | 原子化样式；**v4 无 `tailwind.config`**，令牌全部写在 `src/styles/global.css` 的 `@theme static` 里 |
| **Vite** | Astro 内置 | 开发服务器（HMR）与生产打包，插件入口在 `astro.config.mjs` |
| **TypeScript** | Astro 内置支持 | 只有 `src/data/projects.ts` 一处用接口 `Project` 约束作品字段；未安装 `@astrojs/check` |
| **原生 DOM JS** | 浏览器 API | `index.astro` 底部内联 `<script>`：首屏 ↔ 作品窗口的状态机与焦点管理（无任何三方依赖） |
| **CSS 动画** | `@keyframes` + CSS 变量 | 首屏文字、窗口面板、窗口内条目三组动效，逐项错峰 |
| **Git / GitHub** | — | 版本管理与推送；`dist/` 与 `node_modules/` 不进库（见 `.gitignore`） |

环境要求：`node >= 22.23.4`（`package.json` 的 `engines`）。

---

## 2. 目录结构（实际文件）

```
personal_portfolio/
├── astro.config.mjs            # 仅注册 @tailwindcss/vite 插件
├── package.json / tsconfig.json
├── PRD.md / TECH_DESIGN.md / AGENTS.md / STACK_AND_STEPS.md
├── public/                     # favicon.svg / favicon.ico / images/
└── src/
    ├── data/projects.ts        # 作品数据（唯一维护文件，顶部已写发布步骤）
    ├── layouts/BaseLayout.astro# html/head/body 骨架、SEO meta、<slot />
    ├── pages/index.astro       # 首页：Hero + 内联转场脚本 + 两组 <style> 关键帧
    ├── components/
    │   ├── FluidBackground.astro  # 流体渐变背景（Hero 与作品窗口共用）
    │   ├── ProjectsWindow.astro   # 全屏作品「新窗口」+ 窗口动效
    │   └── ProjectCard.astro      # 单张作品卡片
    └── styles/global.css       # @import tailwindcss + @theme static 令牌 + base/components 层
```

---

## 3. 关键 API 与用法（按层）

### 3.1 Astro 组件语法（每个 `.astro` 文件都在用）

| API / 语法 | 用处 | 典型位置 |
|---|---|---|
| `---` frontmatter | 顶部写 import、读取 props、算派生值 | 每个组件首部 |
| `interface Props` + `Astro.props` | 组件入参类型与解构（如 `projects: Project[]`） | `ProjectsWindow.astro:11-15`、`BaseLayout.astro:9-17` |
| `import type { Project }` | 只导入类型，不产生运行时代码 | `ProjectsWindow.astro:9` |
| `<slot />` / `<slot name="head" />` | 布局承载页面内容、预留追加 `<head>` | `BaseLayout.astro:44,48` |
| `{projects.map((p, i) => ...)}` | 数据 → 卡片列表（数据与组件分离的落点） | `ProjectsWindow.astro:86-95` |
| `{...project}` 展开 props | 把数据对象字段原样传给卡片 | `ProjectsWindow.astro:93` |
| `<style>`（默认 scoped） | 组件私有样式；Astro 自动加哈希作用域 | `ProjectsWindow.astro:103`、`index.astro:66` |
| `<script>`（Astro 自动打包为模块） | 内联一次、只发一个 JS 文件 | `index.astro:141` |

### 3.2 Tailwind v4 关键点

| 用法 | 说明 |
|---|---|
| `@import "tailwindcss";` | v4 唯一的全局引入，无需 `@tailwind base/components/utilities` |
| `@theme static { --color-cream: …; --radius-card: …; --shadow-lift: …; --spacing-section: … }` | 定义令牌即自动生成工具类：`bg-cream` / `text-ink-soft` / `border-line` / `rounded-pill` / `shadow-lift` / `py-section` / `px-gutter`。**必须带 `static`**，否则未在类名里出现的变量会被裁剪，组件内联 `var()` 拿不到 |
| `@layer base { … }` / `@layer components { .page-container { … } }` | 少量全局规则与可复用容器类（最大宽度 72rem + 左右 1.5rem 边距） |
| 响应式前缀 `sm:` `lg:` | `sm:grid-cols-2 lg:grid-cols-3`（640px / 1024px 断点，手机 1 列） |
| 状态变体 `hover:` | `hover:-translate-y-1 hover:shadow-lift`（卡片悬浮）；`[data-state='entering'] …` 这类选择器写在原生 CSS 里 |
| 透明度修饰符 | `border-line/70`、`bg-cream/80` |
| 布局工具类 | `fixed inset-0 z-50`（全屏窗口）、`min-h-dvh`（整屏首屏）、`flex min-h-0 flex-1 overflow-y-auto`（标题栏固定 + 内容自滚动）、`isolate`（背景层级隔离）、`backdrop-blur-md`（标题栏毛玻璃） |
| `cursor-pointer` | v4 preflight 把 `button` 光标改为 default，需要手型时显式加回 |

### 3.3 原生 DOM API（`index.astro` 转场脚本，约 100 行）

| API | 用途 |
|---|---|
| `document.querySelector / querySelectorAll` | 取 `[data-open-projects]`、`[data-projects-window]`、`[data-close-projects]`、`[data-hero-content]`、`#top, .site-footer` |
| `element.hidden = true/false` | 打开/收起窗口；`ProjectsWindow.astro` 用 `.projects-window[hidden] { display: none }` 兜底 |
| `element.dataset.state = 'entering' \| 'open' \| 'leaving' \| ''` | 状态驱动动效：CSS 用 `.projects-window[data-state='entering']` 选中目标元素再挂 `animation` |
| `classList.add/remove('is-leaving' \| 'is-returning')` | 首屏文字离场 / 入场 |
| `document.body.classList.add('is-projects-open')` | 对应 `body.is-projects-open { overflow: hidden }`，锁住背后滚动 |
| `element.inert = true/false` | 窗口打开期间禁用 `#top`、`.site-footer` 的键盘焦点与读屏访问 |
| `void projectsWindow.offsetWidth` | 强制一次回流，确保撤掉 `hidden` 后 `animation` 能从第一帧播放（否则浏览器可能合并样式导致动画不触发） |
| `closeButton.focus({ preventScroll: true })` / `lastTrigger.focus(...)` | 打开时焦点交给「返回」，关闭后还给「查看我的作品」 |
| `scrollTo({ top: 0 })` | 每次打开窗口内容都从顶部开始 |
| `window.matchMedia('(prefers-reduced-motion: reduce)')` | 命中时 `wait()` 直接返回 0，不等动画时长（配合 `global.css` 把动画压到 `0.01ms`） |
| `document.addEventListener('keydown', …)` + `Escape` | Esc 关闭窗口 |
| `async/await` + `Promise` + `setTimeout` | 顺序编排多段动画；递增 `sequence` 序号作废被后发起的转场覆盖的旧流程 |
| `forEach(addEventListener('click', …))` | 入口按钮绑定 `openProjects`；`closeButton` 绑定 `closeProjects` |

### 3.4 CSS 动画与无障碍相关

| 名称 / 属性 | 位置 | 说明 |
|---|---|---|
| `@keyframes hero-rise` / `hero-text-out` / `hero-text-in` | `index.astro` 的 `<style>` | 首屏开场渐入、离场（上移 32px）、返回入场（自上方下滑） |
| `@keyframes window-panel-in/out`、`window-text-in/out` | `ProjectsWindow.astro` 的 `<style>` | 窗口面板淡入微缩放、条目自上方滑入 / 向上离场 |
| `animation-delay: calc(var(--item-index, 0) * 55ms)` | `ProjectsWindow.astro:122` | 内联 `style="--item-index: N"` 做逐项错峰（标题 0、简介 1、卡片从 2 起） |
| `animation: … both` | 各关键帧调用处 | 停留在首/末帧，避免动画结束瞬间跳回 |
| `@media (prefers-reduced-motion: reduce)` | `global.css:88-101` | 全局把 animation/transition 压到 0.01ms、关闭平滑滚动 |
| `:focus-visible` | `global.css:81-85` | 2px 深灰描边替代默认蓝框 |
| `role="dialog" aria-modal="true" aria-labelledby="projects-window-title"` | `ProjectsWindow.astro:23-31` | 让读屏器识别为模态窗口 |
| `target="_blank" rel="noopener noreferrer"` | `ProjectCard.astro` | 外链新窗口打开且防劫持 |

---

## 4. 转场状态机（步骤）

**打开（点「查看我的作品」）**
1. `openProjects(trigger)`：若 `view !== 'hero'` 或正在开/关则退出；`sequence++` 标记本次流程。
2. 首屏加 `is-leaving` → 等 `HERO_OUT_MS = 400ms`。
3. 窗口 `hidden = false` → `offsetWidth` 强制回流 → `data-state = 'entering'` → `body.is-projects-open` → 背景区域 `inert = true` → 内容 `scrollTo(0)` → 焦点给「返回」。
4. 等 `windowInMs = max(360 + 55×(条数−1), 420)` → `data-state = 'open'`。

**关闭（「返回」或 Esc）**
1. `closeProjects()`：`sequence++`，窗口 `data-state = 'leaving'` → 等 `windowOutMs = max(260 + 40×(条数−1), 380)`。
2. `hidden = true`、`data-state = ''`、去掉 `is-projects-open`、背景 `inert = false`，首屏换 `is-returning` → 等 `HERO_IN_MS = 550ms`。
3. 移除 `is-returning`，焦点还给入口按钮。

> 时长常量在 `index.astro:148-155`，必须与两处 `<style>` 里的动画时长一致；作品条数变化时总时长自动重算，无需改码。

---

## 5. 操作步骤

**改/加作品（唯一日常操作）**
1. 编辑 `src/data/projects.ts` 的 `projects` 数组（字段：`year` 数字不加引号、`name`、`desc`、`github` 完整 https 链接；项与项之间逗号）。
2. `npm run dev` → `http://localhost:4321`，保存即热更新。
3. `npm run build` → 输出 `dist/`。
4. `git add -A` → `git commit -m "content: 更新作品数据"` → `git push`。

**命令一览**

| 命令 | 作用 |
|---|---|
| `npm install` | 装依赖（Node ≥ 22.23.4） |
| `npm run dev` | 开发服务器，HMR，默认 4321（占用则顺延 4322） |
| `npm run build` | 生产构建到 `dist/`（1 个页面 ≈ 0.7s） |
| `npm run preview` | 用 `dist/` 起本地静态服务；**改完数据必须重新 build 才生效** |
| `git log --oneline -1 --decorate` | 看到 `(HEAD -> main, origin/main)` 即推送成功 |

---

## 6. 踩过的坑（改代码前先看）

- **Tailwind v4 没有 config 文件**：新增颜色/圆角加在 `global.css` 的 `@theme static` 里；漏写 `static` 会导致组件内联 `var()` 取不到值。
- **注释里别把「星号紧跟斜杠」连着写**：CSS 块注释会被提前结束（见 `global.css:12` 的提醒）。
- **PowerShell 里 `git push` 会红字 `NativeCommandError`**：git 把进度写到 stderr 的误报，看 `git log --decorate` 或 `main -> main` 行确认即可。
- **`dist/` 不进版本库**：`npm run preview` 读的是 `dist/`，改源码后必须先 `npm run build`。
- **无头 Chrome/Edge 窗口宽度下限约 526px**：`--window-size=375,…` 截出来的图其实是裁剪；验证真机宽度用 375px 的 `<iframe>` 同源页渲染（`fixed` 会以 iframe 视口为基准）。
- **截动画态页面**：加 `--force-prefers-reduced-motion` 或先跑点击探针等动画收尾，否则会截到中间帧。
- **未装 `@astrojs/check`**：字段写错时 `build` 不一定报错（编辑器会提示），以 `npm run dev` 实际显示为准。
- **动画时长两处定义**：`index.astro` 常量 ↔ 两处 `<style>`，改一处必须同改另一处。

---

## 7. 验证手段（本项目实际用过的）

```powershell
# 1) 构建并看结果
npm run build

# 2) 校验产物 / 本地服务内容
$h = Get-Content -LiteralPath 'dist\index.html' -Raw -Encoding UTF8
$h.Contains('ollama')                                  # 数据是否进了产物
(Invoke-WebRequest 'http://127.0.0.1:4321/' -UseBasicParsing).StatusCode

# 3) 无头 Edge 截图（预览服务需在跑；加 reduced-motion 拿稳定态）
& 'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe' --headless=new --disable-gpu `
  --force-prefers-reduced-motion --window-size=1440,900 --virtual-time-budget=3000 `
  "--screenshot=$env:TEMP\shot.png" 'http://127.0.0.1:4321/'

# 4) 关掉占用 4321 的预览进程
Get-NetTCPConnection -LocalPort 4321 -State Listen | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force }
```

---

*文档版本：v1.0（对应提交 `985f21a` 时的代码状态）*
