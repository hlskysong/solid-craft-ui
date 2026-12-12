# List 列表（`solid-craft/list`）

> 由 `pnpm generate:llms` 生成，请勿手工编辑。真源：`packages/core/package.json#exports` + `generated/api/*.json`（源自组件 `types.ts` JSDoc）；改源后需重新生成，否则 `pnpm check:llms` 失败。

## 概要

数据驱动的基础列表：条目渲染走 Index，数据换引用不重建整行；空态复用 Empty、加载态复用 Spin，两者互斥。

## 条件导出

| 条件 | 产物路径 | 说明 |
| --- | --- | --- |
| `types` | `./dist/types/components/list/index.d.ts` | TypeScript 声明入口 |
| `solid` | `./dist/source/components/list/index.jsx` | 保留 JSX 的源码产物，供消费方按 SSR / CSR 目标重新编译 |
| `import` | `./dist/esm/components/list/index.js` | 编译后或静态产物 |
| `default` | `./dist/esm/components/list/index.js` | 编译后或静态产物 |

## 引入方式

```ts
import { /* 导出符号 */ } from 'solid-craft/list';
```

## API

### ListProps

继承：`Omit<   JSX.HTMLAttributes<HTMLDivElement>,   'children' >`

| 属性 | 类型 | 默认值 | 说明 | 必填 |
| --- | --- | --- | --- | --- |
| `dataSource` | `readonly T[]` | — | 数据源；缺省视为空列表。 | 否 |
| `renderItem` | `(item: T, index: number) => JSX.Element` | — | 单条渲染函数，拿到数据与下标。 | 否 |
| `header` | `JSX.Element` | — | 列表头部（标题、筛选器等）。 | 否 |
| `footer` | `JSX.Element` | — | 列表尾部（分页、汇总等）。 | 否 |
| `loading` | `boolean` | `false` | 加载态：条目区换成 `Spin`。 复用存在即真的 `data-scui-loading`（Table / Card 同口径）。 | 否 |
| `bordered` | `boolean` | `false` | 外边框；为真时输出存在即真的 `data-scui-bordered`。 | 否 |
| `size` | `ListSize` | `'medium'` | 尺寸，恒输出为 `data-scui-size`。 | 否 |
| `emptyText` | `JSX.Element` | — | 空态文案；缺省沿用 `Empty` 的默认文案。 | 否 |
| `empty` | `JSX.Element` | — | 空态自定义内容（整块接管 `Empty` 之上的占位）。 | 否 |


## 类型定义源码（含 JSDoc 全文）

源：`packages/core/src/components/list/types.ts`。此区块直接读取组件源码，因此 JSDoc / 默认值变更而未重新生成时会让 `pnpm check:llms` 失败。

```ts
/**
 * `List` 的公共类型（T5-12）。
 *
 * 列表是**数据驱动**的基础容器：给定 `dataSource` 与 `renderItem`，负责
 * 头部 / 条目 / 空态 / 加载态 / 尾部五段的稳定结构。外观开关只留
 * `bordered`（复用存在即真的 `data-scui-bordered`）与 `size`（`data-scui-size`）。
 *
 * 空态与加载态**复用** `Empty` / `Spin`，不自建第二套骨架（与 Table 同口径）。
 */
import type { JSX } from 'solid-js';

/** 列表尺寸，默认 `medium`；只影响条目内距与字号。 */
export type ListSize = 'small' | 'medium' | 'large';

/** `<List>` 入参。原生属性照常透传到根节点。 */
export interface ListProps<T = unknown> extends Omit<
  JSX.HTMLAttributes<HTMLDivElement>,
  'children'
> {
  /** 数据源；缺省视为空列表。 */
  dataSource?: readonly T[];
  /** 单条渲染函数，拿到数据与下标。 */
  renderItem?: (item: T, index: number) => JSX.Element;
  /** 列表头部（标题、筛选器等）。 */
  header?: JSX.Element;
  /** 列表尾部（分页、汇总等）。 */
  footer?: JSX.Element;
  /**
   * 加载态：条目区换成 `Spin`。
   * 复用存在即真的 `data-scui-loading`（Table / Card 同口径）。
   * @default false
   */
  loading?: boolean;
  /**
   * 外边框；为真时输出存在即真的 `data-scui-bordered`。
   * @default false
   */
  bordered?: boolean;
  /**
   * 尺寸，恒输出为 `data-scui-size`。
   * @default 'medium'
   */
  size?: ListSize;
  /** 空态文案；缺省沿用 `Empty` 的默认文案。 */
  emptyText?: JSX.Element;
  /** 空态自定义内容（整块接管 `Empty` 之上的占位）。 */
  empty?: JSX.Element;
}
```

## 相关 Demo（完整源码见链接页）

- [数据驱动的基础列表](../demos/list-basic.md)：给定 dataSource 与 renderItem 即可；头部与尾部按内容缺席，条目渲染走 Index，数据换引用不会重建整行节点。（源文件 `packages/core/src/components/list/demos/basic.tsx`）
- [尺寸与边框](../demos/list-bordered.md)：尺寸走 data-scui-size 只改内距与字号；bordered 输出存在即真的 data-scui-bordered，切换前后尺寸不抖。（源文件 `packages/core/src/components/list/demos/bordered.tsx`）
- [空态与加载态](../demos/list-state.md)：空态复用 Empty、加载态复用 Spin，两者互斥：加载中不显示空态，空列表不显示转圈。（源文件 `packages/core/src/components/list/demos/state.tsx`）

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
