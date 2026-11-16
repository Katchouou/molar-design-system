import { useState, type Key } from 'react';
import {
  ClipboardIcon,
  ToolContainerIcon,
  ToolDownloadIcon,
  ToolItem,
  Toolbar,
  ToolTypeAudioIcon,
  ToolTypeIcon,
  ToolTypeImageIcon,
  ToolTypeMarkdownIcon,
  ToolTypePdfIcon,
  ToolTypeTextIcon,
  ToolTypeVideoIcon,
  TOOL_DRAG_TYPE,
} from '../../src';
import type { ToolbarItem, ToolType } from '../../src';

// Same sections as reference/examples/_accept-tool.html (batch 1).
const TYPES: Array<[string, ToolType]> = [
  ['Markdown', 'markdown'],
  ['Image', 'image'],
  ['Audio', 'audio'],
  ['PDF', 'pdf'],
  ['Video', 'video'],
  ['Text', 'text'],
];

const TOOLBAR: ToolbarItem[] = [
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
];

export function ToolDemo() {
  const [active, setActive] = useState<Key>('container');
  const [dropped, setDropped] = useState<string | null>(null);
  const [over, setOver] = useState(false);

  return (
    <div className="demo-tool">
      <div className="wrap">
        <h1>Tool · 第1批（Tool types + Operating panel item）</h1>

        <h2>Tool types（6 类型图标）</h2>
        <p className="sub">28×28 · pad8 · radius4 · 线性渐变 #17191A→#2D3639(~322°) · 内 12×12 图标 #AAAAAA</p>
        <div className="row">
          {TYPES.map(([label, type]) => (
            <div className="col" key={type}>
              <div className="cl">{label}</div>
              <ToolTypeIcon type={type} />
            </div>
          ))}
        </div>

        <h2>Tool operating-panel item（菜单项状态）</h2>
        <p className="sub">
          126×36 · pad 8×12 · gap8 · icon16 + 文字14 · Rest(透明/#8894AE/r16) · Hover(#242628/#F2F2F2/r12) ·
          Select(#242628 + #51A2FF描边/#51A2FF/r12)
        </p>
        <div className="row">
          <div className="col">
            <div className="cl">Rest</div>
            <ToolItem icon={<ToolTypeTextIcon />} label="文本" />
          </div>
          <div className="col">
            <div className="cl">Hover</div>
            <ToolItem icon={<ToolTypeTextIcon />} label="文本" className="is-hover" />
          </div>
          <div className="col">
            <div className="cl">Select</div>
            <ToolItem icon={<ToolTypeTextIcon />} label="文本" selected />
          </div>
          <div className="col">
            <div className="cl">拖动中（原地）</div>
            <ToolItem icon={<ToolTypeTextIcon />} label="文本" dragging />
          </div>
        </div>

        <h2>默认工具栏（左侧竖向菜单）</h2>
        <p className="sub">
          150宽 · bg#17191A · 1px描边#242628 · pad 12/12/8/12 · gap4 · 条目=operating item(Rest) · 分隔线1px#242628 ·
          首项「容器」选中(Select) · 点击切换当前项 · 条目可拖动：原地 = Select 去掉描边、50% 可见度，跟手 = Select
        </p>
        <div className="row">
          <Toolbar items={TOOLBAR} activeKey={active} onChange={setActive} />
          <div
            className={over ? 'demo-tool-drop is-over' : 'demo-tool-drop'}
            onDragOver={(e) => {
              if (!e.dataTransfer.types.includes(TOOL_DRAG_TYPE)) return;
              e.preventDefault();
              e.dataTransfer.dropEffect = 'copy';
              setOver(true);
            }}
            onDragLeave={() => setOver(false)}
            onDrop={(e) => {
              e.preventDefault();
              setOver(false);
              setDropped(e.dataTransfer.getData(TOOL_DRAG_TYPE));
            }}
          >
            {dropped ? `放下了：${dropped}` : '演示用放置区：把左侧条目拖到这里'}
          </div>
        </div>
      </div>
    </div>
  );
}
