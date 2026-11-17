import { forwardRef, useId, useState } from 'react';
import { cx } from '../../utils/cx';
import { useSlideIndicator } from '../../utils/useSlideIndicator';
import { ArrowLeftIcon, DownloadTrayIcon, ResetIcon, TrashLargeIcon, UploadIcon, WidgetIcon } from '../../icons';
import { Toggle } from '../toggle';
import type { ToolHeaderAction, ToolHeaderProps, ToolHeaderTab } from './interface';
import '../iconbutton/iconbutton.css';
import './toolheader.css';

const DEFAULT_ACTIONS: ToolHeaderAction[] = [
  { key: 'upload', icon: <UploadIcon />, label: '上传' },
  { key: 'download', icon: <DownloadTrayIcon />, label: '下载' },
  { key: 'reset', icon: <ResetIcon />, label: '重置', small: true },
  { key: 'delete', icon: <TrashLargeIcon />, label: '删除' },
];

const toTab = (t: string | ToolHeaderTab): ToolHeaderTab => (typeof t === 'string' ? { key: t, label: t } : t);

/**
 * Tool page header toolbar (Figma 2178:26403): back + title + fill/waterfall tabs on the left,
 * icon actions + preview switch + 应用布局 primary button on the right.
 */
export const ToolHeader = forwardRef<HTMLDivElement, ToolHeaderProps>(function ToolHeader(
  {
    backLabel = '返回',
    onBack,
    title,
    tabs,
    activeTab,
    defaultActiveTab,
    onTabChange,
    actions = DEFAULT_ACTIONS,
    onAction,
    previewLabel = '预览',
    preview,
    defaultPreview = false,
    onPreviewChange,
    primaryText = '应用布局',
    primaryIcon = <WidgetIcon />,
    primaryDisabled,
    onPrimaryClick,
    className,
    ...rest
  },
  ref,
) {
  const tabList = (tabs ?? []).map(toTab);
  const [innerTab, setInnerTab] = useState(defaultActiveTab ?? tabList[0]?.key);
  const current = activeTab !== undefined ? activeTab : innerTab;
  const activeIndex = tabList.findIndex((t) => t.key === current);
  // same sliding pill as Switcher: one indicator moves under the active tab
  const { containerRef: tabsRef, setItemRef, indicatorStyle } = useSlideIndicator(activeIndex, 'fill', [tabList.length]);
  const selectTab = (key: string) => {
    if (key === current) return;
    if (activeTab === undefined) setInnerTab(key);
    onTabChange?.(key);
  };

  const previewId = useId();
  const showBack = backLabel !== null;
  const showTitle = title != null;
  const showPreview = previewLabel !== null;
  const showPrimary = primaryText !== null;

  return (
    <div ref={ref} className={cx('m-toolhdr', className)} {...rest}>
      <div className="m-toolhdr__group">
        {showBack && (
          <button type="button" className="m-toolhdr__back" onClick={onBack}>
            <span className="m-toolhdr__back-ic">
              <ArrowLeftIcon />
            </span>
            {backLabel}
          </button>
        )}
        {showBack && showTitle && <span className="m-toolhdr__vdiv" />}
        {showTitle && <span className="m-toolhdr__title">{title}</span>}
        {tabList.length > 0 && (
          <div ref={tabsRef} className="m-toolhdr__tabs m-toolhdr__tabs--slide" role="tablist">
            <span className="m-toolhdr__ind" style={indicatorStyle} />
            {tabList.map((t, i) => (
              <button
                key={t.key}
                ref={setItemRef(i)}
                type="button"
                role="tab"
                aria-selected={t.key === current}
                disabled={t.disabled}
                className={cx('m-toolhdr__tab', t.key === current && 'is-active')}
                onClick={() => selectTab(t.key)}
              >
                {t.label}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="m-toolhdr__group">
        {actions.length > 0 && (
          <div className="m-toolhdr__icons">
            {actions.map((a) => (
              <button
                key={a.key}
                type="button"
                className="m-iconbtn m-iconbtn--default"
                aria-label={a.label}
                disabled={a.disabled}
                onClick={(e) => {
                  a.onClick?.(e);
                  onAction?.(a.key);
                }}
              >
                <span className={cx('m-ic', a.small && 'm-ic--sm')}>{a.icon}</span>
              </button>
            ))}
          </div>
        )}
        {actions.length > 0 && (showPreview || showPrimary) && <span className="m-toolhdr__vdiv" />}
        {showPreview && (
          <div className="m-toolhdr__preview">
            <label className="m-toolhdr__preview-label" htmlFor={previewId}>
              {previewLabel}
            </label>
            <Toggle id={previewId} checked={preview} defaultChecked={defaultPreview} onChange={onPreviewChange} />
          </div>
        )}
        {showPrimary && (
          <button type="button" className="m-toolhdr__primary" disabled={primaryDisabled} onClick={onPrimaryClick}>
            {primaryIcon != null && <span className="m-toolhdr__primary-ic">{primaryIcon}</span>}
            {primaryText}
          </button>
        )}
      </div>
    </div>
  );
});
