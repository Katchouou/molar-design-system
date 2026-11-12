import { useState } from 'react';
import { Button, Dialog, toast } from '../../src';
import { DialogBox } from '../../src/components/dialog/Dialog';

// Same sections as reference/examples/_accept-dialog.html, followed by live dialogs.
export function DialogDemo() {
  const [open, setOpen] = useState<null | 'leave' | 'remove' | 'team' | 'share'>(null);
  const close = () => setOpen(null);

  return (
    <div className="demo-dialog">
      <div className="wrap" id="ref-specimens">
        <h1>Dialog 对话框 · 验收（2125:2019 / 2991:58405）</h1>
        <p className="sub">bg #242628 · r8 · 阴影 y8 blur8.3 · 标题16/600 · Small总高204(header56+body84+footer64) · <b>divider 默认隐藏</b>,仅内容面板型等个别情况显示(#323638)</p>
        <h2>Dialog · Title small（560，纯文字，无分隔线）</h2>
        <DialogBox status="warning" title="确认离开当前页面？" cancelText="留在此页" okText="离开">
          当前页面有未保存的修改，直接离开将丢失这些更改。
        </DialogBox>
        <h2>Dialog · Title Large（480，内容面板，显示上下分隔线）</h2>
        <DialogBox size="large" showDividers title="确认离开当前页面？" subtitle="仅显示当前任务可用团队" cancelText="留在此页" />
      </div>

      <div className="wrap">
        <h2>交互示例(点 ✕、取消、按 Esc 关闭;点遮罩不关闭)</h2>
        <div className="m-row" style={{ gap: 12 }}>
          <Button onClick={() => setOpen('leave')}>Small · warning</Button>
          <Button onClick={() => setOpen('remove')}>Small · error</Button>
          <Button onClick={() => setOpen('team')}>Large · 内容面板</Button>
          <Button onClick={() => setOpen('share')}>Large · 自定义 footer</Button>
        </div>
      </div>

      <Dialog
        open={open === 'leave'}
        onClose={close}
        status="warning"
        title="确认离开当前页面？"
        cancelText="留在此页"
        okText="离开"
        onOk={close}
      >
        当前页面有未保存的修改，直接离开将丢失这些更改。
      </Dialog>

      <Dialog
        open={open === 'remove'}
        onClose={close}
        status="error"
        title="确认移出成员？"
        okText="确认"
        onOk={() => {
          close();
          toast.success('已移出 2 位成员');
        }}
      >
        确认从「点云标注小组」移出所选 2 位成员？
      </Dialog>

      <Dialog
        open={open === 'team'}
        onClose={close}
        size="large"
        showDividers
        title="分配团队"
        subtitle="仅显示当前任务可用团队"
        onOk={close}
      >
        <div style={{ padding: 12, color: 'var(--molar-system-neutral-foreground-3)' }}>面板内容(列表、表格等)</div>
      </Dialog>

      <Dialog
        open={open === 'share'}
        onClose={close}
        size="large"
        title="分享此任务"
        footer={
          <Button variant="primary" onClick={() => { close(); toast.success('链接已复制'); }}>
            复制链接
          </Button>
        }
      >
        <div style={{ padding: 12, color: 'var(--molar-system-neutral-foreground-3)' }}>People in this team</div>
      </Dialog>
    </div>
  );
}
