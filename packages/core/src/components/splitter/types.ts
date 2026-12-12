/**
 * `Splitter` 的公共类型（T5-12）。
 *
 * 只做**两栏**分栏：三栏以上需要「每个分隔条约束两端」的成对状态机，
 * 属于另一档复杂度，冻结面（docs/04 §2.3）也只要求分栏容器。
 *
 * 分隔条是 `role="separator"` 的可聚焦控件：方向键 ± 小步、PageUp/PageDown 大步、
 * Home / End 直达两端；`aria-valuenow` / `aria-valuemin` / `aria-valuemax`
 * 与视觉比例同源，读屏能念出「60%，最小 10%，最大 90%」。
 */
import type { JSX } from 'solid-js';

/** 分栏方向：`horizontal` 左右分栏（默认），`vertical` 上下分栏。 */
export type SplitterDirection = 'horizontal' | 'vertical';

/** 一栏内容。 */
export interface SplitterPanel {
  /** 栏键；缺省按数组下标兜底。 */
  key?: string | number;
  /** 栏内容。 */
  content: JSX.Element;
}

/** `<Splitter>` 入参。 */
export interface SplitterProps extends Omit<
  JSX.HTMLAttributes<HTMLDivElement>,
  'children' | 'onChange'
> {
  /** 两栏内容；多于两项时只取前两项（类型上不阻止，但语义只定义两栏）。 */
  panels: readonly [SplitterPanel, SplitterPanel] | readonly SplitterPanel[];
  /**
   * 分栏方向，恒输出为 `data-scui-orientation`。
   * @default 'horizontal'
   */
  direction?: SplitterDirection;
  /** 受控比例（第一栏占容器的百分比，0–100）；传入即受控。 */
  value?: number;
  /**
   * 非受控初值（百分比）。
   * @default 50
   */
  defaultValue?: number;
  /** 比例变化时触发；受控时只通知、不改内部状态。 */
  onChange?: (ratio: number) => void;
  /**
   * 第一栏最小比例（百分比）。
   * @default 10
   */
  min?: number;
  /**
   * 第一栏最大比例（百分比）。
   * @default 90
   */
  max?: number;
  /** 禁用拖拽与键盘调整（分隔条 `aria-disabled`，不再可聚焦）。 */
  disabled?: boolean;
  /** 分隔条的无障碍名称。 @default '调整面板大小' */
  separatorLabel?: string;
}
