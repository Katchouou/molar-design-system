import { useState, type Key } from 'react';
import {
  AVPlayer,
  ClipboardIcon,
  Field,
  Input,
  Questionnaire,
  Select,
  SidePanel,
  SidePanelToggle,
  ToolCanvas,
  ToolComponent,
  ToolContainer,
  ToolPlaced,
  ToolContainerIcon,
  ToolDownloadIcon,
  ToolHeader,
  ToolItem,
  Toolbar,
  ToolTypeAudioIcon,
  ToolTypeIcon,
  ToolTypeImageIcon,
  ToolTypeMarkdownIcon,
  ToolTypePdfIcon,
  ToolTypeTextIcon,
  ToolTypeVideoIcon,
} from '../../src';
import type { Question, QuestionnaireValue, ToolbarItem, ToolCanvasColumn, ToolCanvasItem, ToolType } from '../../src';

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

const TYPE_OPTIONS: Array<{ value: ToolType; label: string }> = [
  { value: 'text', label: '文本' },
  { value: 'image', label: '图像' },
  { value: 'audio', label: '音频' },
  { value: 'video', label: '视频' },
  { value: 'markdown', label: 'Markdown' },
  { value: 'pdf', label: 'PDF' },
];

// Figma 编辑-容器内移动组件: two columns, Audio_2 ⇄ Video_1 linked, one empty container.
const DOG =
  'A dog is a type of domesticated animal. Known for its loyalty and faithfulness, it can be found as a welcome guest in many households.';

const SEED: ToolCanvasColumn[] = [
  {
    key: 'col-a',
    containers: [
      {
        key: 'ctn-1',
        name: 'Container_1',
        items: [
          { key: 'text-1', type: 'text', name: 'TextTextTextTextTextText', content: DOG },
          { key: 'image-1', type: 'image', name: 'Image_1', src: '/media/sample-image.png' },
          { key: 'audio-1', type: 'audio', name: 'Audio_1', src: '/media/sample-audio.m4a' },
        ],
      },
    ],
  },
  {
    key: 'col-b',
    containers: [
      {
        key: 'ctn-2',
        name: 'Container_2',
        items: [
          { key: 'audio-2', type: 'audio', name: 'Audio_2', link: 'video-1', src: '/media/sample-audio.m4a' },
          { key: 'video-1', type: 'video', name: 'Video_1', link: 'audio-2', src: '/media/sample-video.mp4' },
        ],
      },
      { key: 'ctn-3', name: 'Container_3', items: [{ key: 'pdf-1', type: 'pdf', name: 'PDF_1', src: '/media/sample.pdf' }] },
      { key: 'ctn-4', name: 'Container_4', items: [] },
    ],
  },
];

const LINK = { type: 'audio' as const, name: 'Audio_1' };

// Questionnaire replica data (reference/examples/_accept-tool.html · Questionnaire)
const CONTENT_OPTS = [
  { key: 'o1', label: 'content' },
  { key: 'o2', label: 'content' },
];
const PLAIN_Q: Question[] = ['q1', 'q2', 'q3'].map((key) => ({ key, options: CONTENT_OPTS }));
const CHILD_Q: Question[] = [
  {
    key: 'q1',
    options: CONTENT_OPTS,
    children: [
      { key: 'q1-1', title: '子级问题', trigger: 'o1', description: '由Q1选择「选项1」触发', cells: ['Markdown源码', 'Markdown示例'] },
    ],
  },
  { key: 'q2', options: CONTENT_OPTS },
];

// A normal survey: 单选 with a follow-up, 多选, 填空
const SURVEY: Question[] = [
  {
    key: 'clear',
    title: '图像是否清晰？',
    options: [
      { key: 'yes', label: '清晰' },
      { key: 'no', label: '不清晰' },
    ],
    children: [
      {
        key: 'why',
        title: '不清晰的原因',
        type: 'multiple',
        trigger: 'no',
        options: [
          { key: 'blur', label: '模糊' },
          { key: 'dark', label: '过暗' },
          { key: 'block', label: '有遮挡' },
        ],
      },
    ],
  },
  {
    key: 'objects',
    title: '画面中包含哪些目标？',
    type: 'multiple',
    options: [
      { key: 'car', label: '车辆' },
      { key: 'person', label: '行人' },
      { key: 'sign', label: '交通标志' },
    ],
  },
  { key: 'note', title: '备注', type: 'text' },
];

function SurveyLive() {
  const [sel, setSel] = useState<string | null>('clear');
  const [answers, setAnswers] = useState<QuestionnaireValue>({});
  const [showName, setShowName] = useState(true);
  return (
    <div className="row">
      <div className="col">
        <div className="cl">Edit：点卡片选中（#51A2FF 描边）· 药丸显示题型 · 子问题全部展开、不缩进</div>
        <Questionnaire name="questionnaire_2" questions={SURVEY} selectedKey={sel} onSelect={setSel} />
      </div>
      <div className="col">
        <div className="cl">Preview：单选 / 多选可勾选 · 填空可输入 · 选「不清晰」才出现 Q1.1</div>
        <Questionnaire
          name="questionnaire_2"
          mode="preview"
          showName={showName}
          questions={SURVEY}
          value={answers}
          onChange={setAnswers}
        />
        <div className="cl" style={{ maxWidth: 459 }}>answers = {JSON.stringify(answers)}</div>
      </div>
      <div className="col">
        <div className="cl">容器设置：关掉「展示标题」= 不要名字那一行</div>
        <SidePanel kind="config" title="容器设置">
          <SidePanelToggle label="展示标题" checked={showName} onChange={setShowName} />
        </SidePanel>
      </div>
    </div>
  );
}

function AVLive() {
  const [showName, setShowName] = useState(true);
  return (
    <div className="row">
      <div className="colstack">
        <div className="col">
          <div className="cl">Audio（音量 + 重置）</div>
          <AVPlayer name="Audio_1" showName={showName} src="/media/sample-audio.m4a" />
        </div>
        <div className="col">
          <div className="cl">Video（音量 + 循环 + 全屏 · 点画面也能播放 / 暂停）</div>
          <AVPlayer type="video" name="Video_1" showName={showName} src="/media/sample-video.mp4" />
        </div>
      </div>
      <div className="col">
        <div className="cl">容器设置：关掉「展示标题」= 不要名字那一行</div>
        <SidePanel kind="config" title="容器设置">
          <SidePanelToggle label="展示标题" checked={showName} onChange={setShowName} />
        </SidePanel>
      </div>
    </div>
  );
}

function findItem(layout: ToolCanvasColumn[], key: string | null) {
  for (const col of layout) for (const ctn of col.containers) for (const it of ctn.items) if (it.key === key) return it;
  return undefined;
}

function updateItem(layout: ToolCanvasColumn[], key: string, patch: Partial<ToolCanvasItem>) {
  return layout.map((col) => ({
    ...col,
    containers: col.containers.map((ctn) => ({
      ...ctn,
      items: ctn.items.map((it) => (it.key === key ? { ...it, ...patch } : it)),
    })),
  }));
}

/**
 * 编辑页: ToolHeader + Toolbar + ToolCanvas + side panel. The header 预览 switch flips the canvas to
 * Preview (real content, no Toolbar). Select a component, then 展示标题 in the panel shows / hides
 * its name row (the row only renders in Preview; the setting works in both modes).
 */
function EditPage({ seed }: { seed: ToolCanvasColumn[] }) {
  const [active, setActive] = useState<Key>('container');
  const [layout, setLayout] = useState(seed);
  const [sel, setSel] = useState<string | null>(null);
  const [preview, setPreview] = useState(false);
  const [tab, setTab] = useState('填充');
  const item = findItem(layout, sel);
  const set = (patch: Partial<ToolCanvasItem>) => item && setLayout(updateItem(layout, item.key, patch));
  const showName = (
    <SidePanelToggle label="展示标题" checked={item?.showName ?? true} onChange={(v) => set({ showName: v })} />
  );
  return (
    <div className="demo-tool-page">
      <ToolHeader
        title="问卷设置"
        tabs={['填充', '瀑布']}
        activeTab={tab}
        onTabChange={setTab}
        preview={preview}
        onPreviewChange={setPreview}
      />
      <div className="demo-tool-edit">
        {!preview && <Toolbar items={TOOLBAR} activeKey={active} onChange={setActive} />}
        <ToolCanvas
          mode={preview ? 'preview' : 'edit'}
          value={layout}
          onChange={setLayout}
          selectedKey={sel}
          onSelect={setSel}
        />
        <SidePanel kind="config" title={preview ? '浏览设置' : '组件设置'} style={{ height: 796 }}>
          {item ? (
            preview ? (
              showName
            ) : (
              <>
                <Field label="名称">
                  <Input variant="fill" value={item.name} onChange={(e) => set({ name: e.target.value })} />
                </Field>
                <Field label="类型">
                  <Select options={TYPE_OPTIONS} value={item.type} onChange={(v) => set({ type: v as ToolType })} />
                </Field>
                {showName}
              </>
            )
          ) : (
            <span className="cl">选中画布上的组件后在这里设置</span>
          )}
        </SidePanel>
      </div>
    </div>
  );
}

function ToolHeaderLive() {
  const [tab, setTab] = useState('填充');
  const [preview, setPreview] = useState(false);
  const [log, setLog] = useState('—');
  return (
    <>
      <div className="demo-toolhdr-scroll">
        <ToolHeader
          style={{ width: 1400 }}
          title="问卷设置"
          tabs={['填充', '瀑布']}
          activeTab={tab}
          onTabChange={(k) => {
            setTab(k);
            setLog(`切换到「${k}」`);
          }}
          onBack={() => setLog('点击「返回」')}
          onAction={(k) => setLog(`点击操作 ${k}`)}
          preview={preview}
          onPreviewChange={(v) => {
            setPreview(v);
            setLog(v ? '预览 开' : '预览 关');
          }}
          onPrimaryClick={() => setLog('点击「应用布局」')}
        />
      </div>
      <div className="cl" style={{ marginTop: 8 }}>
        当前：{tab} · 预览 {preview ? '开' : '关'} · 最近操作：{log}
      </div>
    </>
  );
}

export function ToolDemo() {
  const [active, setActive] = useState<Key>('container');

  return (
    <div className="demo-tool">
      <div className="wrap">
        <h1>Tool（类型图标 · 菜单项 · 工具栏 · 容器 · 问卷 · 音视频 · 顶部工具栏 · 拖放编辑页）</h1>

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
        </div>

        <h2>Tool Container · Component（单组件容器 · Edit 模式 · 5 状态）</h2>
        <p className="sub">
          475×180 · pad 32×8 · 居中 · Rest(#0B0D0E+1px#242628) · Select(2px#51A2FF) · Swap(+#51A2FF@8%叠层·2px#51A2FF) ·
          Ghost(#17191A无描边) · Active(+#51A2FF@8%·2px#51A2FF@50%) · 空态文案「空容器，拖组件到此处」#5C5C63
        </p>
        <div className="colstack">
          <div className="col">
            <div className="cl">Rest</div>
            <ToolComponent />
          </div>
          <div className="col">
            <div className="cl">Select</div>
            <ToolComponent state="select" type="video" name="Video_1" link={LINK} />
          </div>
          <div className="col">
            <div className="cl">Swap</div>
            <ToolComponent state="swap" type="audio" name="Audio_1" link={LINK} />
          </div>
          <div className="col">
            <div className="cl">Ghost</div>
            <ToolComponent state="ghost" type="video" name="Video_1" link={LINK} />
          </div>
          <div className="col">
            <div className="cl">Active</div>
            <ToolComponent state="active" type="audio" name="Audio_1" link={LINK} />
          </div>
        </div>

        <h2>Tool Container · Container（可嵌套容器 · Edit · Rest/Select）</h2>
        <p className="sub">
          475×390 · r8 · 1px#323638(Select加#51A2FF) · 头部bar(#242628: 拖拽icon + Container_1 #AAAAAA + 关闭x) ·
          内容区(#0B0D0E)放置工具(类型图标 + 标题#F2F2F2 + 副标题「源码」#5C5C63)
        </p>
        <div className="colstack">
          <div className="col">
            <div className="cl">Rest</div>
            <ToolContainer name="Container_1">
              <ToolPlaced type="markdown" name="Markdown_1" />
            </ToolContainer>
          </div>
          <div className="col">
            <div className="cl">Select</div>
            <ToolContainer name="Container_1" selected>
              <ToolPlaced type="markdown" name="Markdown_1" />
            </ToolContainer>
          </div>
        </div>

        <h2>Tool Container · Questionnaire（问卷 · Edit ↔ Preview）</h2>
        <p className="sub">
          459 宽 · r8 · 1px #242628 · 头部 #17191A（问卷图标 + 名称）· 问题卡 #101112 r8 · Edit 有「单选」药丸、选中卡 #51A2FF 描边 ·
          Preview 无药丸、子问题缩进 24 · 选项 = 空 checkbox #5C5C63 + 文字 #AAAAAA
        </p>
        <div className="sub2">① 普通父问题顺序</div>
        <div className="row">
          <div className="col">
            <div className="cl">Edit（Q2 选中）</div>
            <Questionnaire name="questionnaire_1" questions={PLAIN_Q} defaultSelectedKey="q2" />
          </div>
          <div className="col">
            <div className="cl">Preview</div>
            <Questionnaire name="questionnaire_1" mode="preview" questions={PLAIN_Q} />
          </div>
        </div>
        <div className="sub2">② 带子问题</div>
        <div className="row">
          <div className="col">
            <div className="cl">Edit</div>
            <Questionnaire name="questionnaire_1" questions={CHILD_Q} />
          </div>
          <div className="col">
            <div className="cl">Preview（showAllChildren，和 Figma 一样直接显示 Q1.1）</div>
            <Questionnaire name="questionnaire_1" mode="preview" questions={CHILD_Q} showAllChildren />
          </div>
        </div>
        <div className="sub2">③ 交互：正常问卷（单选 + 联动子问题 / 多选 / 填空）</div>
        <SurveyLive />

        <h2>Tool Container · Component Preview（Audio / Video 播放器）</h2>
        <p className="sub">
          554 宽 · r4 · 头部 #17191A（图标 + 名称 #F2F2F2）· 内容区 #0B0D0E · 控制按钮 24×24 r4 + 倍速 1x▾ · 时间 #5C5C63 ·
          进度条（轨道 #17191A + 填充 #8894AE + 白游标 2×10）。按钮全部真实可用：播放 / 暂停、静音、重置（音频）、循环 / 全屏（视频）、
          倍速菜单、点击或拖动进度条跳转（聚焦后 ← → 每次 5 秒）
        </p>
        <AVLive />

        <h2>Tool Header 工具栏（1400×52）</h2>
        <p className="sub">
          #17191A · r16 · pad 12×20 · 左：返回(#8894AE 箭头 + #F2F2F2) | 标题 #FFF + 填充/瀑布切换（#101112 底、选中 #242628）·
          右：上传 / 下载 / 重置(12) / 删除 图标按钮 #AAAAAA | 预览开关（#242628 r8）+ 应用布局主按钮 #006AFF
        </p>
        <ToolHeaderLive />

        <h2>编辑页 · 拖放 / 预览（ToolHeader + Toolbar + ToolCanvas + 组件设置）</h2>
        <p className="sub">
          从左侧拖「容器」或组件到画布：空画布整块变 Active（#51A2FF 描边 + 8% 蓝）· 组件可在容器内 / 跨容器移动，落点是 2px 蓝线 ·
          拖到另一个组件中部 = 交换（目标显示 Swap）· 拖到容器头部 / 底边 / 列两侧 = 移出容器，落点是 2px 绿条，放下后新建容器 ·
          拖容器头部可移动整个容器 · 原地留 Ghost（#17191A，内容 40%）· 点「联动」跳到被联动的组件并闪一下蓝色定位描边
          <br />
          顶部「预览」开关 = 预览模式：组件渲染真实内容（文本 / 图片 / 音视频播放器 / PDF），容器最小高 128、组件最小高 96，不能拖放 ·
          编辑和预览都能点选一个组件，在右侧面板开关「展示标题」控制它名字那一行
        </p>
        <div className="sub2">有内容</div>
        <EditPage seed={SEED} />
        <div className="sub2">空画布</div>
        <EditPage seed={[]} />
      </div>
    </div>
  );
}
