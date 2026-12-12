# Badge 徽标（`solid-craft/badge`）

> 由 `pnpm generate:llms` 生成，请勿手工编辑。真源：`packages/core/package.json#exports` + `generated/api/*.json`（源自组件 `types.ts` JSDoc）；改源后需重新生成，否则 `pnpm check:llms` 失败。

## 概要

计数与圆点两档走 data-scui-variant，配色沿用 data-scui-color；超过上限显示「上限+」，计数为 0 时默认整块缺席，圆点恒带无障碍文案。

## 条件导出

| 条件 | 产物路径 | 说明 |
| --- | --- | --- |
| `types` | `./dist/types/components/badge/index.d.ts` | TypeScript 声明入口 |
| `solid` | `./dist/source/components/badge/index.jsx` | 保留 JSX 的源码产物，供消费方按 SSR / CSR 目标重新编译 |
| `import` | `./dist/esm/components/badge/index.js` | 编译后或静态产物 |
| `default` | `./dist/esm/components/badge/index.js` | 编译后或静态产物 |

## 引入方式

```ts
import { /* 导出符号 */ } from 'solid-craft/badge';
```

## API

### BadgeProps

继承：`Omit<   JSX.HTMLAttributes<HTMLSpanElement>,   'children' \| 'color' >`

| 属性 | 类型 | 默认值 | 说明 | 必填 |
| --- | --- | --- | --- | --- |
| `count` | `number` | — | 计数；负数与 0 同属「无计数」，是否显示由 `showZero` 决定。 非整数 / 非有限值一律按 0 处理（不做隐式取整，避免展示与数据不一致）。 | 否 |
| `dot` | `boolean` | `false` | 圆点形态：不显示数字，只表示「有新内容」。 为真时无视 `count` / `showZero`（圆点本身就是状态，没有「0 条」这回事）。 | 否 |
| `maxCount` | `number` | `99` | 计数上限，超过时显示 `${maxCount}+`。 计数是整数，整数比较不涉浮点尾差；需要小数精度 / 大数格式化请用 `Statistic`（big.js）。 | 否 |
| `showZero` | `boolean` | `false` | 计数为 0 时是否仍显示 `0`。 | 否 |
| `color` | `BadgeColor` | `'danger'` | 配色，恒输出为 `data-scui-color`。 | 否 |
| `label` | `string` | `'未读'` | 计数节点的无障碍文案前缀；最终读作「`label` + 计数」。 | 否 |
| `children` | `JSX.Element` | — | 被包裹的内容；有内容时徽标浮在右上角，无内容时是独立徽标。 | 否 |


## 类型定义源码（含 JSDoc 全文）

源：`packages/core/src/components/badge/types.ts`。此区块直接读取组件源码，因此 JSDoc / 默认值变更而未重新生成时会让 `pnpm check:llms` 失败。

```ts
/**
 * `Badge` 的公共类型（T5-12）。
 *
 * 形态只有两档：**计数**与**圆点**，走 `data-scui-variant`（dot / count）——
 * AGENTS 硬约束 3 把「变体」指派给 `-variant`，Skeleton / Tabs / Tag 已各自枚举，
 * 这里不新开属性。配色复用 `data-scui-color`（与 Button / Tag 同口径）。
 *
 * 徽标「该不该显示」是**结构缺席**，不是状态属性：为 0 且 `showZero` 为假时
 * 计数节点整块不进 DOM（与 Tag 关闭后移除自身同口径）。
 */
import type { JSX } from 'solid-js';

/** 徽标配色，默认 `danger`（未读提示的通用语义）；与 Button 的 `data-scui-color` 同一套取值。 */
export type BadgeColor = 'primary' | 'neutral' | 'success' | 'warning' | 'danger';

/** `<Badge>` 入参。原生属性照常透传到根节点。 */
export interface BadgeProps extends Omit<
  JSX.HTMLAttributes<HTMLSpanElement>,
  'children' | 'color'
> {
  /**
   * 计数；负数与 0 同属「无计数」，是否显示由 `showZero` 决定。
   * 非整数 / 非有限值一律按 0 处理（不做隐式取整，避免展示与数据不一致）。
   */
  count?: number;
  /**
   * 圆点形态：不显示数字，只表示「有新内容」。
   * 为真时无视 `count` / `showZero`（圆点本身就是状态，没有「0 条」这回事）。
   * @default false
   */
  dot?: boolean;
  /**
   * 计数上限，超过时显示 `${maxCount}+`。
   * 计数是整数，整数比较不涉浮点尾差；需要小数精度 / 大数格式化请用 `Statistic`（big.js）。
   * @default 99
   */
  maxCount?: number;
  /**
   * 计数为 0 时是否仍显示 `0`。
   * @default false
   */
  showZero?: boolean;
  /**
   * 配色，恒输出为 `data-scui-color`。
   * @default 'danger'
   */
  color?: BadgeColor;
  /**
   * 计数节点的无障碍文案前缀；最终读作「`label` + 计数」。
   * @default '未读'
   */
  label?: string;
  /** 被包裹的内容；有内容时徽标浮在右上角，无内容时是独立徽标。 */
  children?: JSX.Element;
}
```

## 相关 Demo（完整源码见链接页）

- [包裹与独立两种用法](../demos/badge-basic.md)：有 children 时徽标浮在内容右上角，没有 children 时是独立徽标；计数节点的无障碍文案是「未读 计数」，圆点形态是「有新内容」。（源文件 `packages/core/src/components/badge/demos/basic.tsx`）
- [圆点与零值](../demos/badge-dot.md)：dot 只表达「有新内容」，不看 count；showZero 决定计数为 0 时是否还留一个 0 —— 默认不留，因为没有未读就是没有。（源文件 `packages/core/src/components/badge/demos/dot.tsx`）
- [上限与配色](../demos/badge-overflow.md)：count 超过 maxCount 时显示「上限+」，默认上限 99；配色沿用 data-scui-color 的五档取值，与 Button / Tag 同口径。（源文件 `packages/core/src/components/badge/demos/overflow.tsx`）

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
