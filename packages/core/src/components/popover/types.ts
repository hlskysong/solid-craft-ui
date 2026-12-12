/**
 * `Popover` 的公共类型（T5-11，docs/04 §2.4「富内容气泡」）。
 *
 * 与 `Popconfirm` 同为 `primitives/anchored` 的消费方：Popconfirm 是确认动作，
 * 本组件是任意富内容承载，两者都不在组件层实现 Portal / 焦点 / ESC。
 */
import type { JSX } from 'solid-js';
import type { PrimitiveAnchorPlacement } from '../../primitives';

export interface PopoverProps {
  /** 触发器；原语负责包成按钮语义。 */
  trigger: JSX.Element;
  /** 标题，渲染进浮层标题并成为无障碍名称来源。 */
  title: JSX.Element;
  /** 描述，渲染进浮层描述并成为无障碍说明来源。 */
  description?: JSX.Element;
  /** 富内容正文。 */
  children?: JSX.Element;
  /** 锚定方向。 @default 'top' */
  placement?: PrimitiveAnchorPlacement;
  /** 受控打开状态。 */
  open?: boolean;
  /** 非受控初始状态。 */
  defaultOpen?: boolean;
  /** 打开状态变化出口。 */
  onOpenChange?: (open: boolean) => void;
  /** 是否渲染箭头。 @default true */
  arrow?: boolean;
  /** 是否禁用触发。 @default false */
  disabled?: boolean;
  /** 根节点自定义类名。 */
  class?: string;
  /** 任意 data-* 透传到触发器。 */
  [key: `data-${string}`]: string | undefined;
}
