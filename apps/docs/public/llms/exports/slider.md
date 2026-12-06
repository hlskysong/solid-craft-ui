# Slider 选择范围（`solid-craft/slider`）

> 由 `pnpm generate:llms` 生成，请勿手工编辑。真源：`packages/core/package.json#exports` + `generated/api/*.json`（源自组件 `types.ts` JSDoc）；改源后需重新生成，否则 `pnpm check:llms` 失败。

## 概要

单值与范围选择，支持刻度、键盘步进与数值输入；端点各自有可访问数值语义，横条指针与输入框共用同一写入出口。

## 条件导出

| 条件 | 产物路径 | 说明 |
| --- | --- | --- |
| `types` | `./dist/types/components/slider/index.d.ts` | TypeScript 声明入口 |
| `solid` | `./dist/source/components/slider/index.jsx` | 保留 JSX 的源码产物，供消费方按 SSR / CSR 目标重新编译 |
| `import` | `./dist/esm/components/slider/index.js` | 编译后或静态产物 |
| `default` | `./dist/esm/components/slider/index.js` | 编译后或静态产物 |

## 引入方式

```ts
import { /* 导出符号 */ } from 'solid-craft/slider';
```

## API

### SliderProps

继承：无

| 属性 | 类型 | 默认值 | 说明 | 必填 |
| --- | --- | --- | --- | --- |
| `value` | `MaybeAccessor<SliderValue>` | `undefined` | 受控值；支持传值或 getter（`MaybeAccessor`）。传了 `value` 即为受控，内部只发回调不自行回弹。 | 否 |
| `defaultValue` | `SliderValue` | — | 非受控初始值；只在挂载时读取一次。 @default undefined | 否 |
| `min` | `number` | — | 下界。 @default 0 | 否 |
| `max` | `number` | — | 上界。 @default 100 | 否 |
| `step` | `number` | — | 步距；非正值按 1 处理。 @default 1 | 否 |
| `marks` | `SliderMarks` | — | 刻度文案，按数值升序展示。 @default undefined | 否 |
| `range` | `boolean` | — | 双端范围；传数组值时自动开启。 @default false | 否 |
| `disabled` | `boolean` | — | 禁用：横条不再响应指针与键盘。 @default false | 否 |
| `showInput` | `boolean` | — | 右侧数值输入框；与拖动、键盘共用同一写入出口。 @default false | 否 |
| `onChange` | `SliderChangeHandler` | — | 值变更回调。 @default undefined | 否 |
| `class` | `string` | — | 附加类名。 @default undefined | 否 |
| `style` | `string \| JSX.CSSProperties` | — | 行内样式。 @default undefined | 否 |


## 类型定义源码（含 JSDoc 全文）

源：`packages/core/src/components/slider/types.ts`。此区块直接读取组件源码，因此 JSDoc / 默认值变更而未重新生成时会让 `pnpm check:llms` 失败。

```ts
import type { JSX } from 'solid-js';

import type { MaybeAccessor } from '../../utils/resolve-value';

/** 值：单值给数字，范围给 `[下限, 上限]`。 */
export type SliderValue = number | [number, number];

/** 刻度：`{ 数值: 文案 }`，键即取值点。 */
export type SliderMarks = Record<number, string>;

/** 值变更回调，回传与当前形态一致的数值或区间。 */
export type SliderChangeHandler = (value: SliderValue) => void;

export interface SliderProps {
  /**
   * 受控值；支持传值或 getter（`MaybeAccessor`）。传了 `value` 即为受控，内部只发回调不自行回弹。
   * @default undefined
   */
  value?: MaybeAccessor<SliderValue>;
  /** 非受控初始值；只在挂载时读取一次。 @default undefined */
  defaultValue?: SliderValue;
  /** 下界。 @default 0 */
  min?: number;
  /** 上界。 @default 100 */
  max?: number;
  /** 步距；非正值按 1 处理。 @default 1 */
  step?: number;
  /** 刻度文案，按数值升序展示。 @default undefined */
  marks?: SliderMarks;
  /** 双端范围；传数组值时自动开启。 @default false */
  range?: boolean;
  /** 禁用：横条不再响应指针与键盘。 @default false */
  disabled?: boolean;
  /** 右侧数值输入框；与拖动、键盘共用同一写入出口。 @default false */
  showInput?: boolean;
  /** 值变更回调。 @default undefined */
  onChange?: SliderChangeHandler;
  /** 可访问名称；范围模式自动补「下限」/「上限」后缀。 @default '数值选择' */
  'aria-label'?: string;
  /** 附加类名。 @default undefined */
  class?: string;
  /** 行内样式。 @default undefined */
  style?: string | JSX.CSSProperties;
  /** 透传到根节点的 data-* 属性。 */
  [key: `data-${string}`]: string | undefined;
}
```

## 相关 Demo（完整源码见链接页）

- [单值与刻度](../demos/slider-basic.md)：单值与刻度：单值选择支持刻度与键盘步进，方向键调整当前值。（源文件 `packages/core/src/components/slider/demos/basic.tsx`）
- [数值输入](../demos/slider-input.md)：数值输入：开启数值输入后可与拖动联动，取值范围自动夹在上下限内。（源文件 `packages/core/src/components/slider/demos/input.tsx`）
- [范围选择](../demos/slider-range.md)：范围选择：双端范围选择，拖动两个端点分别调整下限与上限。（源文件 `packages/core/src/components/slider/demos/range.tsx`）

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
