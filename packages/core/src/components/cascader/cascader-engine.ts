/**
 * 级联引擎（T5-07）：逐层取列、路径提交、搜索与键盘焦点。
 *
 * 展开态 / 异步加载 / 有效子节点全部委托 `createTreeEngine`，组件层只多两样
 * 级联特有的状态：`path`（由根到当前层的 key 链）与 `query`（搜索词）。
 * 受控优先级：props.value 优先，内部只在非受控时写 path。
 */
import { createMemo, createRenderEffect, createSignal, type Accessor } from 'solid-js';

import { resolveValue } from '../../utils/resolve-value';
import { createTreeEngine } from '../tree/tree-engine';
import type { TreeNode, TreeNodeKey } from '../tree';
import type { CascaderProps, CascaderValue } from './types';

/** 一条搜索结果：完整节点链 + key 路径 + 拼接标题。 */
export interface CascaderHit {
  nodes: readonly TreeNode[];
  keys: TreeNodeKey[];
  label: string;
}

export interface CascaderEngine {
  /** 当前路径（由根到当前展开层）。 */
  path(): readonly TreeNodeKey[];
  /** 逐列节点：第 0 列是根，第 i 列是 path[i-1] 的子节点。 */
  columns(): readonly (readonly TreeNode[])[];
  /** 搜索命中；query 为空时返回空数组。 */
  hits(): readonly CascaderHit[];
  /** 当前键盘焦点 key。 */
  focused(): TreeNodeKey | undefined;
  /** 点击某层节点：可展开则下钻并提交前缀，叶子提交整条路径。 */
  activate(key: TreeNodeKey): CascaderValue | undefined;
  /** 键盘移动到指定节点（只改焦点）。 */
  focus(key: TreeNodeKey): void;
  /** 键盘上下：在当前列内移动焦点。 */
  move(direction: 'up' | 'down' | 'left' | 'right'): void;
  /** 点搜索结果：提交其完整路径。 */
  pick(hit: CascaderHit): CascaderValue;
  /** 设置搜索词。 */
  setQuery(value: string): void;
  /** 当前搜索词。 */
  query(): string;
  /** 树引擎暴露的加载态 key。 */
  loadingKeys(): readonly TreeNodeKey[];
  /** 最近一次提交路径对应的节点链，供 onChange 第二参使用。 */
  lastNodes(): readonly TreeNode[];
}

/** 从根数据里按 key 链找节点；异步加载的子节点由 tree.children() 补齐。 */
function findChain(
  roots: readonly TreeNode[],
  keys: readonly TreeNodeKey[],
  childOf: (key: TreeNodeKey) => readonly TreeNode[],
): TreeNode[] | undefined {
  const chain: TreeNode[] = [];
  let level = roots;
  for (const key of keys) {
    const node = level.find((item) => item.key === key);
    if (!node) return undefined;
    chain.push(node);
    level = childOf(node.key);
  }
  return chain;
}

/**
 * 创建级联引擎。`getProps().value` 走 getter，受控时每次读取都跟外部值。
 */
export function createCascaderEngine(getProps: Accessor<CascaderProps>): CascaderEngine {
  const [innerPath, setInnerPath] = createSignal<readonly TreeNodeKey[]>(
    (getProps().value ? resolveValue(getProps().value) : undefined) ??
      getProps().defaultValue ??
      [],
  );
  const [query, setQuery] = createSignal('');
  const [focused, setFocused] = createSignal<TreeNodeKey | undefined>();

  // 下钻是内部 UI 状态；外部受控 value 变化时同步路径（含清空），但交互本身
  // 不被 value 冻结 —— 受控语义只在「选中叶子是否回填」上体现（标准回弹）。
  createRenderEffect(() => {
    if (getProps().value !== undefined) {
      const next = resolveValue(getProps().value) ?? [];
      setInnerPath(next);
    }
  });

  const path = (): readonly TreeNodeKey[] => innerPath();

  // 展开态交给 tree-engine：path 就是它的受控 expandedKeys，异步加载也走同一出口。
  const tree = createTreeEngine(() => ({
    data: resolveValue(getProps().options),
    expandedKeys: path(),
    loadData: getProps().loadData,
    onLoad: getProps().onLoad,
  }));

  const columns = createMemo(() => {
    const data = resolveValue(getProps().options);
    const result: (readonly TreeNode[])[] = [data];
    for (const key of path()) {
      const kids = tree.children(key);
      if (kids.length === 0) break;
      result.push(kids);
    }
    return result;
  });

  const chainOf = (keys: readonly TreeNodeKey[]): TreeNode[] | undefined =>
    findChain(resolveValue(getProps().options), keys, (key) => tree.children(key));

  const hits = createMemo<CascaderHit[]>(() => {
    const keyword = query().trim().toLocaleLowerCase();
    if (keyword === '') return [];
    const out: CascaderHit[] = [];
    const separator = getProps().separator ?? ' / ';
    const walk = (nodes: readonly TreeNode[], trail: TreeNode[]): void => {
      for (const node of nodes) {
        const chain = [...trail, node];
        if (node.title.toLocaleLowerCase().includes(keyword)) {
          out.push({
            nodes: chain,
            keys: chain.map((item) => item.key),
            label: chain.map((item) => item.title).join(separator),
          });
        }
        if (chain.length < 8) walk(tree.children(node.key), chain);
      }
    };
    walk(resolveValue(getProps().options), []);
    return out;
  });

  const [lastNodes, setLastNodes] = createSignal<readonly TreeNode[]>([]);

  const commit = (keys: TreeNodeKey[]): CascaderValue | undefined => {
    const chain = chainOf(keys);
    if (!chain) return undefined;
    setLastNodes(chain);
    return keys;
  };

  const activate = (key: TreeNodeKey): CascaderValue | undefined => {
    const cols = columns();
    const colIndex = cols.findIndex((col) => col.some((item) => item.key === key));
    if (colIndex < 0) return undefined;
    const keyPath = [...path().slice(0, colIndex), key];
    const target = cols[colIndex]!.find((item) => item.key === key)!;
    const hasChildren = tree.children(key).length > 0 || getProps().loadData !== undefined;
    if (!target.disabled && hasChildren && !target.isLeaf) {
      setInnerPath(keyPath);
      setFocused(key);
      if (tree.children(key).length === 0 && getProps().loadData) void tree.loadChildren(key);
      return undefined;
    }
    setFocused(key);
    return commit(keyPath);
  };

  const move = (direction: 'up' | 'down' | 'left' | 'right'): void => {
    const cols = columns();
    const currentKey = focused();
    let col = cols.findIndex((column) => column.some((item) => item.key === currentKey));
    if (col < 0) col = 0;
    let row = Math.max(0, cols[col]?.findIndex((item) => item.key === currentKey) ?? 0);
    if (direction === 'up') row = Math.max(0, row - 1);
    else if (direction === 'down') row = Math.min((cols[col]?.length ?? 1) - 1, row + 1);
    else if (direction === 'left') {
      col = Math.max(0, col - 1);
      row = Math.min(row, (cols[col]?.length ?? 1) - 1);
    } else {
      const target = cols[col]?.[row];
      if (target && tree.children(target.key).length > 0 && !target.isLeaf) {
        setInnerPath([...path().slice(0, col), target.key]);
        col = Math.min(cols.length, col + 1);
        row = 0;
      }
    }
    const next = cols[col]?.[row];
    if (next) setFocused(next.key);
  };

  const pick = (hit: CascaderHit): CascaderValue => {
    setLastNodes(hit.nodes);
    return hit.keys;
  };

  return {
    path,
    columns,
    hits,
    focused,
    activate,
    focus: setFocused,
    move,
    pick,
    setQuery,
    query,
    loadingKeys: () => tree.state().loading,
    lastNodes,
  };
}
