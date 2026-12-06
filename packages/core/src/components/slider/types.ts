import type { JSX } from 'solid-js';

import type { MaybeAccessor } from '../../utils/resolve-value';

/** 值：单值给数字，范围给 `[下限, 上限]`。 */
export type SliderValue = number | [number, number];

/** 刻度：`{ 数值: 文案 }`，键即取值点。 */
export type SliderMarks = Record<number, string>;

/** 值变更回调，回传与当前形态一致的数值或区间。 */
export type SliderChangeHandler = (value: SliderValue) => void;

export interface SliderProps {
  /**
   * 受控值；支持传值或 getter（`MaybeAccessor`）。传了 `value` 即为受控，内部只发回调不自行回弹。
   * @default undefined
   */
  value?: MaybeAccessor<SliderValue>;
  /** 非受控初始值；只在挂载时读取一次。 @default undefined */
  defaultValue?: SliderValue;
  /** 下界。 @default 0 */
  min?: number;
  /** 上界。 @default 100 */
  max?: number;
  /** 步距；非正值按 1 处理。 @default 1 */
  step?: number;
  /** 刻度文案，按数值升序展示。 @default undefined */
  marks?: SliderMarks;
  /** 双端范围；传数组值时自动开启。 @default false */
  range?: boolean;
  /** 禁用：横条不再响应指针与键盘。 @default false */
  disabled?: boolean;
  /** 右侧数值输入框；与拖动、键盘共用同一写入出口。 @default false */
  showInput?: boolean;
  /** 值变更回调。 @default undefined */
  onChange?: SliderChangeHandler;
  /** 可访问名称；范围模式自动补「下限」/「上限」后缀。 @default '数值选择' */
  'aria-label'?: string;
  /** 附加类名。 @default undefined */
  class?: string;
  /** 行内样式。 @default undefined */
  style?: string | JSX.CSSProperties;
  /** 透传到根节点的 data-* 属性。 */
  [key: `data-${string}`]: string | undefined;
}
