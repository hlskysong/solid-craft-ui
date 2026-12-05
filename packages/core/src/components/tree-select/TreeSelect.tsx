/**
 * 树选择（T5-07）：Tree + Select 组合。
 *
 * 树面板直接挂 `Tree` 组件：展开 / 勾选 / 异步 / 键盘 / ARIA 树语义全部复用，
 * 本文件不做第二份树交互，只负责值桥、搜索过滤、触发器回显与浮层接线。
 * 浮层由 `PrimitivePopover` 承担（Portal / 定位 / ESC / 焦点归还）。
 *
 * SSR：Panel 在 `useClientReady()` 后才装载；服务端只输出触发器与隐藏字段。
 */
import { createMemo, createSignal, For, Show, splitProps, type JSX } from 'solid-js';

import { PrimitivePopover } from '../../primitives';
import { CSS_PREFIX } from '../../scope';
import { classNames } from '../../utils/class-names';
import { resolveValue } from '../../utils/resolve-value';
import { useSelectionValue } from '../selection/use-selection-value';
import { Tree } from '../tree';
import type { TreeNode } from '../tree';
import type { TreeSelectProps, TreeSelectValue } from './types';

const TREE_SELECT_PROPS = [
  'data',
  'value',
  'defaultValue',
  'onChange',
  'multiple',
  'placeholder',
  'size',
  'status',
  'disabled',
  'searchable',
  'clearable',
  'defaultExpandedKeys',
  'expandedKeys',
  'loadData',
  'onLoad',
  'searchPlaceholder',
  'emptyText',
  'clearLabel',
  'separator',
  'aria-label',
  'name',
  'class',
] as const;

/** 递归过滤：保留命中节点及其祖先链，命中的子树全留。 */
function filterTree(nodes: readonly TreeNode[], keyword: string): readonly TreeNode[] {
  if (keyword === '') return nodes;
  const out: TreeNode[] = [];
  const walk = (items: readonly TreeNode[]): boolean => {
    let any = false;
    for (const node of items) {
      const kids = node.children ?? [];
      const childHit = walk(kids);
      const selfHit = node.title.toLocaleLowerCase().includes(keyword);
      if (childHit || selfHit) {
        out.push(selfHit && !childHit ? { ...node, children: [] } : { ...node, children: kids });
        any = true;
      }
    }
    return any;
  };
  walk(nodes);
  return out;
}

/** 全树查找 key → 节点。 */
function findNode(nodes: readonly TreeNode[], key: string): TreeNode | undefined {
  for (const node of nodes) {
    if (node.key === key) return node;
    const found = findNode(node.children ?? [], key);
    if (found) return found;
  }
  return undefined;
}

export function TreeSelect(props: TreeSelectProps): JSX.Element {
  const [local, rest] = splitProps(props, TREE_SELECT_PROPS);
  const bridge = useSelectionValue<TreeSelectValue>({
    value: () => local.value,
    defaultValue: () => local.defaultValue,
    onChange: () => (next) =>
      local.onChange?.(
        next,
        next
          .map((key) => findNode(data(), key))
          .filter((node): node is TreeNode => node !== undefined),
      ),
    fromField: (raw) => (Array.isArray(raw) ? raw.map(String) : []),
    fallback: () => [],
  });

  const [open, setOpen] = createSignal(false);
  const [query, setQuery] = createSignal('');

  const current = createMemo(() => bridge.value());
  const disabled = createMemo(
    () => Boolean(resolveValue(local.disabled ?? false)) || (bridge.field?.disabled() ?? false),
  );
  const status = () => local.status ?? bridge.field?.status() ?? 'default';
  const invalid = () => status() === 'error';
  const label = () => local['aria-label'] ?? local.placeholder ?? '请选择';
  const separator = () => local.separator ?? '、';
  const multiple = () => local.multiple === true;

  const data = createMemo(() => resolveValue(local.data));
  const visibleData = createMemo(() => filterTree(data(), query().trim().toLocaleLowerCase()));
  const matched = createMemo(() => {
    const keyword = query().trim().toLocaleLowerCase();
    return keyword === '' ? data().length : visibleData().length;
  });

  const selectedNodes = createMemo(() =>
    current()
      .map((key) => findNode(data(), key))
      .filter((node): node is TreeNode => node !== undefined),
  );
  const display = createMemo(() => {
    const nodes = selectedNodes();
    if (nodes.length === 0) return local.placeholder ?? '请选择';
    return nodes.map((node) => node.title).join(separator());
  });

  const commit = (keys: readonly string[]): void => {
    bridge.setValue([...keys]);
    if (!multiple()) setOpen(false);
  };

  const clear = (): void => {
    bridge.setValue([]);
    setQuery('');
  };

  return (
    <div
      {...rest}
      class={classNames(`${CSS_PREFIX}tree-select`, local.class)}
      data-scui-role="tree-select"
      data-scui-size={local.size ?? 'medium'}
      data-scui-invalid={invalid() ? 'true' : 'false'}
      data-scui-disabled={disabled() ? '' : undefined}
      data-scui-open={open() ? '' : undefined}
      data-scui-multiple={multiple() ? '' : undefined}
      data-scui-value={current().length > 0 ? current().join(',') : undefined}
    >
      <PrimitivePopover
        open={open()}
        onOpenChange={(next) => {
          setOpen(next);
          if (!next) setQuery('');
        }}
        placement="bottom-start"
        gutter={4}
        arrow={false}
        disabled={disabled()}
        title={label()}
        trigger={
          <span class={`${CSS_PREFIX}tree-select__value`} data-scui-role="tree-select-value">
            {display()}
          </span>
        }
        triggerAttributes={{
          ...bridge.field?.aria(),
          class: `${CSS_PREFIX}tree-select__trigger`,
          'data-scui-role': 'tree-select-trigger',
          'data-scui-invalid': invalid() ? 'true' : undefined,
          'aria-invalid': invalid() ? 'true' : 'false',
        }}
        contentAttributes={{
          class: `${CSS_PREFIX}tree-select__content`,
          'data-scui-role': 'tree-select-content',
        }}
        titleAttributes={{ class: `${CSS_PREFIX}tree-select__title` }}
      >
        <div class={`${CSS_PREFIX}tree-select__panel`}>
          <Show when={local.searchable}>
            <input
              class={`${CSS_PREFIX}tree-select__search`}
              data-scui-role="tree-select-search"
              type="search"
              value={query()}
              placeholder={local.searchPlaceholder ?? '搜索'}
              aria-label={local.searchPlaceholder ?? '搜索'}
              onInput={(event) => setQuery(event.currentTarget.value)}
            />
          </Show>
          <Show
            when={matched() > 0}
            fallback={
              <div
                class={`${CSS_PREFIX}tree-select__status`}
                data-scui-role="tree-select-empty"
                role="status"
              >
                {local.emptyText ?? '无匹配结果'}
              </div>
            }
          >
            <Tree
              class={`${CSS_PREFIX}tree-select__tree`}
              data={visibleData()}
              checkable={multiple()}
              multiple={multiple()}
              selectedKeys={multiple() ? undefined : current()}
              checkedKeys={multiple() ? current() : undefined}
              defaultExpandedKeys={local.defaultExpandedKeys}
              expandedKeys={local.expandedKeys}
              loadData={local.loadData}
              onLoad={local.onLoad}
              onSelect={(keys) => commit(keys)}
              onCheck={(keys) => commit(keys)}
              aria-label={label()}
            />
          </Show>
        </div>
      </PrimitivePopover>
      <Show when={local.clearable && !disabled() && current().length > 0}>
        <button
          type="button"
          class={`${CSS_PREFIX}tree-select__clear`}
          data-scui-role="tree-select-clear"
          aria-label={local.clearLabel ?? '清除'}
          onClick={(event) => {
            event.stopPropagation();
            clear();
          }}
        >
          ×
        </button>
      </Show>
      <For each={current()}>{(key) => <input type="hidden" name={local.name} value={key} />}</For>
    </div>
  );
}
