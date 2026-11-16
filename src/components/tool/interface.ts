import type { ButtonHTMLAttributes, HTMLAttributes, Key, ReactNode } from 'react';

/** Figma "Tool types" set (2178:26697). */
export type ToolType = 'markdown' | 'image' | 'audio' | 'pdf' | 'video' | 'text';

export interface ToolTypeIconProps extends HTMLAttributes<HTMLSpanElement> {
  type: ToolType;
}

export interface ToolItemProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'type'> {
  /** 16×16 icon, e.g. `<ToolTypeTextIcon />`. */
  icon: ReactNode;
  label: ReactNode;
  /**
   * `true` → Figma State "Select": #242628 fill + #51A2FF stroke.
   * `'text'` → only the text / icon turn #51A2FF (how the default toolbar shows its current item).
   */
  selected?: boolean | 'text';
}

export interface ToolbarOption {
  type?: 'item';
  key: Key;
  icon: ReactNode;
  label: ReactNode;
}

export interface ToolbarDivider {
  type: 'divider';
  key?: Key;
}

export type ToolbarItem = ToolbarOption | ToolbarDivider;

export interface ToolbarProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange'> {
  items: ToolbarItem[];
  /** Controlled current key. */
  activeKey?: Key | null;
  /** Uncontrolled initial key. Default: nothing selected. */
  defaultActiveKey?: Key | null;
  onChange?: (key: Key) => void;
}
