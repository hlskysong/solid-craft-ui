# Splitter 分栏（`solid-craft/splitter`）

> 由 `pnpm generate:llms` 生成，请勿手工编辑。真源：`packages/core/package.json#exports` + `generated/api/*.json`（源自组件 `types.ts` JSDoc）；改源后需重新生成，否则 `pnpm check:llms` 失败。

## 概要

两栏分栏，分隔条是 role=separator 的可聚焦控件：方向键微调、PageUp / PageDown 大幅调整、Home / End 直达两端；比例用 big.js 十进制除法换算。

## 条件导出

| 条件 | 产物路径 | 说明 |
| --- | --- | --- |
| `types` | `./dist/types/components/splitter/index.d.ts` | TypeScript 声明入口 |
| `solid` | `./dist/source/components/splitter/index.jsx` | 保留 JSX 的源码产物，供消费方按 SSR / CSR 目标重新编译 |
| `import` | `./dist/esm/components/splitter/index.js` | 编译后或静态产物 |
| `default` | `./dist/esm/components/splitter/index.js` | 编译后或静态产物 |

## 引入方式

```ts
import { /* 导出符号 */ } from 'solid-craft/splitter';
```

## API

### SplitterPanel

继承：无

| 属性 | 类型 | 默认值 | 说明 | 必填 |
| --- | --- | --- | --- | --- |
| `key` | `string \| number` | — | 栏键；缺省按数组下标兜底。 | 否 |
| `content` | `JSX.Element` | — | 栏内容。 | 是 |

### SplitterProps

继承：`Omit<   JSX.HTMLAttributes<HTMLDivElement>,   'children' \| 'onChange' >`

| 属性 | 类型 | 默认值 | 说明 | 必填 |
| --- | --- | --- | --- | --- |
| `panels` | `readonly [SplitterPanel, SplitterPanel] \| readonly SplitterPanel[]` | — | 两栏内容；多于两项时只取前两项（类型上不阻止，但语义只定义两栏）。 | 是 |
| `direction` | `SplitterDirection` | `'horizontal'` | 分栏方向，恒输出为 `data-scui-orientation`。 | 否 |
| `value` | `number` | — | 受控比例（第一栏占容器的百分比，0–100）；传入即受控。 | 否 |
| `defaultValue` | `number` | `50` | 非受控初值（百分比）。 | 否 |
| `onChange` | `(ratio: number) => void` | — | 比例变化时触发；受控时只通知、不改内部状态。 | 否 |
| `min` | `number` | `10` | 第一栏最小比例（百分比）。 | 否 |
| `max` | `number` | `90` | 第一栏最大比例（百分比）。 | 否 |
| `disabled` | `boolean` | — | 禁用拖拽与键盘调整（分隔条 `aria-disabled`，不再可聚焦）。 | 否 |
| `separatorLabel` | `string` | — | 分隔条的无障碍名称。 @default '调整面板大小' | 否 |


## 类型定义源码（含 JSDoc 全文）

源：`packages/core/src/components/splitter/types.ts`。此区块直接读取组件源码，因此 JSDoc / 默认值变更而未重新生成时会让 `pnpm check:llms` 失败。

```ts
/**
 * `Splitter` 的公共类型（T5-12）。
 *
 * 只做**两栏**分栏：三栏以上需要「每个分隔条约束两端」的成对状态机，
 * 属于另一档复杂度，冻结面（docs/04 §2.3）也只要求分栏容器。
 *
 * 分隔条是 `role="separator"` 的可聚焦控件：方向键 ± 小步、PageUp/PageDown 大步、
 * Home / End 直达两端；`aria-valuenow` / `aria-valuemin` / `aria-valuemax`
 * 与视觉比例同源，读屏能念出「60%，最小 10%，最大 90%」。
 */
import type { JSX } from 'solid-js';

/** 分栏方向：`horizontal` 左右分栏（默认），`vertical` 上下分栏。 */
export type SplitterDirection = 'horizontal' | 'vertical';

/** 一栏内容。 */
export interface SplitterPanel {
  /** 栏键；缺省按数组下标兜底。 */
  key?: string | number;
  /** 栏内容。 */
  content: JSX.Element;
}

/** `<Splitter>` 入参。 */
export interface SplitterProps extends Omit<
  JSX.HTMLAttributes<HTMLDivElement>,
  'children' | 'onChange'
> {
  /** 两栏内容；多于两项时只取前两项（类型上不阻止，但语义只定义两栏）。 */
  panels: readonly [SplitterPanel, SplitterPanel] | readonly SplitterPanel[];
  /**
   * 分栏方向，恒输出为 `data-scui-orientation`。
   * @default 'horizontal'
   */
  direction?: SplitterDirection;
  /** 受控比例（第一栏占容器的百分比，0–100）；传入即受控。 */
  value?: number;
  /**
   * 非受控初值（百分比）。
   * @default 50
   */
  defaultValue?: number;
  /** 比例变化时触发；受控时只通知、不改内部状态。 */
  onChange?: (ratio: number) => void;
  /**
   * 第一栏最小比例（百分比）。
   * @default 10
   */
  min?: number;
  /**
   * 第一栏最大比例（百分比）。
   * @default 90
   */
  max?: number;
  /** 禁用拖拽与键盘调整（分隔条 `aria-disabled`，不再可聚焦）。 */
  disabled?: boolean;
  /** 分隔条的无障碍名称。 @default '调整面板大小' */
  separatorLabel?: string;
}
```

## 相关 Demo（完整源码见链接页）

- [左右分栏](../demos/splitter-basic.md)：分隔条是 role=separator 的可聚焦控件：方向键微调、PageUp / PageDown 大幅调整、Home / End 直达两端；比例用 big.js 十进制除法换算。（源文件 `packages/core/src/components/splitter/demos/basic.tsx`）
- [最小最大与受控](../demos/splitter-constrained.md)：min / max 同时约束拖拽与键盘：到头后继续按方向键不会越界；传入 value 即受控，组件只发 onChange。（源文件 `packages/core/src/components/splitter/demos/constrained.tsx`）
- [上下分栏](../demos/splitter-vertical.md)：direction 为 vertical 时改为上下分栏，分隔条的 aria-orientation 随之变成 horizontal，方向键也跟着换成上下。（源文件 `packages/core/src/components/splitter/demos/vertical.tsx`）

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
