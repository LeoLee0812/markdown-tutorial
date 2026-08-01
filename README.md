# Markdown 语法教学站

![Next.js](https://img.shields.io/badge/Next.js-16-black?style=flat-square&logo=nextdotjs)
![React](https://img.shields.io/badge/React-19-149eca?style=flat-square&logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178c6?style=flat-square&logo=typescript)
![Vercel](https://img.shields.io/badge/deploy-Vercel-000?style=flat-square&logo=vercel)

一个边写边看的 Markdown 互动教程：**左边写语法，右边实时渲染**，每节还带自动判定的小挑战。

## 特性

- **10 节课**：从"Markdown 是什么"讲到标题、加粗斜体、列表、引用、代码块、链接图片、表格、转义踩坑，最后用一份 README 收尾
- **实时演练场**：左侧编辑器（带行号、Tab 缩进、16 个语法工具栏按钮），右侧同步渲染，可切「双栏 / 只看源码 / 只看效果」
- **自动判定的小挑战**：写出对应语法就自动打勾，侧栏和顶栏显示整体进度
- **随时可查的速查表**：全部常用语法一屏对照
- **深浅色主题**、移动端适配
- **进度与草稿存 localStorage**，关掉页面也不会丢，纯前端无后端

## 技术栈

| 部分 | 选型 |
| :--- | :--- |
| 框架 | Next.js 16（App Router，静态预渲染） |
| 渲染 | react-markdown + remark-gfm（GitHub Flavored Markdown） |
| 安全 | rehype-raw + rehype-sanitize（允许 `<br>` / `<details>`，过滤脚本） |
| 高亮 | rehype-highlight（highlight.js github-dark 主题） |
| 样式 | 手写 CSS 变量主题 + Tailwind v4 |

## 本地开发

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # 生产构建
```

## 目录结构

```
src/
├── app/
│   ├── page.tsx         # 主页面：课程切换、进度、速查表弹窗
│   ├── layout.tsx
│   └── globals.css      # 主题变量 + Markdown 排版样式
├── components/
│   ├── Playground.tsx   # 编辑器 + 工具栏 + 双栏布局
│   └── MarkdownView.tsx # Markdown 渲染器
└── lib/
    └── lessons.ts       # 全部课程内容、初始代码、挑战判定规则
```

想加一节课，只要往 `src/lib/lessons.ts` 的数组里追加一项，页面、进度、目录会自动跟上。
