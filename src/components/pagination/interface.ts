import type { HTMLAttributes } from 'react';

/**
 * `default` — table pagination (Figma 2200:40685): pages with ellipsis + jump input, 32 high.
 * `frames`  — in-tool frame strip: every page listed, prev/next only, 24 high, no jump input.
 */
export type PaginationType = 'default' | 'frames';

export interface PaginationProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange'> {
  type?: PaginationType;
  /** Total number of items. Page count = ceil(total / pageSize). Use this or `pageCount`. */
  total?: number;
  /** Items per page. Default 10. */
  pageSize?: number;
  /** Total number of pages (e.g. frame count). Overrides `total`/`pageSize`. */
  pageCount?: number;
  /** Controlled current page, 1-based. */
  current?: number;
  /** Uncontrolled initial page. Default 1. */
  defaultCurrent?: number;
  onChange?: (page: number) => void;
  /** Show the "请输入" jump input. Only for `type="default"`. Default `true`. */
  showJumper?: boolean;
  disabled?: boolean;
}
