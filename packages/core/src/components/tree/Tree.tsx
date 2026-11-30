/**
 * Tree 组件（T5-06）：展开 / 勾选 / 异步 / 虚拟 / 拖拽五能力。
 *
 * ARIA 树语义：根节点 `role="tree"`、节点 `role="treeitem"`、子节点容器
 * `role="group"`；层级用 `aria-level`，展开态用 `aria-expanded`，勾选三态用
 * `aria-checked`（`true` / `false` / `mixed`），选中态用 `aria-selected`。
 * 键盘：↑ / ↓ 移动焦点，→ 展开或进入首子，← 收起或回到父级，Home / End
 * 跳首尾，Enter / Space 切换展开（末端节点则选中）。
 *
 * 虚拟滚动用 `primitives/virtual` 的 `createVirtualRows`，服务端与客户端首帧
 * 渲染全量节点，`onMount` 后才切可见区，hydration 首帧一致。
 */
import { createMemo, createSignal, Index, onMount, Show, splitProps } from 'solid-js';

import { createVirtualRows } from '../../primitives/virtual';
import { CSS_PREFIX } from '../../scope';
import { classNames } from '../../utils/class-names';
import { createTreeEngine, checkStateOf } from './tree-engine';
import type { TreeDropPosition, TreeProps } from './types';

const TREE_PROPS = [
  'data',
  'defaultExpandedKeys',
  'expandedKeys',
  'defaultCheckedKeys',
  'checkedKeys',
  'defaultSelectedKeys',
  'selectedKeys',
  'checkable',
  'checkStrategy',
  'multiple',
  'loadData',
  'virtual',
  'draggable',
  'onExpand',
  'onCheck',
  'onSelect',
  'onLoad',
  'onDrop',
  'titleRender',
  'class',
] as const;

/** 拖拽落点按指针在节点行内的相对高度三等分。 */
function dropPositionOf(event: DragEvent): TreeDropPosition {
  const target = event.currentTarget as HTMLElement;
  const box = target.getBoundingClientRect();
  const ratio = box.height === 0 ? 0.5 : (event.clientY - box.top) / box.height;
  if (ratio < 0.3) return 'before';
  if (ratio > 0.7) return 'after';
  return 'inside';
}

function TreeRoot(props: TreeProps) {
  const [local, rest] = splitProps(props, TREE_PROPS);
  const engine = createTreeEngine(() => props);
  let scrollElement: HTMLDivElement | undefined = undefined;
  const [measured, setMeasured] = createSignal(false);

  // 虚拟配置缺省时仍无条件调用原语（hook 规则）；count=0 时不创建观察器。
  const virtualRows = createVirtualRows({
    count: () => (local.virtual ? engine.flatten().length : 0),
    rowHeight: () => local.virtual?.rowHeight ?? 24,
    overscan: () => local.virtual?.overscan ?? 5,
    getScrollElement: () => (local.virtual ? (scrollElement ?? null) : null),
  });

  onMount(() => setMeasured(true));

  const rows = createMemo(() => engine.flatten());
  const visibleRows = (): readonly (ReturnType<typeof engine.flatten>[number] & {
    virtualIndex: number;
  })[] => {
    if (!local.virtual) return rows().map((row) => ({ ...row, virtualIndex: 0 }));
    if (!virtualRows.ready() || !measured()) {
      return rows().map((row) => ({ ...row, virtualIndex: 0 }));
    }
    return virtualRows.items().flatMap((item) => {
      const row = rows()[item.index];
      return row ? [{ ...row, virtualIndex: item.index }] : [];
    });
  };

  const state = createMemo(() => engine.state());
  const checkedKeys = () => state().checked;

  const handleKeydown = (event: KeyboardEvent): void => {
    const handled: Record<string, () => void> = {
      ArrowDown: () => engine.moveFocus('down'),
      ArrowUp: () => engine.moveFocus('up'),
      Home: () => engine.moveFocus('home'),
      End: () => engine.moveFocus('end'),
      ArrowRight: () => {
        const key = state().focused;
        const target = key === undefined ? undefined : engine.node(key);
        if (!target) return engine.moveFocus('down');
        const kids = target.children ?? [];
        if (!state().expanded.includes(target.key) && kids.length > 0)
          engine.toggleExpand(target.key);
        else if (kids.length > 0) engine.moveFocus('down');
      },
      ArrowLeft: () => {
        const key = state().focused;
        const target = key === undefined ? undefined : engine.node(key);
        if (!target) return;
        if (state().expanded.includes(target.key)) engine.toggleExpand(target.key);
        else {
          const row = rows().find((item) => item.node.key === target.key);
          if (row?.parentKey !== undefined) {
            const parent = engine.node(row.parentKey);
            if (parent) engine.toggleExpand(parent.key);
          }
        }
      },
      Enter: () => engine.toggleFocusExpand(),
      ' ': () => engine.toggleFocusExpand(),
    };
    const action = handled[event.key];
    if (action) {
      event.preventDefault();
      action();
    }
  };

  return (
    <div
      {...rest}
      class={classNames(`${CSS_PREFIX}tree`, local.class)}
      data-scui-role="tree-root"
      data-scui-checkable={local.checkable ? '' : undefined}
      data-scui-draggable={local.draggable ? '' : undefined}
      data-scui-virtual={virtualRows.ready() && local.virtual ? '' : undefined}
    >
      <div
        ref={scrollElement}
        class={`${CSS_PREFIX}tree__scroll`}
        role="tree"
        data-scui-role="tree"
        tabIndex={0}
        aria-label={typeof rest['aria-label'] === 'string' ? rest['aria-label'] : undefined}
        aria-multiselectable={local.multiple ? 'true' : undefined}
        style={
          local.virtual ? { height: `${local.virtual.height}px`, overflow: 'auto' } : undefined
        }
        onKeyDown={handleKeydown}
      >
        <Show when={local.virtual}>
          <div style={{ height: `${virtualRows.paddingTop()}px` }} aria-hidden="true" />
        </Show>
        <Index each={visibleRows()}>
          {(row, index) => {
            const item = () => row();
            const key = () => item().node.key;
            const node = () => item().node;
            const expandable = () => item().expandable;
            const open = () => state().expanded.includes(key());
            const checked = () =>
              local.checkable ? checkStateOf(node(), checkedKeys()) : undefined;
            const selected = () => state().selected.includes(key());
            const isDragging = () => state().dragging === key();
            const isDropTarget = () => state().dropTarget?.key === key();
            const disabled = () => node().disabled === true;
            const level = () => item().level + 1;
            return (
              // biome-ignore lint/a11y/useFocusableInteractive: ARIA 树模式用 roving tabindex（下方 tabindex 动态 0/-1），静态检查不认表达式
              // biome-ignore lint/a11y/useKeyWithClickEvents: 键盘统一由外层 role=tree 容器的 onKeyDown 代理（方向键 / Home / End / Enter / Space）
              <div
                class={`${CSS_PREFIX}tree__row`}
                role="treeitem"
                data-scui-role="tree-item"
                data-scui-key={key()}
                data-scui-level={level()}
                data-scui-expandable={expandable() ? '' : undefined}
                data-scui-expanded={expandable() ? (open() ? 'true' : 'false') : undefined}
                data-scui-selected={selected() ? '' : undefined}
                data-scui-checked={checked()}
                data-scui-loading={item().loading ? '' : undefined}
                data-scui-dragging={isDragging() ? '' : undefined}
                data-scui-drop={isDropTarget() ? state().dropTarget?.position : undefined}
                data-scui-disabled={disabled() ? '' : undefined}
                data-scui-focused={state().focused === key() ? '' : undefined}
                aria-level={level()}
                aria-expanded={expandable() ? open() : undefined}
                aria-selected={selected()}
                aria-checked={checked()}
                aria-busy={item().loading ? 'true' : undefined}
                aria-disabled={disabled() ? 'true' : undefined}
                tabindex={state().focused === key() ? 0 : -1}
                style={{ 'padding-inline-start': `${(level() - 1) * 16 + 4}px` }}
                draggable={local.draggable && !disabled() ? true : undefined}
                onFocus={() => engine.focus(key())}
                onClick={() => {
                  if (disabled()) return;
                  engine.toggleSelect(key());
                  if (expandable()) {
                    engine.toggleExpand(key());
                    if (state().expanded.includes(key())) void engine.loadChildren(key());
                  }
                }}
                onDragStart={(event) => {
                  if (!local.draggable || disabled()) return;
                  event.dataTransfer?.setData('text/plain', key());
                  engine.startDrag(key());
                }}
                onDragOver={(event) => {
                  if (!local.draggable || state().dragging === undefined) return;
                  event.preventDefault();
                  engine.hoverDrag(key(), dropPositionOf(event));
                }}
                onDragLeave={() => {
                  if (state().dropTarget?.key === key()) engine.hoverDrag(key(), 'inside');
                }}
                onDrop={(event) => {
                  event.preventDefault();
                  engine.endDrag(true);
                }}
                onDragEnd={() => engine.endDrag(false)}
              >
                <span
                  class={`${CSS_PREFIX}tree__switch`}
                  data-scui-role="tree-switch"
                  aria-hidden="true"
                  onClick={(event) => {
                    event.stopPropagation();
                    if (!disabled() && expandable()) {
                      engine.toggleExpand(key());
                      if (state().expanded.includes(key())) void engine.loadChildren(key());
                    }
                  }}
                >
                  <Show when={item().loading}>…</Show>
                  <Show when={!item().loading && expandable()}>{open() ? '-' : '+'}</Show>
                </span>
                <Show when={local.checkable}>
                  {/* biome-ignore lint/a11y/useFocusableInteractive: 勾选由 treeitem 的 roving tabindex 承载，checkbox 是行内状态标记（tabindex=-1） */}
                  {/* biome-ignore lint/a11y/useKeyWithClickEvents: Space / Enter 由外层 tree 容器代理，点击 checkbox 只走同一 toggleCheck 出口 */}
                  {/* biome-ignore lint/a11y/useSemanticElements: 原生 input 无法表达 aria-checked=mixed 的三态外观（同 Table 的口径） */}
                  <span
                    class={`${CSS_PREFIX}tree__checkbox`}
                    data-scui-role="tree-checkbox"
                    role="checkbox"
                    aria-label={`勾选 ${node().title}`}
                    aria-checked={checked() ?? 'false'}
                    aria-disabled={disabled() ? 'true' : undefined}
                    tabindex={-1}
                    onClick={(event) => {
                      event.stopPropagation();
                      if (!disabled()) engine.toggleCheck(key());
                    }}
                  >
                    <Show when={checked() === 'true'}>v</Show>
                    <Show when={checked() === 'mixed'}>-</Show>
                  </span>
                </Show>
                <span class={`${CSS_PREFIX}tree__title`} data-scui-role="tree-title">
                  <Show when={local.titleRender} fallback={node().title}>
                    {(render) => render()(node())}
                  </Show>
                </span>
              </div>
            );
          }}
        </Index>
        <Show when={local.virtual}>
          <div style={{ height: `${virtualRows.paddingBottom()}px` }} aria-hidden="true" />
        </Show>
      </div>
    </div>
  );
}

const Tree = TreeRoot;

export { Tree };
