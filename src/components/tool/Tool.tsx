import { forwardRef, useState, type ComponentType, type Key } from 'react';
import {
  ToolTypeAudioIcon,
  ToolTypeImageIcon,
  ToolTypeMarkdownIcon,
  ToolTypePdfIcon,
  ToolTypeTextIcon,
  ToolTypeVideoIcon,
} from '../../icons';
import { cx } from '../../utils/cx';
import type { ToolbarProps, ToolItemProps, ToolType, ToolTypeIconProps } from './interface';
import './tool.css';

const GLYPH: Record<ToolType, ComponentType> = {
  markdown: ToolTypeMarkdownIcon,
  image: ToolTypeImageIcon,
  audio: ToolTypeAudioIcon,
  pdf: ToolTypePdfIcon,
  video: ToolTypeVideoIcon,
  text: ToolTypeTextIcon,
};

/** Tool type icon (Figma 2178:26697): 28×28 r4 gradient tile, 12px #AAAAAA glyph. */
export const ToolTypeIcon = forwardRef<HTMLSpanElement, ToolTypeIconProps>(function ToolTypeIcon(
  { type, className, ...rest },
  ref,
) {
  const Glyph = GLYPH[type];
  return (
    <span ref={ref} className={cx('m-tooltype', className)} {...rest}>
      <span className="m-tooltype__ic">
        <Glyph />
      </span>
    </span>
  );
});

/** Tool operating-panel item (Figma 2185:26771): h36, icon16 + label14. Rest / Hover / Select. */
export const ToolItem = forwardRef<HTMLButtonElement, ToolItemProps>(function ToolItem(
  { icon, label, selected = false, className, ...rest },
  ref,
) {
  return (
    <button
      ref={ref}
      type="button"
      aria-pressed={selected ? true : undefined}
      className={cx(
        'm-toolitem',
        selected === true && 'is-select',
        selected === 'text' && 'is-select-text',
        className,
      )}
      {...rest}
    >
      <span className="m-toolitem__ic">{icon}</span>
      {label}
    </button>
  );
});

/** Default tool toolbar (Figma 默认工具栏 2178:26358): 150 wide left rail of ToolItems with dividers. */
export const Toolbar = forwardRef<HTMLDivElement, ToolbarProps>(function Toolbar(
  { items, activeKey, defaultActiveKey = null, onChange, className, ...rest },
  ref,
) {
  const isControlled = activeKey !== undefined;
  const [innerKey, setInnerKey] = useState<Key | null>(defaultActiveKey);
  const current = isControlled ? activeKey : innerKey;

  return (
    <div ref={ref} className={cx('m-toolbar', className)} {...rest}>
      {items.map((it, i) => {
        if (it.type === 'divider') return <div key={it.key ?? `divider-${i}`} className="m-toolbar__divider" role="separator" />;
        return (
          <ToolItem
            key={it.key}
            icon={it.icon}
            label={it.label}
            selected={it.key === current ? 'text' : false}
            onClick={() => {
              if (!isControlled) setInnerKey(it.key);
              onChange?.(it.key);
            }}
          />
        );
      })}
    </div>
  );
});
