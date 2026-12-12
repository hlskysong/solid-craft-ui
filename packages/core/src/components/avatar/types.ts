/**
 * `Avatar` 的公共类型（T5-12）。
 *
 * 尺寸走 `data-scui-size`（small / medium / large，与 Select / Table 同一套取值），
 * 形状走 `data-scui-variant`（circle / square）—— Skeleton 的 avatar 骨架与本组件
 * 共用同一形状词汇。图片加载失败**不新造状态属性**：失败的 `<img>` 直接不进 DOM，
 * 换成回退内容，结构本身就是状态。
 */
import type { JSX } from 'solid-js';

/** 头像尺寸，默认 `medium`；与 Button / Tag 的 24 / 32 / 40 三档对齐。 */
export type AvatarSize = 'small' | 'medium' | 'large';

/** 头像形状，默认 `circle`。 */
export type AvatarShape = 'circle' | 'square';

/** `<Avatar>` 入参。原生属性照常透传到根节点。 */
export interface AvatarProps extends Omit<JSX.HTMLAttributes<HTMLSpanElement>, 'children'> {
  /** 图片地址；为空或缺省时直接渲染回退内容。 */
  src?: string;
  /**
   * 图片替代文本。空串表示装饰性图片（默认），
   * 头像若承载身份信息应显式传入（例如员工姓名）。
   */
  alt?: string;
  /**
   * 图片加载失败 / `src` 缺省时显示的内容优先级：
   * `fallback` → `children` → `icon` → `alt` 首字。
   */
  fallback?: JSX.Element;
  /** 图标形态的回退内容（常用 `Icon`）。 */
  icon?: JSX.Element;
  /**
   * 尺寸，恒输出为 `data-scui-size`。
   * @default 'medium'
   */
  size?: AvatarSize;
  /**
   * 形状，恒输出为 `data-scui-variant`。
   * @default 'circle'
   */
  shape?: AvatarShape;
  /**
   * 图片加载失败时触发；组件内部同时切到回退内容（不可撤销，换 `src` 请换组件实例）。
   */
  onError?: (event: Event) => void;
  /** 文字头像内容（通常是姓名首字或缩写）。 */
  children?: JSX.Element;
}
