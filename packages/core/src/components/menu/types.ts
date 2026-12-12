/**
 * `Menu` 的对外类型（T5-10，导航三件套之一）。
 *
 * 约束：
 * - **不依赖路由**：菜单项只有 `key` 与展示信息，选中 / 展开都走回调，消费方自行把 key 映射到路由，
 *   组件不 import 任何路由库（docs/08 T5-10「不新增路由硬依赖」）。
 * - **单一状态真源**：展开 / 选中 / 键盘焦点收在 `createMenuEngine`。
 * - **SSR-safe**：服务端首帧输出完整菜单树与展开态，键盘焦点取首项，无 `window` 读取。
 */
import type { JSX } from 'solid-js';

/** 菜单排列与展开模式：垂直 / 水平 / 内嵌。 @default 'vertical' */
export type MenuMode = 'vertical' | 'horizontal' | 'inline';

/** 一个菜单项；`children` 非空即表现为可展开的子菜单。 */
export interface MenuItem {
  /** 唯一键；受控 `selectedKey` 与 `openKeys` 均以它定位，同一树内不得重复。 */
  key: string;
  /** 展示文案，同时作为可访问名称。 */
  label: string;
  /** 前置图标（装饰性，自动对读屏隐藏）。 @default undefined */
  icon?: JSX.Element;
  /** 禁用：不可选中、不可展开、不参与键盘移动。 @default false */
  disabled?: boolean;
  /** 子菜单项；空数组等同末端节点。 @default undefined */
  children?: MenuItem[];
}

export interface MenuProps {
  /** 菜单项树。 */
  items: MenuItem[];
  /** 排列与展开模式。 @default 'vertical' */
  mode?: MenuMode;
  /** 折叠态：隐藏文案与展开标记，仅留图标（图标缺省时留首字）。 @default false */
  collapsed?: boolean;
  /** 受控选中键；传了即由外部驱动。 @default undefined */
  selectedKey?: string;
  /** 非受控初始选中键。 @default undefined */
  defaultSelectedKey?: string;
  /** 受控展开键集合。 @default undefined */
  openKeys?: string[];
  /** 非受控初始展开键集合。 @default [] */
  defaultOpenKeys?: string[];
  /** 选中项变化回调。 @default undefined */
  onSelect?: (key: string) => void;
  /** 展开集合变化回调。 @default undefined */
  onOpenChange?: (keys: string[]) => void;
  /** 可访问名称。 @default '导航菜单' */
  'aria-label'?: string;
  /** 附加类名。 @default undefined */
  class?: string;
  /** 行内样式。 @default undefined */
  style?: string | JSX.CSSProperties;
  /** 透传到根节点的 data-* 属性。 */
  [key: `data-${string}`]: string | undefined;
}
