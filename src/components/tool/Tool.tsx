import {
  forwardRef,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentType,
  type Key,
  type ReactNode,
} from 'react';
import { createPortal } from 'react-dom';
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

/** dataTransfer type set by a Toolbar drag. The value is the item key as a string. */
export const TOOL_DRAG_TYPE = 'application/x-molar-tool';

// 1×1 transparent GIF. Replaces the browser's own drag snapshot so only the styled ghost shows.
// Loaded ahead of the first drag: an image that has not decoded yet is ignored by setDragImage.
let blankDragImage: HTMLImageElement | undefined;
function getBlankDragImage() {
  if (!blankDragImage) {
    blankDragImage = new Image();
    blankDragImage.src = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
  }
  return blankDragImage;
}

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

/** Tool operating-panel item (Figma 2185:26771): h36, icon16 + label14. Rest / Hover / Select / dragging. */
export const ToolItem = forwardRef<HTMLButtonElement, ToolItemProps>(function ToolItem(
  { icon, label, selected = false, dragging = false, className, ...rest },
  ref,
) {
  return (
    <button
      ref={ref}
      type="button"
      aria-pressed={selected || undefined}
      className={cx('m-toolitem', selected && !dragging && 'is-select', dragging && 'is-dragging', className)}
      {...rest}
    >
      <span className="m-toolitem__ic">{icon}</span>
      {label}
    </button>
  );
});

interface DragState {
  key: Key;
  icon: ReactNode;
  label: ReactNode;
  width: number;
}

/** Default tool toolbar (Figma 默认工具栏 2178:26358): 150 wide left rail of ToolItems with dividers. */
export const Toolbar = forwardRef<HTMLDivElement, ToolbarProps>(function Toolbar(
  { items, activeKey, defaultActiveKey = null, onChange, draggable = true, className, ...rest },
  ref,
) {
  const isControlled = activeKey !== undefined;
  const [innerKey, setInnerKey] = useState<Key | null>(defaultActiveKey);
  const current = isControlled ? activeKey : innerKey;

  const [drag, setDrag] = useState<DragState | null>(null);
  const dragging = useRef(false);
  const ghostRef = useRef<HTMLDivElement>(null);
  // Pointer position + the pointer's offset inside the item, so the ghost keeps its grab point.
  const pos = useRef({ x: 0, y: 0, dx: 0, dy: 0 });

  const select = (key: Key) => {
    if (!isControlled) setInnerKey(key);
    onChange?.(key);
  };

  const placeGhost = () => {
    const p = pos.current;
    if (ghostRef.current) ghostRef.current.style.transform = `translate(${p.x - p.dx}px, ${p.y - p.dy}px)`;
  };

  useEffect(() => {
    if (draggable) getBlankDragImage();
  }, [draggable]);

  useLayoutEffect(placeGhost, [drag]);

  // `dragover` rather than `drag`: Firefox reports 0,0 coordinates on `drag`.
  useEffect(() => {
    if (!drag) return;
    const move = (e: DragEvent) => {
      pos.current.x = e.clientX;
      pos.current.y = e.clientY;
      placeGhost();
    };
    document.addEventListener('dragover', move);
    return () => document.removeEventListener('dragover', move);
  }, [drag]);

  return (
    <div ref={ref} className={cx('m-toolbar', className)} {...rest}>
      {items.map((it, i) => {
        if (it.type === 'divider') return <div key={it.key ?? `divider-${i}`} className="m-toolbar__divider" role="separator" />;
        return (
          <ToolItem
            key={it.key}
            icon={it.icon}
            label={it.label}
            selected={it.key === current}
            dragging={drag?.key === it.key}
            onClick={() => select(it.key)}
            draggable={draggable || undefined}
            onDragStart={
              draggable
                ? (e) => {
                    const r = e.currentTarget.getBoundingClientRect();
                    pos.current = { x: e.clientX, y: e.clientY, dx: e.clientX - r.left, dy: e.clientY - r.top };
                    e.dataTransfer.setData(TOOL_DRAG_TYPE, String(it.key));
                    e.dataTransfer.effectAllowed = 'copy';
                    e.dataTransfer.setDragImage(getBlankDragImage(), 0, 0);
                    dragging.current = true;
                    const next = { key: it.key, icon: it.icon, label: it.label, width: r.width };
                    // Re-render on the next frame: Chrome can cancel a drag whose DOM changes inside dragstart.
                    requestAnimationFrame(() => {
                      if (dragging.current) setDrag(next);
                    });
                  }
                : undefined
            }
            onDragEnd={
              draggable
                ? () => {
                    dragging.current = false;
                    setDrag(null);
                  }
                : undefined
            }
          />
        );
      })}
      {drag &&
        createPortal(
          <div
            ref={ghostRef}
            className="m-toolitem is-select m-toolitem--ghost"
            style={{ width: drag.width }}
            aria-hidden
          >
            <span className="m-toolitem__ic">{drag.icon}</span>
            {drag.label}
          </div>,
          document.body,
        )}
    </div>
  );
});
