# Timeline 时间轴（`solid-craft/timeline`）

> 由 `pnpm generate:llms` 生成，请勿手工编辑。真源：`packages/core/package.json#exports` + `generated/api/*.json`（源自组件 `types.ts` JSDoc）；改源后需重新生成，否则 `pnpm check:llms` 失败。

## 概要

原生 ul / li 语义，单列与左右交替两档；节点配色复用 data-scui-color，末项用 data-scui-last 收掉连接线，pending 追加一个空心节点。

## 条件导出

| 条件 | 产物路径 | 说明 |
| --- | --- | --- |
| `types` | `./dist/types/components/timeline/index.d.ts` | TypeScript 声明入口 |
| `solid` | `./dist/source/components/timeline/index.jsx` | 保留 JSX 的源码产物，供消费方按 SSR / CSR 目标重新编译 |
| `import` | `./dist/esm/components/timeline/index.js` | 编译后或静态产物 |
| `default` | `./dist/esm/components/timeline/index.js` | 编译后或静态产物 |

## 引入方式

```ts
import { /* 导出符号 */ } from 'solid-craft/timeline';
```

## API

### TimelineItem

继承：无

| 属性 | 类型 | 默认值 | 说明 | 必填 |
| --- | --- | --- | --- | --- |
| `key` | `string \| number` | — | 节点键；缺省按数组下标兜底，仅用于内部 diff。 | 否 |
| `color` | `TimelineColor` | — | 节点配色，恒输出为 `data-scui-color`。 @default 'primary' | 否 |
| `dot` | `JSX.Element` | — | 自定义节点内容（覆盖默认圆点）；视觉上仍在轨道轴上。 | 否 |
| `label` | `JSX.Element` | — | 左侧（或交替模式下外侧）标签，常用于时间戳。 | 否 |
| `content` | `JSX.Element` | — | 节点正文。 | 否 |

### TimelineProps

继承：`Omit<JSX.HTMLAttributes<HTMLUListElement>, 'children'>`

| 属性 | 类型 | 默认值 | 说明 | 必填 |
| --- | --- | --- | --- | --- |
| `items` | `readonly TimelineItem[]` | — | 节点列表，按数组顺序自上而下（交替模式下左右交替）。 | 是 |
| `mode` | `TimelineMode` | `'left'` | 排列方式，恒输出为 `data-scui-variant`。 | 否 |
| `pending` | `JSX.Element` | — | 末尾追加一个「进行中」节点；不传则不渲染。 | 否 |


## 类型定义源码（含 JSDoc 全文）

源：`packages/core/src/components/timeline/types.ts`。此区块直接读取组件源码，因此 JSDoc / 默认值变更而未重新生成时会让 `pnpm check:llms` 失败。

```ts
/**
 * `Timeline` 的公共类型（T5-12）。
 *
 * 节点配色复用 `data-scui-color`（与 Button / Tag / Badge 同口径）；
 * 「末项」用存在即真的 `data-scui-last`（Skeleton 先例），不靠 `:last-child` ——
 * Solid 复用节点时位置语义不可靠。
 *
 * 排列只有两档，走 `data-scui-variant`：`left` 单列（默认）与 `alternate` 左右交替。
 */
import type { JSX } from 'solid-js';

/** 节点配色，默认 `primary`。 */
export type TimelineColor = 'primary' | 'neutral' | 'success' | 'warning' | 'danger';

/** 排列方式：单列 / 左右交替。 */
export type TimelineMode = 'left' | 'alternate';

/** 一个时间轴节点。 */
export interface TimelineItem {
  /** 节点键；缺省按数组下标兜底，仅用于内部 diff。 */
  key?: string | number;
  /** 节点配色，恒输出为 `data-scui-color`。 @default 'primary' */
  color?: TimelineColor;
  /** 自定义节点内容（覆盖默认圆点）；视觉上仍在轨道轴上。 */
  dot?: JSX.Element;
  /** 左侧（或交替模式下外侧）标签，常用于时间戳。 */
  label?: JSX.Element;
  /** 节点正文。 */
  content?: JSX.Element;
}

/** `<Timeline>` 入参。 */
export interface TimelineProps extends Omit<JSX.HTMLAttributes<HTMLUListElement>, 'children'> {
  /** 节点列表，按数组顺序自上而下（交替模式下左右交替）。 */
  items: readonly TimelineItem[];
  /**
   * 排列方式，恒输出为 `data-scui-variant`。
   * @default 'left'
   */
  mode?: TimelineMode;
  /** 末尾追加一个「进行中」节点；不传则不渲染。 */
  pending?: JSX.Element;
}
```

## 相关 Demo（完整源码见链接页）

- [左右交替与自定义节点](../demos/timeline-alternate.md)：mode 为 alternate 时奇数节点镜像到另一侧；dot 传自定义节点，视觉上仍落在轨道轴上，读屏会把它当装饰忽略。（源文件 `packages/core/src/components/timeline/demos/alternate.tsx`）
- [单列时间轴](../demos/timeline-basic.md)：语义是原生 ul / li；label 放时间戳，content 放正文，节点配色走 data-scui-color，末项自动收掉连接线。（源文件 `packages/core/src/components/timeline/demos/basic.tsx`）
- [进行中节点与五档配色](../demos/timeline-pending.md)：pending 在末尾追加一个空心节点表示「还在进行」；五档配色与 Button / Tag 的 data-scui-color 同一套取值。（源文件 `packages/core/src/components/timeline/demos/pending.tsx`）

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
