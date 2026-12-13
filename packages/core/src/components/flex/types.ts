import type { JSX } from 'solid-js';

/** 主轴分布；写入 DOM 属性 `data-scui-justify`。 */
export type FlexJustify = 'start' | 'center' | 'end' | 'between' | 'around';

/** 交叉轴对齐；写入 DOM 属性 `data-scui-align`。 */
export type FlexAlign = 'stretch' | 'start' | 'center' | 'end' | 'baseline';

/** 间距档位；复用既有 `data-scui-size` 与 spacing token。 */
export type FlexGap = 'small' | 'medium' | 'large';

export interface FlexProps {
  /**
   * 排列方向；与 `Divider` / `Space` 共用 `data-scui-orientation` 值域。
   * @default 'horizontal'
   */
  direction?: 'horizontal' | 'vertical';
  /**
   * 主轴分布。
   * @default 'start'
   */
  justify?: FlexJustify;
  /**
   * 交叉轴对齐。
   * @default 'stretch'
   */
  align?: FlexAlign;
  /**
   * 主轴分布之外的行 / 列换行开关。
   * @default false
   */
  wrap?: boolean;
  /**
   * 子项间距档位。
   * @default 'medium'
   */
  gap?: FlexGap;
  /**
   * 用 `inline-flex` 而不是 `flex` 参与外部排版；存在即真。
   * @default false
   */
  inline?: boolean;
  /**
   * 自定义类名。
   * @default undefined
   */
  class?: string;
  /**
   * 子项内容。
   * @default undefined
   */
  children?: JSX.Element;
}
