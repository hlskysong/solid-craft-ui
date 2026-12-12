/**
 * `Dropdown` 的公共类型（T5-11，docs/04 §2.4「菜单、触发方式、分割线」）。
 *
 * 浮层完全交给 `primitives/anchored`：Portal / 定位 / ESC / outside dismiss /
 * 关闭后焦点归还触发元素都由 Kobalte 承担，本组件只管菜单项与选中回写。
 */
import type { JSX } from 'solid-js';
import type { PrimitiveAnchorPlacement } from '../../primitives';

export interface DropdownItem {
  /** 唯一标识，选中时原样回传给 `onSelect`。 */
  key: string;
  /** 展示文案。 */
  label: JSX.Element;
  /** 禁用项不可选中，也不参与键盘可达。 */
  disabled?: boolean;
  /** 该项之前插入一条分割线；首项显式为真时也不渲染。 */
  divided?: boolean;
}

export interface DropdownProps {
  /** 菜单项；分割线用 `divided` 表达，不混进普通项。 */
  items: DropdownItem[];
  /** 触发元素；原语会把它包成按钮语义。 */
  children?: JSX.Element;
  /** 锚定方向。 @default 'bottom-start' */
  placement?: PrimitiveAnchorPlacement;
  /** 受控打开状态。 */
  open?: boolean;
  /** 非受控初始状态。 */
  defaultOpen?: boolean;
  /** 打开状态变化出口。 */
  onOpenChange?: (open: boolean) => void;
  /** 选中回写；回调后统一关闭浮层。 */
  onSelect?: (key: string) => void;
  /** 是否渲染箭头。 @default true */
  arrow?: boolean;
  /** 是否禁用触发。 @default false */
  disabled?: boolean;
  /** 菜单的无障碍名称。 */
  'aria-label'?: string;
  /** 根节点自定义类名。 */
  class?: string;
  /** 任意 data-* 透传到触发器。 */
  [key: `data-${string}`]: string | undefined;
}
