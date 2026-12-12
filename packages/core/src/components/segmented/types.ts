/**
 * `Segmented` 的公共类型（T5-12）。
 *
 * 分段控制器在语义上是**单选**：读屏要念出「3 个选项中的第 2 个，已选中」，
 * 所以根节点是 `radiogroup`、每项是原生 `radio`，键盘（←→/↑↓/Home/End）
 * 由 Kobalte RadioGroup 提供，组件层不写一行键盘逻辑。
 *
 * 选中态复用 `data-scui-current`（「当前位于」，与 Pagination / Tabs 同义），
 * 不复用 `data-scui-selected`（列表项被选中）。
 */
import type { JSX } from 'solid-js';

/** 分段尺寸，默认 `medium`。 */
export type SegmentedSize = 'small' | 'medium' | 'large';

/** 一个分段选项。 */
export interface SegmentedOption {
  /** 选项值，单选结果以它为准。 */
  value: string;
  /** 选项文案。 */
  label: JSX.Element;
  /** 选项前的图标。 */
  icon?: JSX.Element;
  /** 该选项禁用（原生 disabled，不进键盘 roving）。 */
  disabled?: boolean;
}

/** `<Segmented>` 入参。 */
export interface SegmentedProps extends Omit<
  JSX.HTMLAttributes<HTMLDivElement>,
  'children' | 'onChange'
> {
  /** 选项列表。 */
  options: readonly SegmentedOption[];
  /** 受控值；传入即受控。 */
  value?: string;
  /** 非受控初值；缺省时没有任何选项被选中。 */
  defaultValue?: string;
  /** 选中项变化时触发（受控时只通知、不改内部状态）。 */
  onChange?: (value: string) => void;
  /**
   * 尺寸，恒输出为 `data-scui-size`。
   * @default 'medium'
   */
  size?: SegmentedSize;
  /**
   * 整块撑满父容器（每段等分）；为真时输出存在即真的 `data-scui-block`。
   * @default false
   */
  block?: boolean;
  /** 整组禁用。 */
  disabled?: boolean;
  /** 无障碍名称（分组没有可见标题时必须给）。 */
  'aria-label'?: string;
}
