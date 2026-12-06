import type { JSX } from 'solid-js';

import type { MaybeAccessor } from '../../utils/resolve-value';

/** 星级值变更回调。 */
export type RateChangeHandler = (value: number) => void;

export interface RateProps {
  /**
   * 受控值；支持传值或 getter。传了 `value` 即为受控，内部只发回调不自行回弹。
   * @default undefined
   */
  value?: MaybeAccessor<number>;
  /** 非受控初始值。 @default 0 */
  defaultValue?: number;
  /** 星数。 @default 5 */
  count?: number;
  /** 允许半星；点击星的左半边取半档。 @default false */
  allowHalf?: boolean;
  /** 再次点击已选值即清除为 0，并显示清除按钮。 @default false */
  clearable?: boolean;
  /** 只读：展示当前值但不响应交互。 @default false */
  readOnly?: boolean;
  /** 禁用：不响应交互且焦点移出 Tab 顺序。 @default false */
  disabled?: boolean;
  /** 值变更回调。 @default undefined */
  onChange?: RateChangeHandler;
  /** 可访问名称。 @default '星级' */
  'aria-label'?: string;
  /** 附加类名。 @default undefined */
  class?: string;
  /** 行内样式。 @default undefined */
  style?: string | JSX.CSSProperties;
  /** 透传到根节点的 data-* 属性。 */
  [key: `data-${string}`]: string | undefined;
}
