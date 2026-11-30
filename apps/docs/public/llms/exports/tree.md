# Tree 树（`solid-craft/tree`）

> 由 `pnpm generate:llms` 生成，请勿手工编辑。真源：`packages/core/package.json#exports` + `generated/api/*.json`（源自组件 `types.ts` JSDoc）；改源后需重新生成，否则 `pnpm check:llms` 失败。

## 概要

展开、勾选、选中、异步加载、虚拟滚动与原生拖拽五能力；ARIA 树语义与键盘导航齐备，交互状态收在单一引擎。

## 条件导出

| 条件 | 产物路径 | 说明 |
| --- | --- | --- |
| `types` | `./dist/types/components/tree/index.d.ts` | TypeScript 声明入口 |
| `solid` | `./dist/source/components/tree/index.jsx` | 保留 JSX 的源码产物，供消费方按 SSR / CSR 目标重新编译 |
| `import` | `./dist/esm/components/tree/index.js` | 编译后或静态产物 |
| `default` | `./dist/esm/components/tree/index.js` | 编译后或静态产物 |

## 引入方式

```ts
import { /* 导出符号 */ } from 'solid-craft/tree';
```

## API

### TreeNode

继承：无

| 属性 | 类型 | 默认值 | 说明 | 必填 |
| --- | --- | --- | --- | --- |
| `key` | `TreeNodeKey` | — | 节点唯一键；同一树内不得重复。 | 是 |
| `title` | `string` | — | 节点标题；无 `titleRender` 时作为可访问名称。 | 是 |
| `children` | `TreeNode[]` | — | 子节点；空数组等同末端节点。 | 否 |
| `isLeaf` | `boolean` | — | 显式声明为末端节点（即便带 children 也不显示展开箭头）。 @default false | 否 |
| `disabled` | `boolean` | — | 禁用展开 / 勾选 / 选中 / 拖拽。 @default false | 否 |
| `checked` | `boolean` | — | 初始勾选态（受控 `checkedKeys` 优先）。 | 否 |
| `selected` | `boolean` | — | 初始选中态（受控 `selectedKeys` 优先）。 | 否 |

### TreeFlattenNode

继承：无

| 属性 | 类型 | 默认值 | 说明 | 必填 |
| --- | --- | --- | --- | --- |
| `node` | `TreeNode` | — | 原始节点。 | 是 |
| `level` | `number` | — | 从 0 起的层级。 | 是 |
| `parentKey` | `TreeNodeKey` | — | 父节点键；根节点为 `undefined`。 | 否 |
| `first` | `boolean` | — | 是否为可见同级中的第一个 / 最后一个，供键盘上下移动定位。 | 是 |
| `last` | `boolean` | — | — | 是 |
| `expandable` | `boolean` | — | 是否有可见子节点（展开箭头按此显示）。 | 是 |
| `loading` | `boolean` | — | 加载中（异步 loadData 进行中）。 | 是 |

### TreeDropInfo

继承：无

| 属性 | 类型 | 默认值 | 说明 | 必填 |
| --- | --- | --- | --- | --- |
| `dragKey` | `TreeNodeKey` | — | 被拖节点键。 | 是 |
| `dropKey` | `TreeNodeKey` | — | 目标节点键。 | 是 |
| `position` | `TreeDropPosition` | — | 相对目标的位置。 | 是 |

### TreeProps

继承：`Omit<   JSX.HTMLAttributes<HTMLDivElement>,   'children' \| 'onDrop' \| 'onExpand' \| 'onSelect' \| 'onLoad' \| 'onCheck' >`

| 属性 | 类型 | 默认值 | 说明 | 必填 |
| --- | --- | --- | --- | --- |
| `data` | `readonly TreeNode[]` | — | 节点数据。 | 是 |
| `defaultExpandedKeys` | `readonly TreeNodeKey[]` | — | 默认展开的键（非受控）。 | 否 |
| `expandedKeys` | `readonly TreeNodeKey[]` | — | 受控展开键；提供后内部点击只发 `onExpand`。 | 否 |
| `defaultCheckedKeys` | `readonly TreeNodeKey[]` | — | 默认勾选的键（非受控）。 | 否 |
| `checkedKeys` | `readonly TreeNodeKey[]` | — | 受控勾选键。 | 否 |
| `defaultSelectedKeys` | `readonly TreeNodeKey[]` | — | 默认选中的键（非受控）。 | 否 |
| `selectedKeys` | `readonly TreeNodeKey[]` | — | 受控选中键；单选语义，取第一个。 | 否 |
| `checkable` | `boolean` | — | 是否显示勾选框（可跨 T7 TreeSelect 复用）。 @default false | 否 |
| `checkStrategy` | `TreeCheckStrategy` | — | 勾选关联规则。 @default 'cascade' | 否 |
| `multiple` | `boolean` | — | 是否多选（勾选框独立于 selected）。 @default false | 否 |
| `loadData` | `TreeLoadData` | — | 异步加载子节点；只在末端节点且未提供 children 时触发。 | 否 |
| `virtual` | `{ rowHeight: number; height: number; overscan?: number }` | — | 虚拟滚动配置；缺省时全量渲染。 | 否 |
| `draggable` | `boolean` | — | 是否允许原生拖拽（同层重排 + 跨层移动）。 @default false | 否 |
| `onExpand` | `(keys: TreeNodeKey[], node: TreeNode) => void` | — | 展开态变化回调。 | 否 |
| `onCheck` | `(keys: TreeNodeKey[], node: TreeNode) => void` | — | 勾选态变化回调。 | 否 |
| `onSelect` | `(keys: TreeNodeKey[], node: TreeNode) => void` | — | 选中态变化回调。 | 否 |
| `onLoad` | `(node: TreeNode, children: TreeNode[]) => void` | — | 加载完成回调。 | 否 |
| `onDrop` | `(info: TreeDropInfo) => void` | — | 拖拽提交回调；组件只算落点、不改 data，重排由调用方落库。 | 否 |
| `titleRender` | `(node: TreeNode) => JSX.Element` | — | 自定义节点标题。 | 否 |


## 类型定义源码（含 JSDoc 全文）

源：`packages/core/src/components/tree/types.ts`。此区块直接读取组件源码，因此 JSDoc / 默认值变更而未重新生成时会让 `pnpm check:llms` 失败。

```ts
/**
 * `Tree` 的对外类型（T5-06，§4.2 P1 / docs/04 XL）。
 *
 * 五能力按任务逐项落地：展开 / 勾选 / 异步加载 / 虚拟滚动 / 拖拽。
 * 约束：
 * - **零新增依赖**：虚拟滚动复用 `primitives/virtual` 的 `createVirtualRows`；
 *   拖拽用原生 HTML5 DragEvent（与 Upload 同口径，拖拽库留到 v1.0）。
 * - **单一状态真源**：所有交互状态收在 `createTreeEngine`，视图层只读快照。
 * - **SSR-safe**：服务端与客户端首帧输出全量节点，`onMount` 后才仅显示可见区；
 *   `data-scui-virtual` / `data-scui-dragging` 首帧恒不输出。
 * - **ARIA 树语义**：`role="tree"` / `treeitem` / `group`，勾选三态走
 *   `aria-checked`（`true` / `false` / `mixed`），键盘方向键 + Home / End /
 *   Enter / Space 全链，axe `aria-required-children` 等判据 0 问题。
 */
import type { JSX } from 'solid-js';

/** 树节点键；用字符串，便于 `expandedKeys` 等集合与 DOM 属性定位。 */
export type TreeNodeKey = string;

/** 一个树节点；`children` 缺席或空数组时按末端节点处理。 */
export interface TreeNode {
  /** 节点唯一键；同一树内不得重复。 */
  key: TreeNodeKey;
  /** 节点标题；无 `titleRender` 时作为可访问名称。 */
  title: string;
  /** 子节点；空数组等同末端节点。 */
  children?: TreeNode[];
  /** 显式声明为末端节点（即便带 children 也不显示展开箭头）。 @default false */
  isLeaf?: boolean;
  /** 禁用展开 / 勾选 / 选中 / 拖拽。 @default false */
  disabled?: boolean;
  /** 初始勾选态（受控 `checkedKeys` 优先）。 */
  checked?: boolean;
  /** 初始选中态（受控 `selectedKeys` 优先）。 */
  selected?: boolean;
}

/** 异步加载回调；返回子节点数组，出错时节点回到未加载态以便重试。 */
export type TreeLoadData = (node: TreeNode) => Promise<TreeNode[]>;

/** 铺平后的可见节点（展开态下、按深度优先顺序）。 */
export interface TreeFlattenNode {
  /** 原始节点。 */
  node: TreeNode;
  /** 从 0 起的层级。 */
  level: number;
  /** 父节点键；根节点为 `undefined`。 */
  parentKey?: TreeNodeKey;
  /** 是否为可见同级中的第一个 / 最后一个，供键盘上下移动定位。 */
  first: boolean;
  last: boolean;
  /** 是否有可见子节点（展开箭头按此显示）。 */
  expandable: boolean;
  /** 加载中（异步 loadData 进行中）。 */
  loading: boolean;
}

/** 拖拽落点相对关系。 */
export type TreeDropPosition = 'before' | 'after' | 'inside';

/** 拖拽提交参数。 */
export interface TreeDropInfo {
  /** 被拖节点键。 */
  dragKey: TreeNodeKey;
  /** 目标节点键。 */
  dropKey: TreeNodeKey;
  /** 相对目标的位置。 */
  position: TreeDropPosition;
}

/** 勾选关联规则：默认父勾选带全部后代、子全选才勾父。 */
export type TreeCheckStrategy = 'cascade' | 'independent';

/** `Tree` 的对外 props。 */
export interface TreeProps extends Omit<
  JSX.HTMLAttributes<HTMLDivElement>,
  'children' | 'onDrop' | 'onExpand' | 'onSelect' | 'onLoad' | 'onCheck'
> {
  /** 节点数据。 */
  data: readonly TreeNode[];
  /** 默认展开的键（非受控）。 */
  defaultExpandedKeys?: readonly TreeNodeKey[];
  /** 受控展开键；提供后内部点击只发 `onExpand`。 */
  expandedKeys?: readonly TreeNodeKey[];
  /** 默认勾选的键（非受控）。 */
  defaultCheckedKeys?: readonly TreeNodeKey[];
  /** 受控勾选键。 */
  checkedKeys?: readonly TreeNodeKey[];
  /** 默认选中的键（非受控）。 */
  defaultSelectedKeys?: readonly TreeNodeKey[];
  /** 受控选中键；单选语义，取第一个。 */
  selectedKeys?: readonly TreeNodeKey[];
  /** 是否显示勾选框（可跨 T7 TreeSelect 复用）。 @default false */
  checkable?: boolean;
  /** 勾选关联规则。 @default 'cascade' */
  checkStrategy?: TreeCheckStrategy;
  /** 是否多选（勾选框独立于 selected）。 @default false */
  multiple?: boolean;
  /** 异步加载子节点；只在末端节点且未提供 children 时触发。 */
  loadData?: TreeLoadData;
  /** 虚拟滚动配置；缺省时全量渲染。 */
  virtual?: { rowHeight: number; height: number; overscan?: number };
  /** 是否允许原生拖拽（同层重排 + 跨层移动）。 @default false */
  draggable?: boolean;
  /** 展开态变化回调。 */
  onExpand?: (keys: TreeNodeKey[], node: TreeNode) => void;
  /** 勾选态变化回调。 */
  onCheck?: (keys: TreeNodeKey[], node: TreeNode) => void;
  /** 选中态变化回调。 */
  onSelect?: (keys: TreeNodeKey[], node: TreeNode) => void;
  /** 加载完成回调。 */
  onLoad?: (node: TreeNode, children: TreeNode[]) => void;
  /** 拖拽提交回调；组件只算落点、不改 data，重排由调用方落库。 */
  onDrop?: (info: TreeDropInfo) => void;
  /** 自定义节点标题。 */
  titleRender?: (node: TreeNode) => JSX.Element;
}
```

## 相关 Demo（完整源码见链接页）

- [异步加载](../demos/tree-async.md)：末端节点展开时调用 loadData；进行中输出 aria-busy，结果按序回填，后发不覆盖先发。（源文件 `packages/core/src/components/tree/demos/async.tsx`）
- [基础用法](../demos/tree-basic.md)：展开、选中与键盘导航；方向键移动焦点，回车切换展开，根节点带 aria 树语义。（源文件 `packages/core/src/components/tree/demos/basic.tsx`）
- [勾选与选中](../demos/tree-checkable.md)：勾选按关联规则连带后代、子项齐全再补父级；半选态用 aria-checked mixed 表达。（源文件 `packages/core/src/components/tree/demos/checkable.tsx`）
- [原生拖拽](../demos/tree-draggable.md)：HTML5 拖起节点、悬停三等分落点；组件只回调落点，数据重排交给调用方。（源文件 `packages/core/src/components/tree/demos/draggable.tsx`）
- [虚拟滚动](../demos/tree-virtual.md)：复用 Table 的虚拟原语；服务端与首帧输出全量节点，挂载后只渲染可见区。（源文件 `packages/core/src/components/tree/demos/virtual.tsx`）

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
