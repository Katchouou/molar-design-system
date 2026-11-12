# Molar Design System

Molar 深色主题 React 组件库,样式 1:1 还原自 Figma 组件库「🔹 Molar重构组件库」。

## 安装与引入

```tsx
import { Button, PlusIcon } from '@molar/design-system';
import '@molar/design-system/style.css'; // 字体 + token + 全部组件样式,只需引一次

export function Toolbar() {
  return <Button variant="primary" icon={<PlusIcon />}>新建任务</Button>;
}
```

依赖:React 18+。

## 目录结构

```
src/
├── index.ts                  # 统一导出
├── styles/                   # 全局样式
│   ├── tokens.css            # 颜色 token(来自 Figma Dark.tokens.json,不要手改)
│   ├── fonts.css             # Inter 字体
│   └── base.css              # reset + 通用布局类
├── icons/index.tsx           # 全部图标组件(SVG,currentColor 着色)
├── utils/cx.ts
└── components/
    └── button/
        ├── Button.tsx        # 组件
        ├── button.css        # 样式
        ├── interface.ts      # Props 类型
        ├── index.ts          # 导出
        └── index.md          # 用法 + API 表(前端和大模型都读这一份)
playground/                   # 本地预览页,展示每个组件的全部变体和状态
reference/                    # 迁移前的 HTML 版验收页,作为样式基准
```

## 组件

| 组件 | 文档 | 状态 |
|---|---|---|
| Button | [src/components/button/index.md](src/components/button/index.md) | ✅ |

其余组件正在从 `reference/` 迁移。

## 本地开发

```bash
npm install
npm run dev        # 打开 http://localhost:5180 预览
npm run typecheck
npm run build      # 输出 dist/index.js、dist/index.d.ts、dist/style.css
```

## 给大模型的约定

1. 生成页面时只用本库导出的组件,props 取值以各组件 `index.md` 的 API 表为准。
2. 不要硬编码颜色、尺寸、圆角;需要自定义布局时用 `tokens.css` 里的 CSS 变量。
3. 每个组件的 `index.md` 里有"选哪个 variant"和"不要这样用",生成前先读。
4. 深色主题:页面底色 `--molar-system-neutral-background-1`(#0B0D0E),正文 12px。

## 新增组件的规范

每个组件一个文件夹,固定 5 个文件:`Component.tsx`、`component.css`、`interface.ts`、`index.ts`、`index.md`。CSS 类名沿用 `.m-` 前缀,数值必须来自 Figma,迁移时与 `reference/` 中对应页面逐项对比计算样式。
