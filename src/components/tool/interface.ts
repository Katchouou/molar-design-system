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
  /** Figma State "Select": #242628 fill + #51A2FF 1px stroke + #51A2FF text / icon. */
  selected?: boolean;
  /** Look of the item left in place while it is dragged: Select without the stroke, 50% opacity. Toolbar sets it itself. */
  dragging?: boolean;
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

export interface ToolbarProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange' | 'draggable'> {
  items: ToolbarItem[];
  /** Controlled current key. */
  activeKey?: Key | null;
  /** Uncontrolled initial key. Default: nothing selected. */
  defaultActiveKey?: Key | null;
  /** Fires when an item is clicked. Dragging does not change the selection. */
  onChange?: (key: Key) => void;
  /**
   * Items can be dragged out (native HTML drag and drop). Default `true`.
   * The drag carries the item key as a string under `TOOL_DRAG_TYPE`.
   */
  draggable?: boolean;
}
