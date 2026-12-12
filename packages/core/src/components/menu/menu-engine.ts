/**
 * 导航菜单引擎（T5-10）。
 *
 * 单一状态真源：受控值优先于内部信号；选中 / 展开 / 键盘焦点三条链都收在这里，
 * 视图层只读快照并调用引擎方法，不自行拼装集合。
 *
 * 键盘模型（垂直 / 内嵌按 DOM 顺序，水平按同级顺序）：
 * - ↑ / ↓（水平是 ← / →）在「可见项」间移动焦点，跳过禁用项；
 * - →（水平是 ↓）展开子菜单并落到首个子项，←（水平是 ↑）收起或回到父级；
 * - Home / End 跳首尾可见项；Enter / Space 选中当前项，有子项时同时切换展开。
 *
 * 可见项按深度优先铺平，只有父级展开时子项才进入序列；折叠态不改变可见性，
 * 只影响文案显示（视图层用 data-scui-collapsed 处理）。
 */
import { createMemo, createSignal } from 'solid-js';

import type { MenuItem } from './types';

/** 铺平后的可见项。 */
export interface MenuFlatItem {
  /** 原始项。 */
  item: MenuItem;
  /** 从 1 起的层级。 */
  level: number;
  /** 父项键；根项为 undefined。 */
  parentKey?: string;
  /** 是否有可见（非空）子项。 */
  expandable: boolean;
}

export interface MenuEngineOptions {
  items: () => readonly MenuItem[];
  selectedKey: () => string | undefined;
  defaultSelectedKey: () => string | undefined;
  openKeys: () => readonly string[] | undefined;
  defaultOpenKeys: () => readonly string[] | undefined;
  mode: () => 'vertical' | 'horizontal' | 'inline';
  onOpenChange?: () => ((keys: string[]) => void) | undefined;
}

export interface MenuEngine {
  state(): { selected?: string; open: readonly string[]; focused?: string };
  visible(): readonly MenuFlatItem[];
  /** 切换子菜单展开。 */
  toggleOpen(key: string): void;
  /** 选中项；非受控时写内部副本。 */
  select(key: string): void;
  /** 把键盘焦点移到指定键。 */
  focus(key: string): void;
  /** 按方向移动焦点：`prev` / `next` / `home` / `end`。 */
  moveFocus(direction: 'prev' | 'next' | 'home' | 'end'): void;
  /** 展开键对应子菜单并聚焦首个子项；返回是否发生变化。 */
  openFirstChild(key: string): boolean;
  /** 收起键对应子菜单，或焦点在已展开子项里时回到父项；返回是否发生变化。 */
  closeOrParent(key: string): boolean;
  /** 查找项。 */
  item(key: string): MenuItem | undefined;
  /** 项的父键。 */
  parentOf(key: string): string | undefined;
}

export function createMenuEngine(options: MenuEngineOptions): MenuEngine {
  const [innerSelected, setInnerSelected] = createSignal(options.defaultSelectedKey());
  const [innerOpen, setInnerOpen] = createSignal<string[]>([...(options.defaultOpenKeys() ?? [])]);

  const controlledOpen = (): readonly string[] | undefined => options.openKeys();

  const selected = (): string | undefined => options.selectedKey() ?? innerSelected();
  const open = (): readonly string[] => controlledOpen() ?? innerOpen();

  const writeOpen = (next: string[]): void => {
    if (controlledOpen() === undefined) setInnerOpen(next);
    options.onOpenChange?.()?.(next);
  };

  const flatten = (
    items: readonly MenuItem[],
    opened: readonly string[],
    level: number,
    parentKey: string | undefined,
    out: MenuFlatItem[],
  ): void => {
    for (const item of items) {
      const kids = item.children ?? [];
      out.push({ item, level, parentKey, expandable: kids.length > 0 });
      if (kids.length > 0 && opened.includes(item.key)) {
        flatten(kids, opened, level + 1, item.key, out);
      }
    }
  };

  const visible = createMemo<readonly MenuFlatItem[]>(() => {
    const rows: MenuFlatItem[] = [];
    flatten(options.items(), open(), 1, undefined, rows);
    return rows;
  });

  function firstEnabled(): string | undefined {
    return visible().find((row) => row.item.disabled !== true)?.item.key;
  }

  // 初始值先算首项（visible() 此时已可用），不用函数形式（那会与 getter 判定混淆）。
  const [focused, setFocused] = createSignal<string | undefined>(firstEnabled());

  const state = (): { selected?: string; open: readonly string[]; focused?: string } => ({
    selected: selected(),
    open: open(),
    focused: focused(),
  });

  const item = (key: string): MenuItem | undefined =>
    options.items().find((candidate) => candidate.key === key);

  const parentOf = (key: string): string | undefined =>
    visible().find((row) => row.item.key === key)?.parentKey;

  const toggleOpen = (key: string): void => {
    const current = open();
    writeOpen(current.includes(key) ? current.filter((value) => value !== key) : [...current, key]);
  };

  const select = (key: string): void => {
    if (options.selectedKey() === undefined) setInnerSelected(key);
  };

  const focus = (key: string): void => {
    setFocused(key);
  };

  const moveFocus = (direction: 'prev' | 'next' | 'home' | 'end'): void => {
    const rows = visible().filter((row) => row.item.disabled !== true);
    if (rows.length === 0) return;
    const keys = rows.map((row) => row.item.key);
    const current = keys.indexOf(focused() ?? '');
    let next: number;
    if (direction === 'home') next = 0;
    else if (direction === 'end') next = keys.length - 1;
    else if (current < 0) next = direction === 'next' ? 0 : keys.length - 1;
    else next = Math.max(0, Math.min(keys.length - 1, current + (direction === 'next' ? 1 : -1)));
    setFocused(keys[next]);
  };

  const openFirstChild = (key: string): boolean => {
    const kids = (item(key)?.children ?? []).filter((child) => child.disabled !== true);
    if (kids.length === 0) return false;
    if (!open().includes(key)) writeOpen([...open(), key]);
    setFocused(kids[0]!.key);
    return true;
  };

  const closeOrParent = (key: string): boolean => {
    if (open().includes(key)) {
      writeOpen(open().filter((value) => value !== key));
      return true;
    }
    const parent = parentOf(key);
    if (parent === undefined) return false;
    setFocused(parent);
    return true;
  };

  return {
    state,
    visible,
    toggleOpen,
    select,
    focus,
    moveFocus,
    openFirstChild,
    closeOrParent,
    item,
    parentOf,
  };
}
