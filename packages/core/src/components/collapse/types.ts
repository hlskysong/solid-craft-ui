/**
 * `Collapse` 的公共类型（T5-12）。
 *
 * 折叠面板的键盘与 ARIA（`button` + `aria-expanded` + `aria-controls` +
 * `region` 关联、↑↓/Home/End 在面板头之间移动）全部由 Kobalte Accordion 输出，
 * 组件层只负责受控值优先级、外观与 `data-*`。
 *
 * 展开态复用 Tree 的 `data-scui-expanded`（`'true' | 'false'`，恒输出），
 * 与原生 `aria-expanded` 双通道；禁用复用 `data-scui-disabled`。
 */
import type { JSX } from 'solid-js';

/** 一个可折叠面板。 */
export interface CollapseItem {
  /** 面板键，受控值以它为准。 */
  key: string;
  /** 面板头标题。 */
  title: JSX.Element;
  /** 面板正文。 */
  content?: JSX.Element;
  /** 面板头右侧的附加内容（徽标、开关等）；注意不能是按钮，会与标题按钮嵌套。 */
  extra?: JSX.Element;
  /** 该面板禁用（标题按钮原生 disabled，不进键盘 roving）。 */
  disabled?: boolean;
}

/** `<Collapse>` 入参。 */
export interface CollapseProps extends Omit<
  JSX.HTMLAttributes<HTMLDivElement>,
  'children' | 'onChange'
> {
  /** 面板列表。 */
  items: readonly CollapseItem[];
  /**
   * 受控展开的键集合；传入即受控（非受控时用 `defaultValue`）。
   * 集合本身的顺序不影响渲染顺序，渲染顺序恒按 `items`。
   */
  value?: readonly string[];
  /**
   * 非受控初值。
   * @default []
   */
  defaultValue?: readonly string[];
  /** 展开集合变化时触发（受控时只通知、不改内部状态）。 */
  onChange?: (keys: string[]) => void;
  /**
   * 手风琴模式：同时只允许展开一个面板（展开新面板会收起旧的）。
   * @default false
   */
  accordion?: boolean;
  /**
   * 外边框；为真时输出存在即真的 `data-scui-bordered`。
   * @default true
   */
  bordered?: boolean;
}
