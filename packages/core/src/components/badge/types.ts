/**
 * `Badge` 的公共类型（T5-12）。
 *
 * 形态只有两档：**计数**与**圆点**，走 `data-scui-variant`（dot / count）——
 * AGENTS 硬约束 3 把「变体」指派给 `-variant`，Skeleton / Tabs / Tag 已各自枚举，
 * 这里不新开属性。配色复用 `data-scui-color`（与 Button / Tag 同口径）。
 *
 * 徽标「该不该显示」是**结构缺席**，不是状态属性：为 0 且 `showZero` 为假时
 * 计数节点整块不进 DOM（与 Tag 关闭后移除自身同口径）。
 */
import type { JSX } from 'solid-js';

/** 徽标配色，默认 `danger`（未读提示的通用语义）；与 Button 的 `data-scui-color` 同一套取值。 */
export type BadgeColor = 'primary' | 'neutral' | 'success' | 'warning' | 'danger';

/** `<Badge>` 入参。原生属性照常透传到根节点。 */
export interface BadgeProps extends Omit<
  JSX.HTMLAttributes<HTMLSpanElement>,
  'children' | 'color'
> {
  /**
   * 计数；负数与 0 同属「无计数」，是否显示由 `showZero` 决定。
   * 非整数 / 非有限值一律按 0 处理（不做隐式取整，避免展示与数据不一致）。
   */
  count?: number;
  /**
   * 圆点形态：不显示数字，只表示「有新内容」。
   * 为真时无视 `count` / `showZero`（圆点本身就是状态，没有「0 条」这回事）。
   * @default false
   */
  dot?: boolean;
  /**
   * 计数上限，超过时显示 `${maxCount}+`。
   * 计数是整数，整数比较不涉浮点尾差；需要小数精度 / 大数格式化请用 `Statistic`（big.js）。
   * @default 99
   */
  maxCount?: number;
  /**
   * 计数为 0 时是否仍显示 `0`。
   * @default false
   */
  showZero?: boolean;
  /**
   * 配色，恒输出为 `data-scui-color`。
   * @default 'danger'
   */
  color?: BadgeColor;
  /**
   * 计数节点的无障碍文案前缀；最终读作「`label` + 计数」。
   * @default '未读'
   */
  label?: string;
  /** 被包裹的内容；有内容时徽标浮在右上角，无内容时是独立徽标。 */
  children?: JSX.Element;
}
