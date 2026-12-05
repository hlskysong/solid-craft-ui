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
