/**
 * `AutoComplete` 的公共类型（T5-13）。
 *
 * 与 `Select` 的分水岭：**输入框文本就是值**。`value` / `onChange` 走字符串，
 * 选项只提供建议；`onSelect` 是「点了某条建议」的附加通知，不改变值的形态。
 *
 * `onSearch` 是防抖后的检索回调（默认 300ms）：本地过滤时它只用来做统计，
 * 远程搜索时把它接到接口即可 —— 把 `filter` 置 false，让候选项完全由
 * `options` 决定（组件不再二次过滤）。
 */
import type { JSX } from 'solid-js';

import type { MaybeAccessor } from '../../utils/resolve-value';

/** 尺寸口径与全局一致：只有 small / medium / large。 */
export type AutoCompleteSize = 'small' | 'medium' | 'large';

/** 校验态；与表单的 `FieldStatus` 同值域的子集。 */
export type AutoCompleteStatus = 'default' | 'error';

/** 联想候选项。`label` 缺省时用 `value` 显示。 */
export interface AutoCompleteOption {
  /** 建议的唯一标识；也是选中后写回文本的备选（`label` 缺省时用）。 */
  value: string;
  /** 展示文案；缺省回落到 `value`。 @default undefined */
  label?: string;
  /** 该项不可选；键盘会跳过。 @default false */
  disabled?: boolean;
}

/** 文本变更回调（每次键入都触发，不防抖）。 */
export type AutoCompleteChangeHandler = (text: string) => void;

/** 选中某条建议的回调。 */
export type AutoCompleteSelectHandler = (option: AutoCompleteOption) => void;

/** 防抖后的检索回调。 */
export type AutoCompleteSearchHandler = (keyword: string) => void;

/**
 * `<AutoComplete>` 入参。
 *
 * 受控优先级：`<Form.Item>` 字段 > `value` > `defaultValue` / 内部信号，
 * 与其它控件同一套值桥。
 */
export interface AutoCompleteProps extends Omit<
  JSX.HTMLAttributes<HTMLDivElement>,
  'children' | 'onChange' | 'onSelect'
> {
  /** 候选项；值 / getter 均可。 @default [] */
  options?: MaybeAccessor<readonly AutoCompleteOption[]>;
  /** 受控文本；支持传值或 getter。 @default undefined（非受控） */
  value?: MaybeAccessor<string>;
  /** 非受控初始文本，只在挂载时读取一次。 @default '' */
  defaultValue?: string;
  /** 文本变更回调（每次键入）。 @default undefined */
  onChange?: AutoCompleteChangeHandler;
  /** 选中某条建议。 @default undefined */
  onSelect?: AutoCompleteSelectHandler;
  /** 防抖后的检索回调；本地模式用于统计，远程模式用于取数。 @default undefined */
  onSearch?: AutoCompleteSearchHandler;
  /**
   * 防抖窗口（毫秒）；置 0 关闭防抖。只作用于 `onSearch`，不影响 `onChange`。
   * @default 300
   */
  debounce?: number;
  /**
   * 本地过滤开关。远程搜索时置 false，候选项完全以 `options` 为准。
   * @default true
   */
  filter?: boolean;
  /** 禁用态：不响应键入与展开。 @default false */
  disabled?: boolean;
  /** 占位文案。 @default '' */
  placeholder?: string;
  /**
   * 加载态：候选项区下方给出「搜索中」提示，且 `aria-busy` 为真。
   * @default false
   */
  loading?: boolean;
  /** 尺寸，恒输出 `data-scui-size`。 @default 'medium' */
  size?: AutoCompleteSize;
  /** 校验态；`error` 时输出 `data-scui-invalid="true"`。 @default 'default' */
  status?: AutoCompleteStatus;
  /** 有文本时显示清除按钮。 @default false */
  allowClear?: boolean;
  /** 无匹配文案。 @default '无匹配结果' */
  emptyText?: string;
  /** 加载文案。 @default '搜索中' */
  loadingText?: string;
  /** 清除按钮的无障碍名称。 @default '清除' */
  clearLabel?: string;
  /** 无障碍名称。 @default 占位文案或「联想输入」 */
  'aria-label'?: string;
  /** 原生表单字段名，写在输入框上。 @default undefined */
  name?: string;
  /** 附加类名。 @default undefined */
  class?: string;
}
