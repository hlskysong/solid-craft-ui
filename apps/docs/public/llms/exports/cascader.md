# Cascader 级联选择（`solid-craft/cascader`）

> 由 `pnpm generate:llms` 生成，请勿手工编辑。真源：`packages/core/package.json#exports` + `generated/api/*.json`（源自组件 `types.ts` JSDoc）；改源后需重新生成，否则 `pnpm check:llms` 失败。

## 概要

逐列展开与路径回显，支持按标题搜索直达和异步加载；展开与取层复用 Tree 引擎，浮层复用锚定原语。

## 条件导出

| 条件 | 产物路径 | 说明 |
| --- | --- | --- |
| `types` | `./dist/types/components/cascader/index.d.ts` | TypeScript 声明入口 |
| `solid` | `./dist/source/components/cascader/index.jsx` | 保留 JSX 的源码产物，供消费方按 SSR / CSR 目标重新编译 |
| `import` | `./dist/esm/components/cascader/index.js` | 编译后或静态产物 |
| `default` | `./dist/esm/components/cascader/index.js` | 编译后或静态产物 |

## 引入方式

```ts
import { /* 导出符号 */ } from 'solid-craft/cascader';
```

## API

### CascaderProps

继承：`Omit<   JSX.HTMLAttributes<HTMLDivElement>,   'value' \| 'defaultValue' \| 'onChange' \| 'onLoad' \| 'children' >`

| 属性 | 类型 | 默认值 | 说明 | 必填 |
| --- | --- | --- | --- | --- |
| `options` | `MaybeAccessor<readonly CascaderOption[]>` | — | 级联数据；值 / getter 均可。 | 是 |
| `value` | `MaybeAccessor<CascaderValue>` | — | 受控路径；支持传值或 getter。 | 否 |
| `defaultValue` | `CascaderValue` | — | 非受控初始路径；仅在挂载时读取一次。 @default [] | 否 |
| `onChange` | `CascaderChangeHandler` | — | 选中末端节点时触发，给出完整 key 路径与节点链。 | 否 |
| `placeholder` | `string` | — | 未选中时的占位文案，同时作无障碍名称回落。 @default '请选择' | 否 |
| `size` | `SelectionSize` | — | 尺寸。 @default 'medium' | 否 |
| `status` | `SelectionStatus` | — | 校验态；`error` 时输出 `data-scui-invalid="true"`。 @default 'default' | 否 |
| `disabled` | `MaybeAccessor<boolean>` | — | 禁用态。 @default false | 否 |
| `searchable` | `boolean` | — | 全文搜索：按节点标题匹配并在结果中展示完整路径。 @default false | 否 |
| `clearable` | `boolean` | — | 有值时渲染清除按钮。 @default false | 否 |
| `loadData` | `(node: TreeNode) => Promise<TreeNode[]>` | — | 异步加载子节点；只在末端且未提供 children 时触发。 | 否 |
| `onLoad` | `(node: TreeNode, children: TreeNode[]) => void` | — | 加载完成回调。 | 否 |
| `searchPlaceholder` | `string` | — | 搜索框占位与无障碍名称。 @default '搜索' | 否 |
| `emptyText` | `string` | — | 无匹配结果文案。 @default '无匹配结果' | 否 |
| `loadingText` | `string` | — | 加载中文案。 @default '加载中' | 否 |
| `clearLabel` | `string` | — | 清除按钮名称。 @default '清除' | 否 |
| `separator` | `string` | — | 路径分隔符，用于触发器回显与搜索结果标题。 @default ' / ' | 否 |
| `name` | `string` | — | 原生表单字段名，写入隐藏字段。 | 否 |


## 类型定义源码（含 JSDoc 全文）

源：`packages/core/src/components/cascader/types.ts`。此区块直接读取组件源码，因此 JSDoc / 默认值变更而未重新生成时会让 `pnpm check:llms` 失败。

```ts
/**
 * `Cascader` 的公共类型（T5-07）。
 *
 * 数据是 Tree 的 `TreeNode`，不另立一套字段：级联面板按 `path` 逐层取子节点，
 * 异步加载 / 键盘焦点复用 `tree-engine`，组件层只管「当前路径 + 搜索词」。
 * 值对外是路径上的节点 key 数组（`string[]`），支持 Form 字段值与受控值。
 */
import type { JSX } from 'solid-js';

import type { MaybeAccessor } from '../../utils/resolve-value';
import type { SelectionSize, SelectionStatus } from '../selection/selection-types';
import type { TreeNode } from '../tree';

/** 级联节点，直接复用 Tree 的节点形状。 */
export type CascaderOption = TreeNode;

/** 值：由根到末端的节点 key 路径；空数组表示未选中。 */
export type CascaderValue = string[];

/** 值变更回调：同时给出 key 路径与对应节点，省去调用方二次查找。 */
export type CascaderChangeHandler = (value: CascaderValue, nodes: readonly TreeNode[]) => void;

/** `Cascader` 的入参；原生 `div` 属性照常透传。 */
export interface CascaderProps extends Omit<
  JSX.HTMLAttributes<HTMLDivElement>,
  'value' | 'defaultValue' | 'onChange' | 'onLoad' | 'children'
> {
  /** 级联数据；值 / getter 均可。 */
  options: MaybeAccessor<readonly CascaderOption[]>;
  /** 受控路径；支持传值或 getter。 */
  value?: MaybeAccessor<CascaderValue>;
  /** 非受控初始路径；仅在挂载时读取一次。 @default [] */
  defaultValue?: CascaderValue;
  /** 选中末端节点时触发，给出完整 key 路径与节点链。 */
  onChange?: CascaderChangeHandler;
  /** 未选中时的占位文案，同时作无障碍名称回落。 @default '请选择' */
  placeholder?: string;
  /** 尺寸。 @default 'medium' */
  size?: SelectionSize;
  /** 校验态；`error` 时输出 `data-scui-invalid="true"`。 @default 'default' */
  status?: SelectionStatus;
  /** 禁用态。 @default false */
  disabled?: MaybeAccessor<boolean>;
  /** 全文搜索：按节点标题匹配并在结果中展示完整路径。 @default false */
  searchable?: boolean;
  /** 有值时渲染清除按钮。 @default false */
  clearable?: boolean;
  /** 异步加载子节点；只在末端且未提供 children 时触发。 */
  loadData?: (node: TreeNode) => Promise<TreeNode[]>;
  /** 加载完成回调。 */
  onLoad?: (node: TreeNode, children: TreeNode[]) => void;
  /** 搜索框占位与无障碍名称。 @default '搜索' */
  searchPlaceholder?: string;
  /** 无匹配结果文案。 @default '无匹配结果' */
  emptyText?: string;
  /** 加载中文案。 @default '加载中' */
  loadingText?: string;
  /** 清除按钮名称。 @default '清除' */
  clearLabel?: string;
  /** 路径分隔符，用于触发器回显与搜索结果标题。 @default ' / ' */
  separator?: string;
  /** 无障碍标签，缺省回落到占位文案。 */
  'aria-label'?: string;
  /** 原生表单字段名，写入隐藏字段。 */
  name?: string;
}
```

## 相关 Demo（完整源码见链接页）

- [异步加载](../demos/cascader-async.md)：展开末端节点时按需取子数据，加载态在选项行上提示；对旧请求的回包不覆盖新结果。（源文件 `packages/core/src/components/cascader/demos/async.tsx`）
- [基础用法](../demos/cascader-basic.md)：逐列展开地区，选中末端回填完整路径；点触发器旁的清除按钮可重置。（源文件 `packages/core/src/components/cascader/demos/basic.tsx`）
- [搜索直达](../demos/cascader-search.md)：输入标题关键字直接命中节点，结果展示从根到末端的完整路径，点选即回填。（源文件 `packages/core/src/components/cascader/demos/search.tsx`）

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
