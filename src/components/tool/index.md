# Tool 工具（类型图标 · 操作面板项 · 默认工具栏）

工具编辑页用的基础件。Figma Tool types `2178:26697`、tool operating panel item `2185:26771`、默认工具栏 `2178:26358`。

## 1 · 引入

```tsx
import { ToolTypeIcon, ToolItem, Toolbar } from '@molar/design-system';
// 图标
import {
  ToolTypeMarkdownIcon, ToolTypeImageIcon, ToolTypeAudioIcon,
  ToolTypePdfIcon, ToolTypeVideoIcon, ToolTypeTextIcon,
  ToolContainerIcon, ToolDownloadIcon, ClipboardIcon,
} from '@molar/design-system';
```

## 2 · 用法

```tsx
// 类型图标:28×28 渐变方块
<ToolTypeIcon type="markdown" />

// 单个操作面板项
<ToolItem icon={<ToolTypeTextIcon />} label="文本" />
<ToolItem icon={<ToolTypeTextIcon />} label="文本" selected />

// 默认工具栏:左侧竖向菜单,当前项只变文字颜色
const [active, setActive] = useState<Key>('container');
<Toolbar
  activeKey={active}
  onChange={setActive}
  items={[
    { key: 'container', icon: <ToolContainerIcon />, label: '容器' },
    { type: 'divider' },
    { key: 'text', icon: <ToolTypeTextIcon />, label: '文本' },
    { key: 'image', icon: <ToolTypeImageIcon />, label: '图像' },
    { key: 'audio', icon: <ToolTypeAudioIcon />, label: '音频' },
    { key: 'video', icon: <ToolTypeVideoIcon />, label: '视频' },
    { key: 'markdown', icon: <ToolTypeMarkdownIcon />, label: 'Markdown' },
    { key: 'pdf', icon: <ToolTypePdfIcon />, label: 'PDF' },
    { key: 'download', icon: <ToolDownloadIcon />, label: '文件下载' },
    { type: 'divider' },
    { key: 'questionnaire', icon: <ClipboardIcon />, label: '问卷' },
  ]}
/>
```

`ToolType*Icon` 是 12 单位的图形,放进 16px 的工具栏图标位时就是 Figma 的 16px 版本(同一图形等比放大),不需要另一套图标。

## 3 · 选哪种 / 状态

**类型图标 `type`**:`markdown` / `image` / `audio` / `pdf` / `video` / `text`。6 种外观一致,只换图形。

**ToolItem 状态**

| 状态 | 写法 | 效果 |
|---|---|---|
| Rest | 默认 | 透明底,#8894AE,圆角 16 |
| Hover | 鼠标悬停(静态展示用 `className="is-hover"`) | 底 #242628,#F2F2F2,圆角 12 |
| Select | `selected` | 底 #242628 + 1px #51A2FF 描边,#51A2FF,圆角 12 |
| 仅文字选中 | `selected="text"` | 只把文字和图标变成 #51A2FF;默认工具栏的当前项就是这种 |

`Toolbar` 自动给当前项用 `selected="text"`。不传 `activeKey` 时是非受控,初始值用 `defaultActiveKey`(默认不选)。

## 4 · API

### ToolTypeIcon

| Prop | 类型 | 说明 |
|---|---|---|
| `type` | `'markdown' \| 'image' \| 'audio' \| 'pdf' \| 'video' \| 'text'` | 必填 |
| `className` / `style` | | 作用在外层 `span` |

### ToolItem

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `icon` | `ReactNode` | 必填 | 16×16 图标 |
| `label` | `ReactNode` | 必填 | 文字 |
| `selected` | `boolean \| 'text'` | `false` | 见上表 |
| `onClick` / `disabled` 等 | `button` 属性 | | 渲染为 `<button type="button">` |

### Toolbar

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `items` | `ToolbarItem[]` | 必填 | `{ key, icon, label }` 或 `{ type: 'divider' }` |
| `activeKey` | `Key \| null` | — | 受控当前项 |
| `defaultActiveKey` | `Key \| null` | `null` | 非受控初始项 |
| `onChange` | `(key) => void` | — | 点击条目时触发 |
| `className` / `style` | | | 作用在外层 `div` |

## 5 · 尺寸规格

- **类型图标**:28 × 28,内边距 8,圆角 4,背景 `linear-gradient(322deg, #17191A, #2D3639)`,图形 12 × 12 #AAAAAA。
- **ToolItem**:高 36,内边距 8 × 12,图标与文字间距 8,图标 16,文字 14 / 20;宽度随内容,在工具栏里固定 126。
- **默认工具栏**:宽 150,高 796(与参考一致,需要时用 `style` 改),底 #17191A,1px #242628 描边,内边距 12 / 0 / 8 / 12,条目间距 4,左侧两角圆角 16。
- **分隔线**:126 × 1,#242628,上下外边距 8。

## 6 · 不要这样用

- 不要在默认工具栏里用 `selected={true}`(带描边的 Select),工具栏当前项只变文字颜色,`Toolbar` 已经处理好。
- 不要给类型图标换颜色或底色,6 种类型共用一套外观。
- 不要用 `ToolTypeIcon` 当按钮,它只是展示;可点击的条目用 `ToolItem`。
