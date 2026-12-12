/**
 * `Statistic` 的公共类型（T5-12）。
 *
 * 数值格式化是**唯一需要十进制精确计算**的地方：千分位、精度四舍五入、
 * 负数与超大数都不能靠二进制浮点（`0.145.toFixed(2)` 会给出 `0.14`）。
 * 实现统一走 `format.ts` 里的 big.js 通道（Aming 用户级规则），
 * 组件层只做「用哪个分隔符 / 要不要自定义 formatter」的编排。
 */
import type { JSX } from 'solid-js';

/** `<Statistic>` 入参。原生属性照常透传到根节点。 */
export interface StatisticProps extends Omit<
  JSX.HTMLAttributes<HTMLDivElement>,
  'children' | 'title' | 'prefix'
> {
  /** 指标名称（小字标题）。 */
  title?: JSX.Element;
  /**
   * 指标值。数字与数字串都接受（数字串按十进制文本精确解析，不经过二进制浮点）；
   * 缺省或空串显示 `--`。
   */
  value?: number | string;
  /**
   * 小数位数，按四舍五入（ROUND_HALF_UP）截断；缺省保留原值的小数部分。
   * 负数按 0 处理，非整数向下取整。
   */
  precision?: number;
  /** 前缀（单位符号、货币符号等）。 */
  prefix?: JSX.Element;
  /** 后缀（单位、百分比等）。 */
  suffix?: JSX.Element;
  /**
   * 自定义格式化：给定时完全接管数字文本（不再走 big.js），
   * 前缀 / 后缀 / 标题仍由组件渲染。
   */
  formatter?: (value: number | string) => string;
  /**
   * 千分位分隔符。
   * @default ','
   */
  groupSeparator?: string;
  /**
   * 小数点符号。
   * @default '.'
   */
  decimalSeparator?: string;
}
