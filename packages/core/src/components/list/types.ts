/**
 * `List` 的公共类型（T5-12）。
 *
 * 列表是**数据驱动**的基础容器：给定 `dataSource` 与 `renderItem`，负责
 * 头部 / 条目 / 空态 / 加载态 / 尾部五段的稳定结构。外观开关只留
 * `bordered`（复用存在即真的 `data-scui-bordered`）与 `size`（`data-scui-size`）。
 *
 * 空态与加载态**复用** `Empty` / `Spin`，不自建第二套骨架（与 Table 同口径）。
 */
import type { JSX } from 'solid-js';

/** 列表尺寸，默认 `medium`；只影响条目内距与字号。 */
export type ListSize = 'small' | 'medium' | 'large';

/** `<List>` 入参。原生属性照常透传到根节点。 */
export interface ListProps<T = unknown> extends Omit<
  JSX.HTMLAttributes<HTMLDivElement>,
  'children'
> {
  /** 数据源；缺省视为空列表。 */
  dataSource?: readonly T[];
  /** 单条渲染函数，拿到数据与下标。 */
  renderItem?: (item: T, index: number) => JSX.Element;
  /** 列表头部（标题、筛选器等）。 */
  header?: JSX.Element;
  /** 列表尾部（分页、汇总等）。 */
  footer?: JSX.Element;
  /**
   * 加载态：条目区换成 `Spin`。
   * 复用存在即真的 `data-scui-loading`（Table / Card 同口径）。
   * @default false
   */
  loading?: boolean;
  /**
   * 外边框；为真时输出存在即真的 `data-scui-bordered`。
   * @default false
   */
  bordered?: boolean;
  /**
   * 尺寸，恒输出为 `data-scui-size`。
   * @default 'medium'
   */
  size?: ListSize;
  /** 空态文案；缺省沿用 `Empty` 的默认文案。 */
  emptyText?: JSX.Element;
  /** 空态自定义内容（整块接管 `Empty` 之上的占位）。 */
  empty?: JSX.Element;
}
