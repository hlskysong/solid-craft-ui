# TreeSelect 树选择（`solid-craft/tree-select`）

> 由 `pnpm generate:llms` 生成，请勿手工编辑。真源：`packages/core/package.json#exports` + `generated/api/*.json`（源自组件 `types.ts` JSDoc）；改源后需重新生成，否则 `pnpm check:llms` 失败。

## 概要

Tree 与 Select 组合：树面板直接复用 Tree 组件，支持单选回显、多选级联与搜索过滤；浮层由锚定原语承担。

## 条件导出

| 条件 | 产物路径 | 说明 |
| --- | --- | --- |
| `types` | `./dist/types/components/tree-select/index.d.ts` | TypeScript 声明入口 |
| `solid` | `./dist/source/components/tree-select/index.jsx` | 保留 JSX 的源码产物，供消费方按 SSR / CSR 目标重新编译 |
| `import` | `./dist/esm/components/tree-select/index.js` | 编译后或静态产物 |
| `default` | `./dist/esm/components/tree-select/index.js` | 编译后或静态产物 |

## 引入方式

```ts
import { /* 导出符号 */ } from 'solid-craft/tree-select';
```

## API

### TreeSelectProps

继承：`Omit<   JSX.HTMLAttributes<HTMLDivElement>,   'value' \| 'defaultValue' \| 'onChange' \| 'onLoad' \| 'children' >`

| 属性 | 类型 | 默认值 | 说明 | 必填 |
| --- | --- | --- | --- | --- |
| `data` | `MaybeAccessor<readonly TreeSelectNode[]>` | — | 树数据。 | 是 |
| `value` | `MaybeAccessor<TreeSelectValue>` | — | 受控选中 key。 | 否 |
| `defaultValue` | `TreeSelectValue` | — | 非受控初始值。 @default [] | 否 |
| `onChange` | `TreeSelectChangeHandler` | — | 选中 / 勾选变化时触发。 | 否 |
| `multiple` | `boolean` | — | 多选（勾选框 + 级联）。 @default false | 否 |
| `placeholder` | `string` | — | 未选中占位文案，同时作无障碍名称回落。 @default '请选择' | 否 |
| `size` | `SelectionSize` | — | 尺寸。 @default 'medium' | 否 |
| `status` | `SelectionStatus` | — | 校验态。 @default 'default' | 否 |
| `disabled` | `MaybeAccessor<boolean>` | — | 禁用态。 @default false | 否 |
| `searchable` | `boolean` | — | 本地搜索：按标题过滤并保留命中节点的上层链。 @default false | 否 |
| `clearable` | `boolean` | — | 有值时显示清除按钮。 @default false | 否 |
| `defaultExpandedKeys` | `readonly string[]` | — | 默认展开的 key。 | 否 |
| `expandedKeys` | `readonly string[]` | — | 受控展开 key。 | 否 |
| `loadData` | `(node: TreeNode) => Promise<TreeNode[]>` | — | 异步加载子节点。 | 否 |
| `onLoad` | `(node: TreeNode, children: TreeNode[]) => void` | — | 加载完成回调。 | 否 |
| `searchPlaceholder` | `string` | — | 搜索框占位。 @default '搜索' | 否 |
| `emptyText` | `string` | — | 无匹配文案。 @default '无匹配结果' | 否 |
| `clearLabel` | `string` | — | 清除按钮名称。 @default '清除' | 否 |
| `separator` | `string` | — | 多选回显分隔符。 @default '、' | 否 |
| `name` | `string` | — | 原生表单字段名。 | 否 |


## 类型定义源码（含 JSDoc 全文）

源：`packages/core/src/components/tree-select/types.ts`。此区块直接读取组件源码，因此 JSDoc / 默认值变更而未重新生成时会让 `pnpm check:llms` 失败。

```ts
/**
 * `TreeSelect` 的公共类型（T5-07）。
 *
 * Tree + Select 组合：树面板直接用 `Tree` 组件（展开 / 勾选 / 异步全复用），
 * 值形状是选中节点 key 数组；触发器与回显按 Select 口径（值桥 / 清除 / 空态）。
 */
import type { JSX } from 'solid-js';

import type { MaybeAccessor } from '../../utils/resolve-value';
import type { SelectionSize, SelectionStatus } from '../selection/selection-types';
import type { TreeNode } from '../tree';

/** 树节点，复用 Tree 的节点形状。 */
export type TreeSelectNode = TreeNode;

/** 值：选中节点 key 数组；单选时只有一个。 */
export type TreeSelectValue = string[];

/** 值变更回调：同时给出 key 与节点对象。 */
export type TreeSelectChangeHandler = (value: TreeSelectValue, nodes: readonly TreeNode[]) => void;

/** `TreeSelect` 的入参。 */
export interface TreeSelectProps extends Omit<
  JSX.HTMLAttributes<HTMLDivElement>,
  'value' | 'defaultValue' | 'onChange' | 'onLoad' | 'children'
> {
  /** 树数据。 */
  data: MaybeAccessor<readonly TreeSelectNode[]>;
  /** 受控选中 key。 */
  value?: MaybeAccessor<TreeSelectValue>;
  /** 非受控初始值。 @default [] */
  defaultValue?: TreeSelectValue;
  /** 选中 / 勾选变化时触发。 */
  onChange?: TreeSelectChangeHandler;
  /** 多选（勾选框 + 级联）。 @default false */
  multiple?: boolean;
  /** 未选中占位文案，同时作无障碍名称回落。 @default '请选择' */
  placeholder?: string;
  /** 尺寸。 @default 'medium' */
  size?: SelectionSize;
  /** 校验态。 @default 'default' */
  status?: SelectionStatus;
  /** 禁用态。 @default false */
  disabled?: MaybeAccessor<boolean>;
  /** 本地搜索：按标题过滤并保留命中节点的上层链。 @default false */
  searchable?: boolean;
  /** 有值时显示清除按钮。 @default false */
  clearable?: boolean;
  /** 默认展开的 key。 */
  defaultExpandedKeys?: readonly string[];
  /** 受控展开 key。 */
  expandedKeys?: readonly string[];
  /** 异步加载子节点。 */
  loadData?: (node: TreeNode) => Promise<TreeNode[]>;
  /** 加载完成回调。 */
  onLoad?: (node: TreeNode, children: TreeNode[]) => void;
  /** 搜索框占位。 @default '搜索' */
  searchPlaceholder?: string;
  /** 无匹配文案。 @default '无匹配结果' */
  emptyText?: string;
  /** 清除按钮名称。 @default '清除' */
  clearLabel?: string;
  /** 多选回显分隔符。 @default '、' */
  separator?: string;
  /** 无障碍标签。 */
  'aria-label'?: string;
  /** 原生表单字段名。 */
  name?: string;
}
```

## 相关 Demo（完整源码见链接页）

- [异步加载](../demos/tree-select-async.md)：展开末端节点时按需取子数据；Tree 的加载态与回调原样透传，面板无第二套加载实现。（源文件 `packages/core/src/components/tree-select/demos/async.tsx`）
- [基础用法](../demos/tree-select-basic.md)：单选树形回显；树的展开、键盘导航与 ARIA 语义直接复用 Tree 组件。（源文件 `packages/core/src/components/tree-select/demos/basic.tsx`）
- [多选与回显](../demos/tree-select-multiple.md)：勾选框走 Tree 的级联三态，触发器按选中路径回显；面板保持打开便于连续选取。（源文件 `packages/core/src/components/tree-select/demos/multiple.tsx`）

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
