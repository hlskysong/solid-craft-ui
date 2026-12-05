/**
 * Tree 引擎（T5-06）：展开 / 勾选 / 选中 / 异步加载 / 拖拽落点 / 键盘焦点
 * 全部收在本模块，视图层只读 `flatten()` 与 `state()`，不建第二份状态。
 *
 * 受控优先级：props 提供 `expandedKeys` / `checkedKeys` / `selectedKeys` 时，
 * 内部信号随之同步，但用户交互只发回调、不自行回弹（受控语义与 Table 一致）。
 *
 * SSR：服务端与客户端首帧都从 `default*` 或 props 的一组键算起，
 * 异步加载、拖拽、虚拟可见区都只在客户端交互后改变，首帧属性一致。
 */
import { createSignal, type Accessor } from 'solid-js';

import type {
  TreeCheckStrategy,
  TreeDropInfo,
  TreeDropPosition,
  TreeFlattenNode,
  TreeNode,
  TreeNodeKey,
  TreeProps,
} from './types';

export interface TreeState {
  /** 当前展开键（受控时来自 props）。 */
  expanded: readonly TreeNodeKey[];
  /** 当前勾选键。 */
  checked: readonly TreeNodeKey[];
  /** 当前选中键。 */
  selected: readonly TreeNodeKey[];
  /** 加载中的节点键。 */
  loading: readonly TreeNodeKey[];
  /** 键盘焦点所在节点键。 */
  focused?: TreeNodeKey;
  /** 正在拖拽的节点键。 */
  dragging?: TreeNodeKey;
  /** 当前落点（节点键 + 相对位置）。 */
  dropTarget?: { key: TreeNodeKey; position: TreeDropPosition };
}

export interface TreeEngine {
  /** 深度优先铺平后的可见节点（含层级与展开/加载标记）。 */
  flatten(): readonly TreeFlattenNode[];
  /** 只读状态快照。 */
  state(): TreeState;
  /** 当前节点的原始对象；找不到时undefined。 */
  node(key: TreeNodeKey): TreeNode | undefined;
  /** 节点的有效子节点（异步加载结果优先）；T5-07 供 Cascader 逐列取层复用。 */
  children(key: TreeNodeKey): readonly TreeNode[];
  /** 切换展开；返回的键集已按受控语义归一。 */
  toggleExpand(key: TreeNodeKey): void;
  /** 切换勾选（按级联规则连带后代 / 父节点）。 */
  toggleCheck(key: TreeNodeKey): void;
  /** 切换选中（单选或 by props.multiple）。 */
  toggleSelect(key: TreeNodeKey): void;
  /** 指针 / Tab 聚焦时把焦点同步给引擎（键盘移动仍走 moveFocus）。 */
  focus(key: TreeNodeKey): void;
  /** 键盘焦点移动：方向键 / Home / End。 */
  moveFocus(direction: 'up' | 'down' | 'home' | 'end'): void;
  /** 键盘展开 / 收起当前焦点节点。 */
  toggleFocusExpand(): void;
  /** 异步加载children；Promise 新旧交错用计数序号筛选，旧结果丢弃。 */
  loadChildren(key: TreeNodeKey): Promise<void>;
  /** 拖拽起点。 */
  startDrag(key: TreeNodeKey): void;
  /** 拖拽悬停。 */
  hoverDrag(key: TreeNodeKey, position: TreeDropPosition): void;
  /** 拖拽结束（含取消落点）。 */
  endDrag(commit: boolean): TreeDropInfo | undefined;
}

const keySet = (keys: readonly TreeNodeKey[] | undefined): Set<TreeNodeKey> => new Set(keys ?? []);

/** 收集一个节点的全部后代键（含自身）。 */
function collectSubtree(node: TreeNode): TreeNodeKey[] {
  const result: TreeNodeKey[] = [node.key];
  for (const child of node.children ?? []) result.push(...collectSubtree(child));
  return result;
}

/** 找到指定键的父链（由近到上层），供级联勾选向上补齐。 */
function ancestorChain(
  roots: readonly TreeNode[],
  target: TreeNodeKey,
  trail: TreeNodeKey[] = [],
): TreeNodeKey[] | undefined {
  for (const node of roots) {
    if (node.key === target) return trail;
    const next = [...trail, node.key];
    const found = ancestorChain(node.children ?? [], target, next);
    if (found) return found;
  }
  return undefined;
}

function findNode(roots: readonly TreeNode[], key: TreeNodeKey): TreeNode | undefined {
  for (const node of roots) {
    if (node.key === key) return node;
    const found = findNode(node.children ?? [], key);
    if (found) return found;
  }
  return undefined;
}

/**
 * 创建树引擎。所有入参都走 getter，保证受控 props 与内部信号保持同一真源。
 */
export function createTreeEngine(getProps: Accessor<TreeProps>): TreeEngine {
  const [expanded, setExpanded] = createSignal<readonly TreeNodeKey[]>(
    getProps().expandedKeys ?? getProps().defaultExpandedKeys ?? [],
  );
  const [checked, setChecked] = createSignal<readonly TreeNodeKey[]>(
    getProps().checkedKeys ?? getProps().defaultCheckedKeys ?? [],
  );
  const [selected, setSelected] = createSignal<readonly TreeNodeKey[]>(
    getProps().selectedKeys ?? getProps().defaultSelectedKeys ?? [],
  );
  const [loading, setLoading] = createSignal<readonly TreeNodeKey[]>([]);
  const [focused, setFocused] = createSignal<TreeNodeKey | undefined>();
  const [dragging, setDragging] = createSignal<TreeNodeKey | undefined>();
  const [dropTarget, setDropTarget] = createSignal<
    { key: TreeNodeKey; position: TreeDropPosition } | undefined
  >();
  // 异步加载结果以本地覆盖表存；不修改外部传入的 data（受控数据不可变）。
  const [loaded, setLoaded] = createSignal<Record<TreeNodeKey, TreeNode[]>>({});
  let loadSeq = 0;

  const data = (): readonly TreeNode[] => getProps().data ?? [];
  const strategy = (): TreeCheckStrategy => getProps().checkStrategy ?? 'cascade';

  /** 取节点的有效 children：优先异步加载结果，否则原始 children。 */
  const childrenOf = (node: TreeNode): readonly TreeNode[] =>
    loaded()[node.key] ?? node.children ?? [];

  const node = (key: TreeNodeKey): TreeNode | undefined => findNode(data(), key);

  /** 异步加载结果优先的原始子节点；供上层按层取列，不暴露内部 loaded 信号。 */
  const children = (key: TreeNodeKey): readonly TreeNode[] => {
    const target = node(key);
    return target ? childrenOf(target) : [];
  };

  /** 用有效 children 逐层铺平；展开态 + 加载覆盖都会影响可见行。 */
  const flatten = (): readonly TreeFlattenNode[] => {
    const open = keySet(getProps().expandedKeys ?? expanded());
    const busy = keySet(loading());
    const result: TreeFlattenNode[] = [];
    const walk = (
      nodes: readonly TreeNode[],
      level: number,
      parentKey: TreeNodeKey | undefined,
    ): void => {
      nodes.forEach((item, index) => {
        const kids = childrenOf(item);
        const expandable = !item.isLeaf && (kids.length > 0 || getProps().loadData !== undefined);
        const isOpen = open.has(item.key);
        result.push({
          node: item,
          level,
          parentKey,
          first: index === 0,
          last: index === nodes.length - 1,
          expandable,
          loading: busy.has(item.key),
        });
        if (expandable && isOpen) walk(kids, level + 1, item.key);
      });
    };
    walk(data(), 0, undefined);
    return result;
  };

  const state = (): TreeState => ({
    expanded: getProps().expandedKeys ?? expanded(),
    checked: getProps().checkedKeys ?? checked(),
    selected: getProps().selectedKeys ?? selected(),
    loading: loading(),
    focused: focused(),
    dragging: dragging(),
    dropTarget: dropTarget(),
  });

  const toggleExpand = (key: TreeNodeKey): void => {
    const current = new Set(state().expanded);
    if (current.has(key)) current.delete(key);
    else current.add(key);
    const next = [...current];
    setExpanded(next);
    const target = node(key);
    if (target) getProps().onExpand?.(next, target);
  };

  const toggleCheck = (key: TreeNodeKey): void => {
    const current = new Set(state().checked);
    const target = node(key);
    if (!target) return;
    const shouldCheck = !current.has(key);
    const affected = collectSubtree(target);
    // 级联时先同步后代；再按同级全选与否补齐父节点。
    if (shouldCheck) {
      for (const item of affected) current.add(item);
    } else {
      for (const item of affected) current.delete(item);
    }
    if (strategy() === 'cascade') {
      const chain = ancestorChain(data(), key) ?? [];
      for (const parentKey of chain.reverse()) {
        const parent = node(parentKey);
        if (!parent) continue;
        const all = collectSubtree(parent).slice(1);
        const every = all.length > 0 && all.every((item) => current.has(item));
        if (every) current.add(parentKey);
        else current.delete(parentKey);
      }
    }
    const next = [...current];
    setChecked(next);
    getProps().onCheck?.(next, target);
  };

  const toggleSelect = (key: TreeNodeKey): void => {
    const current = new Set(state().selected);
    const target = node(key);
    if (!target) return;
    const already = current.has(key);
    if (!getProps().multiple) current.clear();
    if (already && getProps().multiple) current.delete(key);
    else current.add(key);
    const next = [...current];
    setSelected(next);
    getProps().onSelect?.(next, target);
  };

  const focus = (key: TreeNodeKey): void => {
    setFocused(key);
  };

  const moveFocus = (direction: 'up' | 'down' | 'home' | 'end'): void => {
    const rows = flatten();
    if (rows.length === 0) return;
    const at = rows.findIndex((row) => row.node.key === focused());
    let next = 0;
    if (direction === 'home') next = 0;
    else if (direction === 'end') next = rows.length - 1;
    else if (at < 0) next = direction === 'down' ? 0 : rows.length - 1;
    else next = Math.max(0, Math.min(rows.length - 1, at + (direction === 'down' ? 1 : -1)));
    setFocused(rows[next]!.node.key);
  };

  const toggleFocusExpand = (): void => {
    const key = focused();
    if (key === undefined) return;
    const target = node(key);
    if (!target) return;
    if (target.isLeaf || childrenOf(target).length === 0) toggleSelect(key);
    else toggleExpand(key);
  };

  const loadChildren = async (key: TreeNodeKey): Promise<void> => {
    const target = node(key);
    const loader = getProps().loadData;
    if (!target || !loader || loaded()[key] !== undefined) return;
    if (target.isLeaf || (target.children?.length ?? 0) > 0) return;
    const seq = ++loadSeq;
    setLoading((keys) => [...keys, key]);
    try {
      const children = await loader(target);
      if (seq !== loadSeq) return; // 旧请求的结果丢弃，避免后发覆盖先发。
      setLoaded((map) => ({ ...map, [key]: children }));
      getProps().onLoad?.(target, children);
    } finally {
      if (seq === loadSeq) setLoading((keys) => keys.filter((item) => item !== key));
    }
  };

  const startDrag = (key: TreeNodeKey): void => {
    setDragging(key);
    setDropTarget(undefined);
  };

  const hoverDrag = (key: TreeNodeKey, position: TreeDropPosition): void => {
    if (dragging() === undefined) return;
    setDropTarget({ key, position });
  };

  const endDrag = (commit: boolean): TreeDropInfo | undefined => {
    const source = dragging();
    const target = dropTarget();
    setDragging(undefined);
    setDropTarget(undefined);
    if (!commit || source === undefined || target === undefined || source === target.key) {
      return undefined;
    }
    const info: TreeDropInfo = {
      dragKey: source,
      dropKey: target.key,
      position: target.position,
    };
    getProps().onDrop?.(info);
    return info;
  };

  return {
    flatten,
    state,
    node,
    children,
    toggleExpand,
    toggleCheck,
    toggleSelect,
    focus,
    moveFocus,
    toggleFocusExpand,
    loadChildren,
    startDrag,
    hoverDrag,
    endDrag,
  };
}

/** 供视图与测试读取当前勾选三态；`'mixed'` 只在部分后代勾选时出现。 */
export function checkStateOf(
  node: TreeNode,
  checkedKeys: readonly TreeNodeKey[],
  loaded: Record<TreeNodeKey, TreeNode[]> = {},
): 'true' | 'false' | 'mixed' {
  const checked = keySet(checkedKeys);
  if (checked.has(node.key)) return 'true';
  const children = loaded[node.key] ?? node.children ?? [];
  if (children.length === 0) return 'false';
  const flattened = collectSubtree({ ...node, children: [...children] }).slice(1);
  if (flattened.length === 0) return 'false';
  return flattened.some((key) => checked.has(key)) ? 'mixed' : 'false';
}

/** 导出供 SSR 骨架 / 单测使用：铺平给定数据，不依赖引擎实例。 */
export function flattenTree(
  data: readonly TreeNode[],
  expandedKeys: readonly TreeNodeKey[],
  loaded: Record<TreeNodeKey, TreeNode[]> = {},
  hasLoader = false,
): readonly TreeFlattenNode[] {
  const open = keySet(expandedKeys);
  const result: TreeFlattenNode[] = [];
  const walk = (
    nodes: readonly TreeNode[],
    level: number,
    parentKey: TreeNodeKey | undefined,
  ): void => {
    nodes.forEach((item, index) => {
      const kids = loaded[item.key] ?? item.children ?? [];
      const expandable = !item.isLeaf && (kids.length > 0 || hasLoader);
      result.push({
        node: item,
        level,
        parentKey,
        first: index === 0,
        last: index === nodes.length - 1,
        expandable,
        loading: false,
      });
      if (expandable && open.has(item.key)) walk(kids, level + 1, item.key);
    });
  };
  walk(data, 0, undefined);
  return result;
}

/** 供外部只读派生使用：一个节点是否处于加载中。 */
export function isLoading(keys: readonly TreeNodeKey[], key: TreeNodeKey): boolean {
  return keys.includes(key);
}

/** 内部使用的稳定 keySet 导出（测试断言集合一致性）。 */
export { keySet as treeKeySet };
