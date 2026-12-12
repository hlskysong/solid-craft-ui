/**
 * `Image` 的公共类型（T5-12）。
 *
 * 对象适配方式（`fit`）是纯 CSS 参数而非状态，直接写进 `object-fit` 内联样式，
 * 不为它新造 `data-*`；预览层复用 `primitives/overlay`（Portal / 焦点陷阱 /
 * ESC / 遮罩点击 / 焦点归还全归原语），组件层不写第二套浮层。
 *
 * 加载失败与 Avatar 同口径：失败的 `<img>` 不进 DOM，改渲染 `fallback`。
 */
import type { JSX } from 'solid-js';

/** 图片填充方式，对应 CSS `object-fit`。 */
export type ImageFit = 'fill' | 'contain' | 'cover' | 'none' | 'scale-down';

/** `<Image>` 入参。原生属性照常透传到根节点。 */
export interface ImageProps extends Omit<JSX.HTMLAttributes<HTMLDivElement>, 'children'> {
  /** 图片地址。 */
  src: string;
  /**
   * 替代文本。空串表示装饰性图片；点击预览的按钮会用它作无障碍名称，
   * 因此启用 `preview` 时建议提供。
   */
  alt?: string;
  /** 宽度（数字按 px，字符串原样）。 */
  width?: number | string;
  /** 高度（数字按 px，字符串原样）。 */
  height?: number | string;
  /**
   * 填充方式，默认 `cover`（容器内裁切铺满）。
   * @default 'cover'
   */
  fit?: ImageFit;
  /**
   * 点击放大预览；为真时外层是可聚焦按钮，浮层由共享浮层原语挂载。
   * @default false
   */
  preview?: boolean;
  /** 加载失败时显示的内容；缺省显示 `alt` 文案（没有则留一个占位框）。 */
  fallback?: JSX.Element;
  /** 图片加载失败时触发。 */
  onError?: (event: Event) => void;
}
