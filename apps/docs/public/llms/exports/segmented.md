# Segmented 分段控制器（`solid-craft/segmented`）

> 由 `pnpm generate:llms` 生成，请勿手工编辑。真源：`packages/core/package.json#exports` + `generated/api/*.json`（源自组件 `types.ts` JSDoc）；改源后需重新生成，否则 `pnpm check:llms` 失败。

## 概要

单选语义：根是 radiogroup、每项一个原生 radio，键盘由原语提供；选中态落 data-scui-current，与 :checked 双通道。

## 条件导出

| 条件 | 产物路径 | 说明 |
| --- | --- | --- |
| `types` | `./dist/types/components/segmented/index.d.ts` | TypeScript 声明入口 |
| `solid` | `./dist/source/components/segmented/index.jsx` | 保留 JSX 的源码产物，供消费方按 SSR / CSR 目标重新编译 |
| `import` | `./dist/esm/components/segmented/index.js` | 编译后或静态产物 |
| `default` | `./dist/esm/components/segmented/index.js` | 编译后或静态产物 |

## 引入方式

```ts
import { /* 导出符号 */ } from 'solid-craft/segmented';
```

## API

### SegmentedOption

继承：无

| 属性 | 类型 | 默认值 | 说明 | 必填 |
| --- | --- | --- | --- | --- |
| `value` | `string` | — | 选项值，单选结果以它为准。 | 是 |
| `label` | `JSX.Element` | — | 选项文案。 | 是 |
| `icon` | `JSX.Element` | — | 选项前的图标。 | 否 |
| `disabled` | `boolean` | — | 该选项禁用（原生 disabled，不进键盘 roving）。 | 否 |

### SegmentedProps

继承：`Omit<   JSX.HTMLAttributes<HTMLDivElement>,   'children' \| 'onChange' >`

| 属性 | 类型 | 默认值 | 说明 | 必填 |
| --- | --- | --- | --- | --- |
| `options` | `readonly SegmentedOption[]` | — | 选项列表。 | 是 |
| `value` | `string` | — | 受控值；传入即受控。 | 否 |
| `defaultValue` | `string` | — | 非受控初值；缺省时没有任何选项被选中。 | 否 |
| `onChange` | `(value: string) => void` | — | 选中项变化时触发（受控时只通知、不改内部状态）。 | 否 |
| `size` | `SegmentedSize` | `'medium'` | 尺寸，恒输出为 `data-scui-size`。 | 否 |
| `block` | `boolean` | `false` | 整块撑满父容器（每段等分）；为真时输出存在即真的 `data-scui-block`。 | 否 |
| `disabled` | `boolean` | — | 整组禁用。 | 否 |


## 类型定义源码（含 JSDoc 全文）

源：`packages/core/src/components/segmented/types.ts`。此区块直接读取组件源码，因此 JSDoc / 默认值变更而未重新生成时会让 `pnpm check:llms` 失败。

```ts
/**
 * `Segmented` 的公共类型（T5-12）。
 *
 * 分段控制器在语义上是**单选**：读屏要念出「3 个选项中的第 2 个，已选中」，
 * 所以根节点是 `radiogroup`、每项是原生 `radio`，键盘（←→/↑↓/Home/End）
 * 由 Kobalte RadioGroup 提供，组件层不写一行键盘逻辑。
 *
 * 选中态复用 `data-scui-current`（「当前位于」，与 Pagination / Tabs 同义），
 * 不复用 `data-scui-selected`（列表项被选中）。
 */
import type { JSX } from 'solid-js';

/** 分段尺寸，默认 `medium`。 */
export type SegmentedSize = 'small' | 'medium' | 'large';

/** 一个分段选项。 */
export interface SegmentedOption {
  /** 选项值，单选结果以它为准。 */
  value: string;
  /** 选项文案。 */
  label: JSX.Element;
  /** 选项前的图标。 */
  icon?: JSX.Element;
  /** 该选项禁用（原生 disabled，不进键盘 roving）。 */
  disabled?: boolean;
}

/** `<Segmented>` 入参。 */
export interface SegmentedProps extends Omit<
  JSX.HTMLAttributes<HTMLDivElement>,
  'children' | 'onChange'
> {
  /** 选项列表。 */
  options: readonly SegmentedOption[];
  /** 受控值；传入即受控。 */
  value?: string;
  /** 非受控初值；缺省时没有任何选项被选中。 */
  defaultValue?: string;
  /** 选中项变化时触发（受控时只通知、不改内部状态）。 */
  onChange?: (value: string) => void;
  /**
   * 尺寸，恒输出为 `data-scui-size`。
   * @default 'medium'
   */
  size?: SegmentedSize;
  /**
   * 整块撑满父容器（每段等分）；为真时输出存在即真的 `data-scui-block`。
   * @default false
   */
  block?: boolean;
  /** 整组禁用。 */
  disabled?: boolean;
  /** 无障碍名称（分组没有可见标题时必须给）。 */
  'aria-label'?: string;
}
```

## 相关 Demo（完整源码见链接页）

- [三档尺寸](../demos/segmented-basic.md)：语义是单选：根节点 role=radiogroup、每项一个原生 radio，方向键与 Home / End 由原语提供，选中态落 data-scui-current。（源文件 `packages/core/src/components/segmented/demos/basic.tsx`）
- [撑满与图标](../demos/segmented-block.md)：block 让每段等分父容器宽度；选项可以带图标，图标对读屏隐藏，文本仍是唯一名称。（源文件 `packages/core/src/components/segmented/demos/block.tsx`）
- [受控与禁用项](../demos/segmented-controlled.md)：传入 value 即受控；单项 disabled 后不可选、也不进键盘 roving，整组 disabled 时 aria-disabled 落在 radiogroup 上。（源文件 `packages/core/src/components/segmented/demos/controlled.tsx`）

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
