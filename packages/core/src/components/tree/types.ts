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
