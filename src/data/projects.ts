// src/data/projects.ts
// 功能：作品数据的唯一维护文件。页面与组件只负责读取并渲染这里的数组，禁止在组件内硬编码作品内容
// 对应 PRD：2.2 作品区（Projects）、4 内容维护（新增/修改作品只改数据，无需动页面结构）
// 对应 TECH_DESIGN：4 数据管理（数据结构 + 维护操作示例）
// 维护方式：新增/修改/删除作品，只需编辑下方 projects 数组中的对应对象
//
// 改完之后的发布步骤（在项目根目录执行，PowerShell 一行行来）：
//   npm run dev                 # 本地预览：保存本文件即热更新，改完先看效果
//   npm run build               # 打包到 dist/（预览服务 npm run preview 读的是 dist，必须重新 build 才生效）
//   git add -A
//   git commit -m "content: 更新作品数据"
//   git push
// 备注：git push 若在 PowerShell 里红字报 NativeCommandError，只是 git 把进度写到 stderr 的误报，
//       用 git log --oneline -1 --decorate 看有没有 (HEAD -> main, origin/main) 即可确认推送成功。

/** 单个作品的数据结构 */
export interface Project {
  year: number;    // 作品年份，如 2025，用于卡片左上角标注
  name: string;    // 项目名称，卡片主标题
  desc: string;    // 一句话简介，卡片副标题
  github: string;  // GitHub 仓库链接，点击整张卡片新窗口跳转目标
}

/** 作品列表：按展示顺序排列（当前为 TECH_DESIGN 中的占位数据，后续替换为真实仓库链接） */
export const projects: Project[] = [
  {
    year: 2026,
    name: '个人作品集',
    desc: '基于 Astro 和 Tailwind CSS 的艺术型作品展示集',
    github: 'https://github.com/ljyxka/personal_portfolio',
  },
  {
    year: 2025,
    name: 'ollama',
    desc: '用 C++ 实现传说中的 AGI 工具（fake）',
    github: 'https://github.com/ljyxka/llama',
  },
  // 新增作品：在数组里复制一项并修改内容即可，无需触动页面与组件代码
];
