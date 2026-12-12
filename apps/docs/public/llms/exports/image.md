# Image 图片（`solid-craft/image`）

> 由 `pnpm generate:llms` 生成，请勿手工编辑。真源：`packages/core/package.json#exports` + `generated/api/*.json`（源自组件 `types.ts` JSDoc）；改源后需重新生成，否则 `pnpm check:llms` 失败。

## 概要

object-fit 走内联样式（它是参数不是状态），加载失败换成 fallback；点击预览复用共享浮层原语，不开预览时不制造可聚焦的按钮。

## 条件导出

| 条件 | 产物路径 | 说明 |
| --- | --- | --- |
| `types` | `./dist/types/components/image/index.d.ts` | TypeScript 声明入口 |
| `solid` | `./dist/source/components/image/index.jsx` | 保留 JSX 的源码产物，供消费方按 SSR / CSR 目标重新编译 |
| `import` | `./dist/esm/components/image/index.js` | 编译后或静态产物 |
| `default` | `./dist/esm/components/image/index.js` | 编译后或静态产物 |

## 引入方式

```ts
import { /* 导出符号 */ } from 'solid-craft/image';
```

## API

### ImageProps

继承：`Omit<JSX.HTMLAttributes<HTMLDivElement>, 'children'>`

| 属性 | 类型 | 默认值 | 说明 | 必填 |
| --- | --- | --- | --- | --- |
| `src` | `string` | — | 图片地址。 | 是 |
| `alt` | `string` | — | 替代文本。空串表示装饰性图片；点击预览的按钮会用它作无障碍名称， 因此启用 `preview` 时建议提供。 | 否 |
| `width` | `number \| string` | — | 宽度（数字按 px，字符串原样）。 | 否 |
| `height` | `number \| string` | — | 高度（数字按 px，字符串原样）。 | 否 |
| `fit` | `ImageFit` | `'cover'` | 填充方式，默认 `cover`（容器内裁切铺满）。 | 否 |
| `preview` | `boolean` | `false` | 点击放大预览；为真时外层是可聚焦按钮，浮层由共享浮层原语挂载。 | 否 |
| `fallback` | `JSX.Element` | — | 加载失败时显示的内容；缺省显示 `alt` 文案（没有则留一个占位框）。 | 否 |
| `onError` | `(event: Event) => void` | — | 图片加载失败时触发。 | 否 |


## 类型定义源码（含 JSDoc 全文）

源：`packages/core/src/components/image/types.ts`。此区块直接读取组件源码，因此 JSDoc / 默认值变更而未重新生成时会让 `pnpm check:llms` 失败。

```ts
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
```

## 相关 Demo（完整源码见链接页）

- [四种填充方式](../demos/image-basic.md)：fit 直接写进 object-fit（它是参数不是状态，所以不新造 data-*）：cover 裁切铺满、contain 完整留白、fill 拉伸、none 原尺寸。（源文件 `packages/core/src/components/image/demos/basic.tsx`）
- [加载失败回退](../demos/image-fallback.md)：加载失败后失败的 img 不进 DOM，改渲染 fallback：没有 fallback 时用 alt 文案，再没有就是一个虚线占位框。（源文件 `packages/core/src/components/image/demos/fallback.tsx`）
- [点击预览](../demos/image-preview.md)：preview 为真时外层换成可聚焦按钮，点击后由共享浮层原语挂载预览层：ESC、遮罩点击、焦点归还都不重复实现。（源文件 `packages/core/src/components/image/demos/preview.tsx`）

## 相关规范

> 规范摘录：`docs/02-架构设计.md` → ### 6.1 命名与 Props


```tsx
export interface ButtonProps
  extends Omit<JSX.ButtonHTMLAttributes<HTMLButtonElement>, 'type'> {
  variant?: 'solid' | 'outline' | 'dashed' | 'text' | 'link';
  /** 语义色，默认 primary（v0.3 / Q16 已定） */
  color?: 'primary' | 'neutral' | 'success' | 'warning' | 'danger';
  size?: 'small' | 'medium' | 'large';
  block?: boolean;
  loading?: boolean;
  icon?: JSX.Element;
  iconPosition?: 'start' | 'end';
  shape?: 'default' | 'round' | 'circle';
  htmlType?: 'button' | 'submit' | 'reset';
}
```

约定：

- 尺寸统一 `small | medium | large`（24 / 32 / 40 px），与 TDesign/AntD 习惯一致。
- 变体统一 `variant` + `color`；表单状态统一 `status: 'error' | 'warning' | 'success'`。
- 继承原生属性；`class` / `style` 合并而不是覆盖。
- `ref` 支持 `HTMLElement` 或回调；不额外发明 `forwardRef`。
- 布尔 prop 用肯定语义：`disabled`、`loading`、`block`、`clearable`、`searchable`。
- 不使用 `isXxx` 前缀；不使用 `onXxxChange` 之外的自定义事件名。
