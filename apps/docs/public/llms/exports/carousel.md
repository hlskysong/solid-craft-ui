# Carousel 轮播（`solid-craft/carousel`）

> 由 `pnpm generate:llms` 生成，请勿手工编辑。真源：`packages/core/package.json#exports` + `generated/api/*.json`（源自组件 `types.ts` JSDoc）；改源后需重新生成，否则 `pnpm check:llms` 失败。

## 概要

位移是纯 CSS 变量，组件层不按像素算位置；箭头与圆点都是真按钮，非当前页 aria-hidden + visibility 隐藏，避免 Tab 走进被藏起来的页。

## 条件导出

| 条件 | 产物路径 | 说明 |
| --- | --- | --- |
| `types` | `./dist/types/components/carousel/index.d.ts` | TypeScript 声明入口 |
| `solid` | `./dist/source/components/carousel/index.jsx` | 保留 JSX 的源码产物，供消费方按 SSR / CSR 目标重新编译 |
| `import` | `./dist/esm/components/carousel/index.js` | 编译后或静态产物 |
| `default` | `./dist/esm/components/carousel/index.js` | 编译后或静态产物 |

## 引入方式

```ts
import { /* 导出符号 */ } from 'solid-craft/carousel';
```

## API

### CarouselItem

继承：无

| 属性 | 类型 | 默认值 | 说明 | 必填 |
| --- | --- | --- | --- | --- |
| `key` | `string \| number` | — | 页键；缺省按数组下标兜底。 | 否 |
| `content` | `JSX.Element` | — | 页内容。 | 是 |
| `label` | `string` | — | 该页的无障碍名称后缀（例如图片说明）；缺省只用「第 n / N」。 | 否 |

### CarouselProps

继承：`Omit<   JSX.HTMLAttributes<HTMLElement>,   'children' \| 'onChange' >`

| 属性 | 类型 | 默认值 | 说明 | 必填 |
| --- | --- | --- | --- | --- |
| `items` | `readonly CarouselItem[]` | — | 页列表。 | 是 |
| `current` | `number` | — | 受控当前页下标；传入即受控。 | 否 |
| `defaultCurrent` | `number` | `0` | 非受控初值。 | 否 |
| `onChange` | `(index: number) => void` | — | 当前页变化时触发（受控时只通知、不改内部状态）。 | 否 |
| `autoplay` | `boolean` | `false` | 自动播放；`prefers-reduced-motion: reduce` 时自动停用（用户偏好优先）。 | 否 |
| `interval` | `number` | `4000` | 自动播放间隔（毫秒）。 | 否 |
| `dots` | `boolean` | `true` | 显示圆点指示器。 | 否 |
| `arrows` | `boolean` | `true` | 显示左右箭头。 | 否 |
| `loop` | `boolean` | `true` | 首尾循环；为假时第一页禁用「上一页」、末页禁用「下一页」。 | 否 |


## 类型定义源码（含 JSDoc 全文）

源：`packages/core/src/components/carousel/types.ts`。此区块直接读取组件源码，因此 JSDoc / 默认值变更而未重新生成时会让 `pnpm check:llms` 失败。

```ts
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
```

## 相关 Demo（完整源码见链接页）

- [自动播放与隐藏控件](../demos/carousel-autoplay.md)：autoplay 每 4 秒推进一页，鼠标悬停或焦点进入时暂停；系统开启「减少动态效果」时不自动播放。dots / arrows 可单独关闭。（源文件 `packages/core/src/components/carousel/demos/autoplay.tsx`）
- [三页轮播](../demos/carousel-basic.md)：左右箭头与圆点都是真按钮，容器还接受左右方向键；非当前页 aria-hidden + visibility: hidden，Tab 不会走进被藏起来的页。（源文件 `packages/core/src/components/carousel/demos/basic.tsx`）
- [不循环与受控](../demos/carousel-loop.md)：loop 为假时首尾不再绕回，第一页禁用「上一张」、末页禁用「下一张」；传入 current 即受控。（源文件 `packages/core/src/components/carousel/demos/loop.tsx`）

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
