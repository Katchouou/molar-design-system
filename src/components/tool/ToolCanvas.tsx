import {
  forwardRef,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type DragEvent as ReactDragEvent,
  type MouseEvent as ReactMouseEvent,
} from 'react';
import { createPortal } from 'react-dom';
import { cx } from '../../utils/cx';
import type {
  ToolCanvasColumn,
  ToolCanvasContainer,
  ToolCanvasDropKind,
  ToolCanvasItem,
  ToolCanvasProps,
  ToolComponentState,
  ToolLinkProps,
  ToolType,
} from './interface';
import { TOOL_DRAG_TYPE, TYPE_NAME, getBlankDragImage, toolbarDrag } from './shared';
import { ToolComponent, ToolContainer } from './ToolContainer';
import { ToolPreview } from './ToolPreview';
import './tool.css';

/** dataTransfer type of a drag that starts on the canvas (moving a component or a container). */
const CANVAS_DRAG_TYPE = 'application/x-molar-tool-canvas';
const TOOL_TYPES: ToolType[] = ['markdown', 'image', 'audio', 'pdf', 'video', 'text'];
/** Pointer this close (px) to a column side drops into a new column there. */
const EDGE = 16;
/** Pointer this close (px) to a container bottom drops into a new container below it. */
const RIM = 8;
/** Middle share of a component that means "swap" when a component is dragged onto it. */
const SWAP_FROM = 0.25;
const SWAP_TO = 0.75;

function defaultResolve(key: string): ToolCanvasDropKind {
  if (key === 'container') return 'container';
  return (TOOL_TYPES as string[]).includes(key) ? (key as ToolType) : null;
}

/** What is being dragged. */
type Source =
  | { kind: 'item'; key: string } // a component on the canvas
  | { kind: 'box'; key: string } // a container on the canvas
  | { kind: 'tool'; type: ToolType } // a tool from the Toolbar
  | { kind: 'newbox' }; // 容器 from the Toolbar

/** Where it lands. */
type Target =
  | { t: 'empty' } // empty canvas → new column + container
  | { t: 'insert'; ctn: string; index: number } // into a container, between components (blue line)
  | { t: 'swap'; item: string } // swap with that component
  | { t: 'box'; col: string; index: number } // new container in a column (green line)
  | { t: 'col'; index: number }; // new column (green line)

interface Hit {
  target: Target;
  /** Drop line in canvas coordinates. `out` = green (outside containers), else blue. */
  bar?: { out: boolean; x: number; y: number; w: number; h: number };
}

interface Ghost {
  kind: 'item' | 'box';
  key: string;
  w: number;
  h: number;
}

const clamp = (v: number, min: number, max: number) => Math.min(Math.max(v, min), max);

/** Insert `item` at `index` of `list` and drop `remove` (by identity), without index shifts. */
function insertAt<T>(list: T[], index: number, item: T, remove?: T): T[] {
  const hole = {} as T;
  return [...list.slice(0, index), hole, ...list.slice(index)]
    .filter((x) => x !== remove)
    .map((x) => (x === hole ? item : x));
}

function mapItems(layout: ToolCanvasColumn[], fn: (items: ToolCanvasItem[]) => ToolCanvasItem[]) {
  return layout.map((col) => ({ ...col, containers: col.containers.map((ctn) => ({ ...ctn, items: fn(ctn.items) })) }));
}

function findItem(layout: ToolCanvasColumn[], key: string) {
  for (const col of layout) for (const ctn of col.containers) for (const it of ctn.items) if (it.key === key) return it;
  return undefined;
}

function findBox(layout: ToolCanvasColumn[], key: string) {
  for (const col of layout) for (const ctn of col.containers) if (ctn.key === key) return ctn;
  return undefined;
}

/** New keys / names that are free in `layout`: `text-1`, `Text_1`, `Container_2` … */
function maker(layout: ToolCanvasColumn[]) {
  const keys = new Set<string>();
  const names = new Set<string>();
  for (const col of layout) {
    keys.add(col.key);
    for (const ctn of col.containers) {
      keys.add(ctn.key);
      names.add(ctn.name);
      for (const it of ctn.items) {
        keys.add(it.key);
        names.add(it.name);
      }
    }
  }
  const free = (set: Set<string>, p: string, sep: string) => {
    let n = 1;
    while (set.has(`${p}${sep}${n}`)) n++;
    set.add(`${p}${sep}${n}`);
    return `${p}${sep}${n}`;
  };
  const key = (p: string) => free(keys, p, '-');
  return {
    key,
    item: (type: ToolType): ToolCanvasItem => ({ key: key(type), type, name: free(names, TYPE_NAME[type], '_') }),
    box: (items: ToolCanvasItem[]): ToolCanvasContainer => ({ key: key('container'), name: free(names, 'Container', '_'), items }),
  };
}

/** Apply a drop. Returns the new layout and the key to select (the placed component, or the container). */
function place(layout: ToolCanvasColumn[], src: Source, target: Target) {
  const make = maker(layout);
  const srcItem = src.kind === 'item' ? findItem(layout, src.key) : undefined;
  const srcBox = src.kind === 'box' ? findBox(layout, src.key) : undefined;

  if (target.t === 'swap') {
    const other = findItem(layout, target.item);
    const next = mapItems(layout, (items) => items.map((i) => (i === srcItem ? other! : i === other ? srcItem! : i)));
    return { next, placed: src.kind === 'item' ? src.key : null };
  }

  const item = srcItem ?? (src.kind === 'tool' ? make.item(src.type) : undefined);
  if (target.t === 'insert') {
    const next = layout.map((col) => ({
      ...col,
      containers: col.containers.map((ctn) => ({
        ...ctn,
        items: ctn.key === target.ctn ? insertAt(ctn.items, target.index, item!, srcItem) : ctn.items.filter((i) => i !== srcItem),
      })),
    }));
    return { next, placed: item?.key ?? null };
  }

  // A component moved out of its container leaves the container behind (empty).
  const stripped = srcItem ? mapItems(layout, (items) => items.filter((i) => i !== srcItem)) : layout;
  const box = srcBox ?? make.box(item ? [item] : []);
  const placed = item ? item.key : box.key;
  if (target.t === 'empty') return { next: [{ key: make.key('column'), containers: [box] }], placed };

  let next: ToolCanvasColumn[];
  if (target.t === 'box') {
    next = stripped.map((col) => ({
      ...col,
      containers:
        col.key === target.col ? insertAt(col.containers, target.index, box, srcBox) : col.containers.filter((k) => k !== srcBox),
    }));
  } else {
    const fresh: ToolCanvasColumn = { key: make.key('column'), containers: [box] };
    next = insertAt(stripped, target.index, fresh).map((col) =>
      col === fresh || !srcBox ? col : { ...col, containers: col.containers.filter((k) => k !== srcBox) },
    );
  }
  // A column whose last container moved away goes away too.
  return { next: next.filter((col) => col.containers.length > 0), placed };
}

/**
 * Tool canvas (Figma 编辑-拖动添加组件/容器 · 容器内移动/交换组件 · 移动组件至容器外): columns of
 * containers holding components. Takes Toolbar drops; components and containers can be dragged.
 */
export const ToolCanvas = forwardRef<HTMLDivElement, ToolCanvasProps>(function ToolCanvas(
  {
    value,
    defaultValue,
    onChange,
    selectedKey,
    defaultSelectedKey = null,
    onSelect,
    resolveToolbarKey = defaultResolve,
    emptyText = '从左侧拖入组件，或拖到画布空白处新建容器',
    mode = 'edit',
    className,
    onClick,
    onDragOver,
    onDragLeave,
    onDrop,
    ...rest
  },
  ref,
) {
  const preview = mode === 'preview';
  const isControlled = value !== undefined;
  const [innerValue, setInnerValue] = useState<ToolCanvasColumn[]>(defaultValue ?? []);
  const layout = isControlled ? value : innerValue;

  const isSelControlled = selectedKey !== undefined;
  const [innerSel, setInnerSel] = useState<string | null>(defaultSelectedKey);
  const sel = isSelControlled ? selectedKey : innerSel;

  const rootRef = useRef<HTMLDivElement | null>(null);
  const setRoot = (el: HTMLDivElement | null) => {
    rootRef.current = el;
    if (typeof ref === 'function') ref(el);
    else if (ref) ref.current = el;
  };

  // canvas drag source (null for Toolbar drags, which are read from `toolbarDrag`)
  const srcRef = useRef<Source | null>(null);
  const [ghost, setGhost] = useState<Ghost | null>(null);
  const ghostRef = useRef<HTMLDivElement>(null);
  const pos = useRef({ x: 0, y: 0, dx: 0, dy: 0 });
  const [hit, setHitState] = useState<Hit | null>(null);
  const hitSig = useRef('null');
  const [locate, setLocate] = useState<string | null>(null);
  const locateTimer = useRef<number>();

  const commit = (next: ToolCanvasColumn[]) => {
    if (!isControlled) setInnerValue(next);
    onChange?.(next);
  };
  const select = (key: string | null) => {
    if (!isSelControlled) setInnerSel(key);
    onSelect?.(key);
  };
  // dragover fires every few ms: only re-render when the drop spot changes
  const setHit = (h: Hit | null) => {
    const sig = JSON.stringify(h);
    if (sig === hitSig.current) return;
    hitSig.current = sig;
    setHitState(h);
  };
  const endDrag = () => {
    srcRef.current = null;
    setGhost(null);
    setHit(null);
  };

  const placeGhost = () => {
    const p = pos.current;
    if (ghostRef.current) ghostRef.current.style.transform = `translate(${p.x - p.dx}px, ${p.y - p.dy}px)`;
  };
  useLayoutEffect(placeGhost, [ghost]);
  // `dragover` rather than `drag`: Firefox reports 0,0 coordinates on `drag`.
  useEffect(() => {
    if (!ghost) return;
    const move = (e: DragEvent) => {
      pos.current.x = e.clientX;
      pos.current.y = e.clientY;
      placeGhost();
    };
    document.addEventListener('dragover', move);
    return () => document.removeEventListener('dragover', move);
  }, [ghost]);

  // A drag that ends anywhere (Toolbar drag cancelled, canvas drag dropped outside) clears the drop spot.
  useEffect(() => {
    getBlankDragImage();
    document.addEventListener('dragend', endDrag);
    return () => {
      document.removeEventListener('dragend', endDrag);
      window.clearTimeout(locateTimer.current);
    };
  }, []);

  const elements = () => {
    const map = new Map<string, HTMLElement>();
    rootRef.current?.querySelectorAll<HTMLElement>('[data-col],[data-ctn],[data-item]').forEach((el) => {
      const k = el.dataset.col ?? el.dataset.ctn ?? el.dataset.item;
      if (k != null) map.set(k, el);
    });
    return map;
  };

  const sourceOf = (e: ReactDragEvent): Source | null => {
    if (srcRef.current) return srcRef.current;
    if (!e.dataTransfer.types.includes(TOOL_DRAG_TYPE) || toolbarDrag.key == null) return null;
    const kind = resolveToolbarKey(toolbarDrag.key);
    if (!kind) return null;
    return kind === 'container' ? { kind: 'newbox' } : { kind: 'tool', type: kind };
  };

  /** Drop spot under the pointer, or null when the drop would change nothing. */
  const hitTest = (x: number, y: number, src: Source): Hit | null => {
    const root = rootRef.current;
    if (!root) return null;
    if (!layout.length) return { target: { t: 'empty' } };
    if (src.kind === 'item' && !findItem(layout, src.key)) return null;
    const c = root.getBoundingClientRect();
    const els = elements();
    const rect = (key: string) => els.get(key)!.getBoundingClientRect();
    const cols = layout.map((col) => ({ col, r: rect(col.key) }));

    let ci = cols.findIndex(({ r }) => x >= r.left && x <= r.right);
    if (ci < 0) {
      // in the gap between columns or the canvas padding: nearest column
      const dist = cols.map(({ r }) => Math.min(Math.abs(x - r.left), Math.abs(x - r.right)));
      ci = dist.indexOf(Math.min(...dist));
    }
    const { col, r: cr } = cols[ci];

    const colHit = (index: number): Hit | null => {
      if (src.kind === 'box') {
        const from = layout.findIndex((k) => k.containers.some((b) => b.key === src.key));
        if (from >= 0 && layout[from].containers.length === 1 && (index === from || index === from + 1)) return null;
      }
      const first = cols[0].r;
      const last = cols[cols.length - 1].r;
      const lx =
        index === 0 ? first.left : index === cols.length ? last.right - 2 : (cols[index - 1].r.right + cols[index].r.left) / 2 - 1;
      return { target: { t: 'col', index }, bar: { out: true, x: lx - c.left, y: cr.top - c.top, w: 2, h: cr.height } };
    };
    if (x - cr.left < EDGE) return colHit(ci);
    if (cr.right - x < EDGE) return colHit(ci + 1);

    const boxes = col.containers.map((ctn) => ({ ctn, el: els.get(ctn.key)!, r: rect(ctn.key) }));
    const boxHit = (index: number): Hit | null => {
      if (src.kind === 'box') {
        const from = col.containers.findIndex((k) => k.key === src.key);
        if (from >= 0 && (index === from || index === from + 1)) return null;
      }
      const edge = index < boxes.length ? boxes[index].r.top : boxes[boxes.length - 1].r.bottom;
      return {
        target: { t: 'box', col: col.key, index },
        bar: { out: true, x: cr.left - c.left, y: clamp(edge - 1, cr.top, cr.bottom - 2) - c.top, w: cr.width, h: 2 },
      };
    };

    let bi = boxes.findIndex(({ r }) => y >= r.top && y < r.bottom);
    if (bi < 0) bi = y < boxes[0].r.top ? 0 : boxes.length - 1;
    const { ctn, el, r: br } = boxes[bi];
    // containers only go between containers
    if (src.kind === 'box' || src.kind === 'newbox') return boxHit(y < br.top + br.height / 2 ? bi : bi + 1);
    // header → new container above; bottom rim → new container below
    const head = (el.firstElementChild as HTMLElement).getBoundingClientRect();
    if (y < head.bottom) return boxHit(bi);
    if (br.bottom - y < RIM) return boxHit(bi + 1);
    // empty container: its placeholder shows Active, no line
    if (!ctn.items.length) return { target: { t: 'insert', ctn: ctn.key, index: 0 } };

    const items = ctn.items.map((it) => ({ it, r: rect(it.key) }));
    let ii = items.findIndex(({ r }) => y >= r.top && y < r.bottom);
    if (ii < 0) ii = y < items[0].r.top ? 0 : items.length - 1;
    const { it, r: ir } = items[ii];
    const rel = (y - ir.top) / ir.height;
    if (src.kind === 'item') {
      if (it.key === src.key) return null;
      if (rel > SWAP_FROM && rel < SWAP_TO) return { target: { t: 'swap', item: it.key } };
    }
    const index = rel < 0.5 ? ii : ii + 1;
    if (src.kind === 'item') {
      const from = ctn.items.findIndex((i) => i.key === src.key);
      if (from >= 0 && (index === from || index === from + 1)) return null;
    }
    const edge = index < items.length ? items[index].r.top : items[items.length - 1].r.bottom;
    const body = (el.lastElementChild as HTMLElement).getBoundingClientRect();
    return {
      target: { t: 'insert', ctn: ctn.key, index },
      bar: { out: false, x: cr.left - c.left, y: clamp(edge - 1, body.top, body.bottom - 2) - c.top, w: cr.width, h: 2 },
    };
  };

  const handleDragOver = (e: ReactDragEvent<HTMLDivElement>) => {
    onDragOver?.(e);
    if (preview) return;
    const src = sourceOf(e);
    if (!src) return;
    const h = hitTest(e.clientX, e.clientY, src);
    setHit(h);
    if (!h) return; // no preventDefault: the browser shows "not allowed"
    e.preventDefault();
    e.dataTransfer.dropEffect = src.kind === 'item' || src.kind === 'box' ? 'move' : 'copy';
  };

  const handleDragLeave = (e: ReactDragEvent<HTMLDivElement>) => {
    onDragLeave?.(e);
    const r = e.currentTarget.getBoundingClientRect();
    if (e.clientX <= r.left || e.clientX >= r.right || e.clientY <= r.top || e.clientY >= r.bottom) setHit(null);
  };

  const handleDrop = (e: ReactDragEvent<HTMLDivElement>) => {
    onDrop?.(e);
    if (preview) return;
    const src = sourceOf(e);
    const h = src && hitTest(e.clientX, e.clientY, src);
    // The dragged node may be re-mounted by the move, so its dragend may never arrive: clean up here.
    endDrag();
    if (!src || !h) return;
    e.preventDefault();
    const { next, placed } = place(layout, src, h.target);
    commit(next);
    if (placed) select(placed);
  };

  const startDrag = (e: ReactDragEvent<HTMLElement>, s: Source & { kind: 'item' | 'box' }, el: HTMLElement) => {
    e.stopPropagation();
    const r = el.getBoundingClientRect();
    pos.current = { x: e.clientX, y: e.clientY, dx: e.clientX - r.left, dy: e.clientY - r.top };
    e.dataTransfer.setData(CANVAS_DRAG_TYPE, s.key);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setDragImage(getBlankDragImage(), 0, 0);
    srcRef.current = s;
    // Re-render on the next frame: Chrome can cancel a drag whose DOM changes inside dragstart.
    requestAnimationFrame(() => {
      if (srcRef.current === s) setGhost({ kind: s.kind, key: s.key, w: r.width, h: r.height });
    });
  };

  const goTo = (key: string) => {
    const el = elements().get(key);
    if (!el) return;
    el.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' });
    // remove then re-add the class so a second click replays the outline
    setLocate(null);
    requestAnimationFrame(() => {
      void el.offsetWidth;
      setLocate(key);
    });
    window.clearTimeout(locateTimer.current);
    locateTimer.current = window.setTimeout(() => setLocate(null), 1600);
  };

  const closeBox = (box: ToolCanvasContainer) => {
    commit(
      layout
        .map((col) => ({ ...col, containers: col.containers.filter((k) => k.key !== box.key) }))
        .filter((col) => col.containers.length > 0),
    );
    if (sel === box.key || box.items.some((i) => i.key === sel)) select(null);
  };

  const linkOf = (it: ToolCanvasItem, live: boolean): ToolLinkProps | undefined => {
    const to = it.link != null ? findItem(layout, it.link) : undefined;
    if (!to) return undefined;
    return {
      type: to.type,
      name: to.name,
      tabIndex: live ? undefined : -1,
      onClick: live
        ? (e: ReactMouseEvent) => {
            e.stopPropagation();
            goTo(to.key);
          }
        : undefined,
    };
  };

  const stateOf = (it: ToolCanvasItem, boxDragged: boolean): ToolComponentState => {
    if (boxDragged || (ghost?.kind === 'item' && ghost.key === it.key)) return 'ghost';
    if (hit?.target.t === 'swap' && hit.target.item === it.key) return 'swap';
    return sel === it.key ? 'select' : 'rest';
  };

  const target = hit?.target;
  const ghostItem = ghost?.kind === 'item' ? findItem(layout, ghost.key) : undefined;
  const ghostBox = ghost?.kind === 'box' ? findBox(layout, ghost.key) : undefined;

  return (
    <div
      ref={setRoot}
      className={cx('m-toolcanvas', preview && 'm-toolcanvas--preview', className)}
      {...rest}
      onClick={(e) => {
        onClick?.(e);
        select(null);
      }}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      {layout.length === 0 ? (
        <div className={cx('m-toolcanvas__empty', target?.t === 'empty' && 'is-active')}>{emptyText}</div>
      ) : (
        layout.map((col) => (
          <div key={col.key} className="m-toolcanvas__col" data-col={col.key}>
            {col.containers.map((ctn) => {
              const boxDragged = ghost?.kind === 'box' && ghost.key === ctn.key;
              return (
                <ToolContainer
                  key={ctn.key}
                  data-ctn={ctn.key}
                  fill
                  name={ctn.name}
                  selected={sel === ctn.key}
                  className={cx(boxDragged && 'is-dragging', locate === ctn.key && 'is-locate')}
                  onClose={() => closeBox(ctn)}
                  onClick={(e) => e.stopPropagation()}
                  headerProps={{
                    draggable: !preview,
                    onDragStart: preview
                      ? undefined
                      : (e) => startDrag(e, { kind: 'box', key: ctn.key }, e.currentTarget.parentElement!),
                    // the close × sits in the header: closing must not re-select the closed box
                    onClick: (e) => {
                      if (!(e.target as HTMLElement).closest('.m-toolctn-box__close')) select(ctn.key);
                    },
                  }}
                >
                  {preview ? (
                    ctn.items.length ? (
                      ctn.items.map((it) => (
                        <ToolPreview
                          key={it.key}
                          data-item={it.key}
                          fill
                          type={it.type}
                          name={it.name}
                          showName={it.showName ?? true}
                          src={it.src}
                          content={it.content}
                          selected={sel === it.key}
                          className={cx(locate === it.key && 'is-locate')}
                          onClick={() => select(it.key)}
                        />
                      ))
                    ) : (
                      <div className="m-toolcanvas__blank" onClick={() => select(ctn.key)}>
                        空容器
                      </div>
                    )
                  ) : ctn.items.length ? (
                    ctn.items.map((it) => (
                      <ToolComponent
                        key={it.key}
                        data-item={it.key}
                        fill
                        type={it.type}
                        name={it.name}
                        sub={it.sub}
                        link={linkOf(it, true)}
                        showName={it.showName ?? true}
                        state={stateOf(it, boxDragged)}
                        className={cx(locate === it.key && 'is-locate')}
                        draggable
                        onDragStart={(e) => startDrag(e, { kind: 'item', key: it.key }, e.currentTarget)}
                        onClick={() => select(it.key)}
                      />
                    ))
                  ) : (
                    <ToolComponent
                      fill
                      state={target?.t === 'insert' && target.ctn === ctn.key ? 'active' : 'rest'}
                      onClick={() => select(ctn.key)}
                    />
                  )}
                </ToolContainer>
              );
            })}
          </div>
        ))
      )}
      {hit?.bar && (
        <div
          className={cx('m-toolcanvas__bar', hit.bar.out && 'm-toolcanvas__bar--out')}
          style={{ left: hit.bar.x, top: hit.bar.y, width: hit.bar.w, height: hit.bar.h }}
          aria-hidden
        />
      )}
      {ghost &&
        createPortal(
          ghostItem ? (
            <ToolComponent
              ref={ghostRef}
              className="m-toolctn--float"
              style={{ width: ghost.w, height: ghost.h }}
              type={ghostItem.type}
              name={ghostItem.name}
              sub={ghostItem.sub}
              link={linkOf(ghostItem, false)}
              showName={ghostItem.showName ?? true}
              aria-hidden
            />
          ) : ghostBox ? (
            <ToolContainer
              ref={ghostRef}
              fill
              className="m-toolctn-box--float"
              style={{ width: ghost.w, height: ghost.h }}
              name={ghostBox.name}
              aria-hidden
            >
              {ghostBox.items.length ? (
                ghostBox.items.map((it) => (
                  <ToolComponent
                    key={it.key}
                    fill
                    type={it.type}
                    name={it.name}
                    sub={it.sub}
                    link={linkOf(it, false)}
                    showName={it.showName ?? true}
                  />
                ))
              ) : (
                <ToolComponent fill />
              )}
            </ToolContainer>
          ) : null,
          document.body,
        )}
    </div>
  );
});
