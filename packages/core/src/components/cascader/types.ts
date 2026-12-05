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
