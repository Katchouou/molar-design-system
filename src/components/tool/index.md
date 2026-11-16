# Tool 工具（类型图标 · 操作面板项 · 默认工具栏）

工具编辑页用的基础件。Figma Tool types `2178:26697`、tool operating panel item `2185:26771`、默认工具栏 `2178:26358`。

## 1 · 引入

```tsx
import { ToolTypeIcon, ToolItem, Toolbar, TOOL_DRAG_TYPE } from '@molar/design-system';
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

// 默认工具栏:左侧竖向菜单,当前项是 Select 状态,条目可拖动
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

// 放置区:用原生拖放接收,dataTransfer 里是条目的 key(字符串)
<div
  onDragOver={(e) => {
    if (e.dataTransfer.types.includes(TOOL_DRAG_TYPE)) e.preventDefault();
  }}
  onDrop={(e) => {
    const key = e.dataTransfer.getData(TOOL_DRAG_TYPE); // 'text' / 'image' / ...
  }}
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
| 拖动中(原地) | `dragging` | Select 去掉描边,整体 50% 可见度 |

**默认工具栏**

- 当前项是 Select 状态(带描边)。不传 `activeKey` 时是非受控,初始值用 `defaultActiveKey`(默认不选)。
- 条目可以拖动(原生 HTML 拖放)。拖动时原地的条目变成「拖动中」,跟着鼠标走的是一份 Select 状态的条目。
- 拖动不改变当前选中项,只有点击才触发 `onChange`。
- 放置区自己写:`onDragOver` 里判断 `TOOL_DRAG_TYPE` 后 `preventDefault()`,`onDrop` 里用 `getData(TOOL_DRAG_TYPE)` 取 key。
- 不需要拖动时传 `draggable={false}`。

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
| `selected` | `boolean` | `false` | Select 状态 |
| `dragging` | `boolean` | `false` | 拖动中留在原地的样式;`Toolbar` 会自己设置 |
| `onClick` / `disabled` 等 | `button` 属性 | | 渲染为 `<button type="button">` |

### Toolbar

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `items` | `ToolbarItem[]` | 必填 | `{ key, icon, label }` 或 `{ type: 'divider' }` |
| `activeKey` | `Key \| null` | — | 受控当前项 |
| `defaultActiveKey` | `Key \| null` | `null` | 非受控初始项 |
| `onChange` | `(key) => void` | — | 点击条目时触发(拖动不触发) |
| `draggable` | `boolean` | `true` | 条目是否可拖动 |
| `className` / `style` | | | 作用在外层 `div` |

### TOOL_DRAG_TYPE

`'application/x-molar-tool'`。工具栏拖动时写进 `dataTransfer` 的类型,值是条目 `key` 转成的字符串。

## 5 · 尺寸规格

- **类型图标**:28 × 28,内边距 8,圆角 4,背景 `linear-gradient(322deg, #17191A, #2D3639)`,图形 12 × 12 #AAAAAA。
- **ToolItem**:高 36,内边距 8 × 12,图标与文字间距 8,图标 16,文字 14 / 20;宽度随内容,在工具栏里固定 126。
- **默认工具栏**:宽 150,高 796(与参考一致,需要时用 `style` 改),底 #17191A,1px #242628 描边,内边距 12 / 0 / 8 / 12,条目间距 4,左侧两角圆角 16。
- **分隔线**:126 × 1,#242628,上下外边距 8。
- **拖动**:跟手的条目宽度与原条目一致,保持按下时的抓取点,`z-index` 700(在弹窗、浮层、Toast、Tooltip 之上)。

## 6 · 不要这样用

- 不要自己给工具栏条目加 `dragging`,`Toolbar` 在拖动开始和结束时会自己切换。
- 放置区的 `onDragOver` 不要漏掉 `preventDefault()`,否则浏览器不允许放下。
- 不要给类型图标换颜色或底色,6 种类型共用一套外观。
- 不要用 `ToolTypeIcon` 当按钮,它只是展示;可点击的条目用 `ToolItem`。
