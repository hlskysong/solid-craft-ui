# Progress 进度（`solid-craft/progress`）

> 由 `pnpm generate:llms` 生成，请勿手工编辑。真源：`packages/core/package.json#exports` + `generated/api/*.json`（源自组件 `types.ts` JSDoc）；改源后需重新生成，否则 `pnpm check:llms` 失败。

## 概要

线形、圆形与分段三档；语义状态单点输出，分段填充交给样式层计算。

## 条件导出

| 条件 | 产物路径 | 说明 |
| --- | --- | --- |
| `types` | `./dist/types/components/progress/index.d.ts` | TypeScript 声明入口 |
| `solid` | `./dist/source/components/progress/index.jsx` | 保留 JSX 的源码产物，供消费方按 SSR / CSR 目标重新编译 |
| `import` | `./dist/esm/components/progress/index.js` | 编译后或静态产物 |
| `default` | `./dist/esm/components/progress/index.js` | 编译后或静态产物 |

## 引入方式

```ts
import { /* 导出符号 */ } from 'solid-craft/progress';
```

## API

### ProgressProps

继承：无

| 属性 | 类型 | 默认值 | 说明 | 必填 |
| --- | --- | --- | --- | --- |
| `percent` | `number` | — | 当前进度，落在 0~100；不内部改写，交给浏览器与 SVG 输出。 | 是 |
| `variant` | `ProgressVariant` | — | 输出形态。 @default 'line' | 否 |
| `status` | `ProgressStatus` | — | 语义状态。 @default 'normal' | 否 |
| `steps` | `number` | — | 分段档的段数。 @default 5 | 否 |
| `strokeWidth` | `number` | — | 圆形档的描边宽度。 @default 8 | 否 |
| `size` | `number` | — | 圆形档的外径（px）。 @default 120 | 否 |
| `showInfo` | `boolean` | — | 是否显示百分比文案。 @default true | 否 |
| `format` | `(percent: number) => JSX.Element` | — | 自定义文案；不传时输出「百分比%」。 | 否 |
| `class` | `string` | — | 根节点自定义类名。 | 否 |


## 类型定义源码（含 JSDoc 全文）

源：`packages/core/src/components/progress/types.ts`。此区块直接读取组件源码，因此 JSDoc / 默认值变更而未重新生成时会让 `pnpm check:llms` 失败。

```ts
/**
 * `Progress` 的公共类型（T5-11，docs/04 §2.4「线/圆、状态、分段」）。
 *
 * R1：变体走 `data-scui-variant`、状态走 `data-scui-status`（T5-10 Steps 已用同类
 * 语义，但取值域不同、各自带 `.scui-` 类作用域，复用属性名不复用样式命中）。
 */
import type { JSX } from 'solid-js';

export type ProgressVariant = 'line' | 'circle' | 'steps';

export type ProgressStatus = 'normal' | 'success' | 'error' | 'warning';

export interface ProgressProps {
  /** 当前进度，落在 0~100；不内部改写，交给浏览器与 SVG 输出。 */
  percent: number;
  /** 输出形态。 @default 'line' */
  variant?: ProgressVariant;
  /** 语义状态。 @default 'normal' */
  status?: ProgressStatus;
  /** 分段档的段数。 @default 5 */
  steps?: number;
  /** 圆形档的描边宽度。 @default 8 */
  strokeWidth?: number;
  /** 圆形档的外径（px）。 @default 120 */
  size?: number;
  /** 是否显示百分比文案。 @default true */
  showInfo?: boolean;
  /** 自定义文案；不传时输出「百分比%」。 */
  format?: (percent: number) => JSX.Element;
  /** 进度条的无障碍名称。 */
  'aria-label'?: string;
  /** 根节点自定义类名。 */
  class?: string;
  /** 任意 data-* 透传到根节点。 */
  [key: `data-${string}`]: string | undefined;
}
```

## 相关 Demo（完整源码见链接页）

- [线条与状态](../demos/progress-basic.md)：线形进度，四种语义状态共用一个数值出口。（源文件 `packages/core/src/components/progress/demos/basic.tsx`）
- [圆形进度](../demos/progress-circle.md)：圆形档用图形路径标记直接使用百分比，描边宽度与外径可调。（源文件 `packages/core/src/components/progress/demos/circle.tsx`）
- [分段进度](../demos/progress-steps.md)：等宽分段填充由样式层计算，每段保留自己的填充比例。（源文件 `packages/core/src/components/progress/demos/steps.tsx`）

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
