import { forwardRef, useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { ArrowLeftIcon, ChevronDownIcon } from '../../icons';
import { cx } from '../../utils/cx';
import type { PaginationProps } from './interface';
import './pagination.css';

type PageToken = number | 'prev-more' | 'next-more';

/** Up to 7 slots: all pages when ≤ 7, otherwise first, last, current ±1 and ellipses. */
function pageTokens(current: number, count: number): PageToken[] {
  if (count <= 7) return Array.from({ length: count }, (_, i) => i + 1);
  if (current <= 4) return [1, 2, 3, 4, 5, 'next-more', count];
  if (current >= count - 3) return [1, 'prev-more', count - 4, count - 3, count - 2, count - 1, count];
  return [1, 'prev-more', current - 1, current, current + 1, 'next-more', count];
}

export const Pagination = forwardRef<HTMLDivElement, PaginationProps>(function Pagination(
  {
    type = 'default',
    total = 0,
    pageSize = 10,
    pageCount,
    current,
    defaultCurrent = 1,
    onChange,
    showJumper = true,
    disabled = false,
    className,
    ...rest
  },
  ref,
) {
  const count = Math.max(1, pageCount ?? Math.ceil(total / pageSize));
  const isControlled = current !== undefined;
  const [inner, setInner] = useState(defaultCurrent);
  const page = Math.min(Math.max(1, isControlled ? current : inner), count);
  const [jump, setJump] = useState('');
  const isFrames = type === 'frames';

  const go = (p: number) => {
    const next = Math.min(Math.max(1, p), count);
    if (disabled || next === page) return;
    if (!isControlled) setInner(next);
    onChange?.(next);
  };

  // Frames strip: keep the active page visible when the track overflows.
  // Scrolls only the track (scrollIntoView would also scroll the page).
  const trackRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const track = trackRef.current;
    const el = track?.querySelector<HTMLElement>('.is-active');
    if (!track || !el) return;
    const left = el.offsetLeft - track.offsetLeft;
    if (left < track.scrollLeft) track.scrollLeft = left;
    else if (left + el.offsetWidth > track.scrollLeft + track.clientWidth) track.scrollLeft = left + el.offsetWidth - track.clientWidth;
  }, [isFrames, page]);

  const pageButton = (p: number) => (
    <button
      key={p}
      type="button"
      className={cx('m-pagination__page', p === page && 'is-active')}
      aria-current={p === page ? 'page' : undefined}
      disabled={disabled}
      onClick={() => go(p)}
    >
      {p}
    </button>
  );

  const onJumpKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key !== 'Enter') return;
    const n = parseInt(jump, 10);
    if (!Number.isNaN(n)) go(n);
    setJump('');
  };

  return (
    <div ref={ref} role="navigation" aria-label="分页" className={cx('m-pagination', isFrames && 'm-pagination--frames', className)} {...rest}>
      <button
        type="button"
        className="m-pagination__nav m-pagination__nav--prev"
        aria-label="上一页"
        disabled={disabled || page <= 1}
        onClick={() => go(page - 1)}
      >
        <ArrowLeftIcon />
      </button>

      {isFrames ? (
        <div ref={trackRef} className="m-pagination__track">
          {Array.from({ length: count }, (_, i) => pageButton(i + 1))}
        </div>
      ) : (
        pageTokens(page, count).map((t) =>
          typeof t === 'number' ? (
            pageButton(t)
          ) : (
            <span key={t} className="m-pagination__ellipsis" aria-hidden>
              …
            </span>
          ),
        )
      )}

      <button
        type="button"
        className="m-pagination__nav m-pagination__nav--next"
        aria-label="下一页"
        disabled={disabled || page >= count}
        onClick={() => go(page + 1)}
      >
        <ArrowLeftIcon />
      </button>

      {!isFrames && showJumper && (
        <div className="m-pagination__jump">
          <input
            className="m-pagination__jump-input"
            type="text"
            inputMode="numeric"
            placeholder="请输入"
            aria-label="跳至页码"
            value={jump}
            disabled={disabled}
            onChange={(e) => setJump(e.target.value.replace(/\D/g, ''))}
            onKeyDown={onJumpKey}
          />
          <span className="m-pagination__jump-caret">
            <ChevronDownIcon />
          </span>
        </div>
      )}
    </div>
  );
});
