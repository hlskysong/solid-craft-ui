/**
 * `Transfer` 的公共类型（T5-13）。
 *
 * 值语义：`value` 只装**右侧（已选）**的 key 数组，左侧 = `data` 里不在 `value`
 * 中的项。这样「全量数据」与「已选集合」各只有一个真源，不存在两份列表互相校准。
 *
 * 勾选（面板内的 checkbox）是**临时 UI 状态**，不进 `value`：
 * 用户先勾若干项，再按「移到右侧 / 移到左侧」才是一次真正的值变更。
 */
import type { JSX } from 'solid-js';

import type { MaybeAccessor } from '../../utils/resolve-value';

/** 尺寸口径与全局一致：只有 small / medium / large。 */
export type TransferSize = 'small' | 'medium' | 'large';

/** 穿梭方向：`right` 表示「移到已选」，`left` 表示「移回待选」。 */
export type TransferDirection = 'right' | 'left';

/** 单条穿梭数据。 */
export interface TransferItem {
  /** 唯一标识，也是 `value` 里存的元素。 */
  key: string;
  /** 展示文案，同时作为复选框的可访问名称。 */
  title: string;
  /** 附加说明，放在标题下方的次要文本。 @default undefined */
  description?: string;
  /** 该项不可勾选、不可穿梭。 @default false */
  disabled?: boolean;
}

/** 值变更回调：新值、本次移动的 key、方向。 */
export type TransferChangeHandler = (
  next: readonly string[],
  moved: readonly string[],
  direction: TransferDirection,
) => void;

/**
 * `<Transfer>` 入参。
 *
 * 受控优先级：`<Form.Item>` 字段 > `value` > `defaultValue` / 内部信号。
 */
export interface TransferProps extends Omit<
  JSX.HTMLAttributes<HTMLFieldSetElement>,
  'value' | 'defaultValue' | 'onChange' | 'children' | 'disabled'
> {
  /** 全量数据；左右两栏都由它派生。 @default [] */
  data?: readonly TransferItem[];
  /** 受控的已选 key 数组。 @default undefined（非受控） */
  value?: MaybeAccessor<readonly string[]>;
  /** 非受控初始已选 key。 @default [] */
  defaultValue?: readonly string[];
  /** 值变更回调。 @default undefined */
  onChange?: TransferChangeHandler;
  /** 左右两栏标题。 @default ['待选', '已选'] */
  titles?: readonly [string, string];
  /** 面板内提供搜索框。 @default false */
  searchable?: boolean;
  /** 面板头部提供全选复选框。 @default true */
  showSelectAll?: boolean;
  /** 整体禁用：原生 `fieldset[disabled]` 让所有子控件一并失效。 @default false */
  disabled?: boolean;
  /** 尺寸，恒输出 `data-scui-size`。 @default 'medium' */
  size?: TransferSize;
  /** 左栏空态文案。 @default '暂无待选数据' */
  sourceEmptyText?: string;
  /** 右栏空态文案。 @default '暂无已选数据' */
  targetEmptyText?: string;
  /** 搜索框占位文案。 @default '搜索' */
  searchPlaceholder?: string;
  /** 搜索框无障碍名称。 @default 搜索 + 面板标题 */
  searchLabel?: string;
  /** 无障碍名称。 @default '穿梭框' */
  'aria-label'?: string;
  /** 附加类名。 @default undefined */
  class?: string;
}
