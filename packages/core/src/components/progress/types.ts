/**
 * `Progress` 的公共类型（T5-11，docs/04 §2.4「线/圆、状态、分段」）。
 *
 * R1：变体走 `data-scui-variant`、状态走 `data-scui-status`（T5-10 Steps 已用同类
 * 语义，但取值域不同、各自带 `.scui-` 类作用域，复用属性名不复用样式命中）。
 */
import type { JSX } from 'solid-js';

export type ProgressVariant = 'line' | 'circle' | 'steps';

export type ProgressStatus = 'normal' | 'success' | 'error' | 'warning';

export interface ProgressProps {
  /** 当前进度，落在 0~100；不内部改写，交给浏览器与 SVG 输出。 */
  percent: number;
  /** 输出形态。 @default 'line' */
  variant?: ProgressVariant;
  /** 语义状态。 @default 'normal' */
  status?: ProgressStatus;
  /** 分段档的段数。 @default 5 */
  steps?: number;
  /** 圆形档的描边宽度。 @default 8 */
  strokeWidth?: number;
  /** 圆形档的外径（px）。 @default 120 */
  size?: number;
  /** 是否显示百分比文案。 @default true */
  showInfo?: boolean;
  /** 自定义文案；不传时输出「百分比%」。 */
  format?: (percent: number) => JSX.Element;
  /** 进度条的无障碍名称。 */
  'aria-label'?: string;
  /** 根节点自定义类名。 */
  class?: string;
  /** 任意 data-* 透传到根节点。 */
  [key: `data-${string}`]: string | undefined;
}
