/**
 * `Timeline` 的公共类型（T5-12）。
 *
 * 节点配色复用 `data-scui-color`（与 Button / Tag / Badge 同口径）；
 * 「末项」用存在即真的 `data-scui-last`（Skeleton 先例），不靠 `:last-child` ——
 * Solid 复用节点时位置语义不可靠。
 *
 * 排列只有两档，走 `data-scui-variant`：`left` 单列（默认）与 `alternate` 左右交替。
 */
import type { JSX } from 'solid-js';

/** 节点配色，默认 `primary`。 */
export type TimelineColor = 'primary' | 'neutral' | 'success' | 'warning' | 'danger';

/** 排列方式：单列 / 左右交替。 */
export type TimelineMode = 'left' | 'alternate';

/** 一个时间轴节点。 */
export interface TimelineItem {
  /** 节点键；缺省按数组下标兜底，仅用于内部 diff。 */
  key?: string | number;
  /** 节点配色，恒输出为 `data-scui-color`。 @default 'primary' */
  color?: TimelineColor;
  /** 自定义节点内容（覆盖默认圆点）；视觉上仍在轨道轴上。 */
  dot?: JSX.Element;
  /** 左侧（或交替模式下外侧）标签，常用于时间戳。 */
  label?: JSX.Element;
  /** 节点正文。 */
  content?: JSX.Element;
}

/** `<Timeline>` 入参。 */
export interface TimelineProps extends Omit<JSX.HTMLAttributes<HTMLUListElement>, 'children'> {
  /** 节点列表，按数组顺序自上而下（交替模式下左右交替）。 */
  items: readonly TimelineItem[];
  /**
   * 排列方式，恒输出为 `data-scui-variant`。
   * @default 'left'
   */
  mode?: TimelineMode;
  /** 末尾追加一个「进行中」节点；不传则不渲染。 */
  pending?: JSX.Element;
}
