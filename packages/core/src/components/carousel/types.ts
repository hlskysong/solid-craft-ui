/**
 * `Carousel` 的公共类型（T5-12）。
 *
 * 键盘可达的落点：左右箭头与圆点都是真 `<button>`（Tab 可达、Enter / Space 激活），
 * 容器额外接受 ← / → 切换。非当前页用 `aria-hidden` 摘出可访问性树，
 * 配合 CSS 的 `visibility: hidden` 让其中的链接 / 按钮不可聚焦 ——
 * 只靠 `translate` 把内容移出视口是不够的，读屏与 Tab 仍会走进去。
 */
import type { JSX } from 'solid-js';

/** 一页轮播内容。 */
export interface CarouselItem {
  /** 页键；缺省按数组下标兜底。 */
  key?: string | number;
  /** 页内容。 */
  content: JSX.Element;
  /** 该页的无障碍名称后缀（例如图片说明）；缺省只用「第 n / N」。 */
  label?: string;
}

/** `<Carousel>` 入参。 */
export interface CarouselProps extends Omit<
  JSX.HTMLAttributes<HTMLElement>,
  'children' | 'onChange'
> {
  /** 页列表。 */
  items: readonly CarouselItem[];
  /** 受控当前页下标；传入即受控。 */
  current?: number;
  /**
   * 非受控初值。
   * @default 0
   */
  defaultCurrent?: number;
  /** 当前页变化时触发（受控时只通知、不改内部状态）。 */
  onChange?: (index: number) => void;
  /**
   * 自动播放；`prefers-reduced-motion: reduce` 时自动停用（用户偏好优先）。
   * @default false
   */
  autoplay?: boolean;
  /**
   * 自动播放间隔（毫秒）。
   * @default 4000
   */
  interval?: number;
  /**
   * 显示圆点指示器。
   * @default true
   */
  dots?: boolean;
  /**
   * 显示左右箭头。
   * @default true
   */
  arrows?: boolean;
  /**
   * 首尾循环；为假时第一页禁用「上一页」、末页禁用「下一页」。
   * @default true
   */
  loop?: boolean;
  /** 无障碍名称；轮播区域必须有可读名称。 @default '图片轮播' */
  'aria-label'?: string;
}
