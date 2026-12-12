/**
 * 导航菜单（T5-10）。
 *
 * ARIA 菜单语义：根 `role="menu"`（水平模式为 `menubar`）、项 `role="menuitem"`；
 * 展开态用 `aria-expanded`，当前项用 `aria-current="page"`。结构与 Tree 同口径 ——
 * 用 div 容器承载 role，不用 ul/li（避免 axe 的 aria-required-children）。
 * 键盘焦点走 roving tabindex（仅当前项 tabIndex=0），方向键 / Home / End /
 * Enter / Space 由根节点 onKeyDown 单点代理，组件层不引入路由库。
 *
 * SSR：服务端首帧输出完整菜单树（含展开态）与焦点首项，无 Portal、无 `window` 读取；
 * 折叠态只落 data 属性由 CSS 收窄文案，不改 DOM 结构，hydration 首帧一致。
 */
import { For, Show, splitProps, type JSX } from 'solid-js';

import { CSS_PREFIX } from '../../scope';
import { classNames } from '../../utils/class-names';
import { createMenuEngine, type MenuFlatItem } from './menu-engine';
import type { MenuItem, MenuMode, MenuProps } from './types';

const MENU_PROPS = [
  'items',
  'mode',
  'collapsed',
  'selectedKey',
  'defaultSelectedKey',
  'openKeys',
  'defaultOpenKeys',
  'onSelect',
  'onOpenChange',
  'aria-label',
  'class',
  'style',
] as const;

export function Menu(props: MenuProps): JSX.Element {
  const [local, rest] = splitProps(props, MENU_PROPS);
  const engine = createMenuEngine({
    items: () => local.items ?? [],
    selectedKey: () => local.selectedKey,
    defaultSelectedKey: () => local.defaultSelectedKey,
    openKeys: () => local.openKeys,
    defaultOpenKeys: () => local.defaultOpenKeys,
    mode: () => local.mode ?? 'vertical',
    onOpenChange: () => local.onOpenChange,
  });

  const mode = (): MenuMode => local.mode ?? 'vertical';
  const collapsed = (): boolean => local.collapsed === true;
  const state = (): ReturnType<typeof engine.state> => engine.state();

  const onItemClick = (item: MenuItem): void => {
    if (item.disabled === true) return;
    engine.select(item.key);
    local.onSelect?.(item.key);
    if ((item.children ?? []).length > 0) engine.toggleOpen(item.key);
  };

  const handleKeydown = (event: KeyboardEvent & { currentTarget: HTMLDivElement }): void => {
    const horizontal = mode() === 'horizontal';
    const prevKey = horizontal ? 'ArrowLeft' : 'ArrowUp';
    const nextKey = horizontal ? 'ArrowRight' : 'ArrowDown';
    const openKey = horizontal ? 'ArrowDown' : 'ArrowRight';
    const closeKey = horizontal ? 'ArrowUp' : 'ArrowLeft';
    const current = state().focused;
    const currentRow =
      current === undefined ? undefined : engine.visible().find((row) => row.item.key === current);

    let handled = true;
    switch (event.key) {
      case prevKey:
        engine.moveFocus('prev');
        break;
      case nextKey:
        engine.moveFocus('next');
        break;
      case openKey:
        if (!currentRow?.expandable || !engine.openFirstChild(current!)) {
          engine.moveFocus('next');
        }
        break;
      case closeKey:
        if (!current || !engine.closeOrParent(current)) engine.moveFocus('prev');
        break;
      case 'Home':
        engine.moveFocus('home');
        break;
      case 'End':
        engine.moveFocus('end');
        break;
      case 'Enter':
      case ' ':
        if (current) {
          const item = engine.item(current);
          if (item) onItemClick(item);
        }
        break;
      default:
        handled = false;
    }
    if (handled) {
      event.preventDefault();
      event.stopPropagation();
      // roving tabindex 只改信号不会移动真实焦点；方向键后主动把 DOM 焦点交给新项。
      const next = state().focused;
      if (next !== undefined && next !== current) {
        const el = event.currentTarget.querySelector<HTMLElement>(`[data-scui-key="${next}"]`);
        el?.focus();
      }
    }
  };

  const renderRow = (row: MenuFlatItem): JSX.Element => {
    const item = () => row.item;
    const expandable = () => row.expandable;
    const opened = () => state().open.includes(item().key);
    const selected = () => state().selected === item().key;
    const focused = () => state().focused === item().key;
    const disabled = () => item().disabled === true;
    return (
      // biome-ignore lint/a11y/useFocusableInteractive: ARIA 菜单用 roving tabindex（下方 tabIndex 动态 0/-1），静态检查不认表达式
      // biome-ignore lint/a11y/useKeyWithClickEvents: 键盘统一由根 menu 容器的 onKeyDown 代理（方向键 / Home / End / Enter / Space）
      <div
        class={`${CSS_PREFIX}menu__item`}
        role="menuitem"
        data-scui-role="menu-item"
        data-scui-key={item().key}
        data-scui-level={row.level}
        data-scui-expandable={expandable() ? '' : undefined}
        data-scui-expanded={expandable() ? (opened() ? 'true' : 'false') : undefined}
        data-scui-current={selected() ? '' : undefined}
        data-scui-focused={focused() ? '' : undefined}
        data-scui-disabled={disabled() ? '' : undefined}
        aria-expanded={expandable() ? opened() : undefined}
        aria-current={selected() ? 'page' : undefined}
        aria-disabled={disabled() ? 'true' : undefined}
        tabIndex={focused() ? 0 : -1}
        onFocus={() => engine.focus(item().key)}
        onClick={() => onItemClick(item())}
        style={{ 'padding-inline-start': `${(row.level - 1) * 16 + 8}px` }}
      >
        <Show when={item().icon !== undefined}>
          <span class={`${CSS_PREFIX}menu__icon`} data-scui-role="menu-icon" aria-hidden="true">
            {item().icon}
          </span>
        </Show>
        <span class={`${CSS_PREFIX}menu__label`} data-scui-role="menu-label">
          {collapsed() && item().icon === undefined ? item().label.slice(0, 1) : item().label}
        </span>
        <Show when={expandable()}>
          <span class={`${CSS_PREFIX}menu__expand`} data-scui-role="menu-expand" aria-hidden="true">
            {opened() ? '-' : '+'}
          </span>
        </Show>
      </div>
    );
  };

  return (
    <div
      {...rest}
      class={classNames(`${CSS_PREFIX}menu`, local.class)}
      style={local.style}
      data-scui-role="menu-root"
      data-scui-mode={mode()}
      data-scui-collapsed={collapsed() ? '' : undefined}
    >
      {/* biome-ignore lint/a11y/useAriaPropsSupportedByRole: role 随模式在 menu / menubar 间切换，二者都支持 aria-label，静态分析无法判定动态 role */}
      {/* biome-ignore lint/a11y/noStaticElementInteractions: 根容器承载 roving tabindex 的方向键代理，子节点各自可聚焦（同 Tree 的 role=tree 容器口径） */}
      <div
        class={`${CSS_PREFIX}menu__list`}
        role={mode() === 'horizontal' ? 'menubar' : 'menu'}
        aria-label={local['aria-label'] ?? '导航菜单'}
        data-scui-role="menu"
        onKeyDown={handleKeydown}
      >
        <For each={engine.visible()}>{(row) => renderRow(row)}</For>
      </div>
    </div>
  );
}
