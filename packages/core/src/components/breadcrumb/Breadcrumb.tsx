/**
 * 面包屑（T5-10）。
 *
 * 结构：`<nav>` 根 + 有序项列表；分隔符是 aria-hidden 的装饰节点，插在相邻两项之间
 * （末项后不渲染）；末项带 `aria-current="page"`。带 `menu` 的项用锚定浮层原语
 * 渲染下拉，Portal / 定位 / ESC / 焦点归还全部由原语承担，组件层零重复实现。
 *
 * SSR：服务端输出完整层级骨架与下拉触发器静态按钮；浮层内容经 Portal 只在客户端
 * 挂载，`data-scui-role="breadcrumb-dropdown"` 首帧零输出（counts 锁 0）。
 */
import { For, Show, splitProps, type JSX } from 'solid-js';

import {
  PrimitivePopover,
  type PrimitiveAnchoredAttributes,
  type PrimitiveAnchorPlacement,
} from '../../primitives';
import { CSS_PREFIX } from '../../scope';
import { classNames } from '../../utils/class-names';
import type { BreadcrumbItem, BreadcrumbMenuItem, BreadcrumbProps } from './types';

const BREADCRUMB_PROPS = [
  'items',
  'separator',
  'placement',
  'arrow',
  'aria-label',
  'class',
  'style',
] as const;

export function Breadcrumb(props: BreadcrumbProps): JSX.Element {
  const [local, rest] = splitProps(props, BREADCRUMB_PROPS);
  const separator = (): string => local.separator ?? '/';
  const placement = (): PrimitiveAnchorPlacement => local.placement ?? 'bottom-start';

  const renderMenu = (menuItem: BreadcrumbItem): JSX.Element => {
    const menu = (): BreadcrumbMenuItem[] => menuItem.menu ?? [];
    const trigger = (): JSX.Element => (
      <span class={`${CSS_PREFIX}breadcrumb__trigger`} data-scui-role="breadcrumb-trigger">
        {menuItem.label}
        <span class={`${CSS_PREFIX}breadcrumb__caret`} aria-hidden="true">
          +
        </span>
      </span>
    );
    const contentAttributes = (): PrimitiveAnchoredAttributes => ({
      class: `${CSS_PREFIX}breadcrumb__dropdown`,
      'data-scui-role': 'breadcrumb-dropdown',
      'data-scui-anchor': placement(),
    });
    return (
      <PrimitivePopover
        placement={placement()}
        arrow={local.arrow === true}
        title={menuItem.label}
        trigger={trigger()}
        triggerAttributes={{
          class: `${CSS_PREFIX}breadcrumb__dropdown-trigger`,
          'data-scui-role': 'breadcrumb-dropdown-trigger',
        }}
        contentAttributes={contentAttributes()}
        titleAttributes={{
          class: `${CSS_PREFIX}breadcrumb__dropdown-title`,
          'data-scui-role': 'breadcrumb-dropdown-title',
        }}
        arrowAttributes={{
          class: `${CSS_PREFIX}breadcrumb__dropdown-arrow`,
          'data-scui-role': 'breadcrumb-dropdown-arrow',
        }}
      >
        <div class={`${CSS_PREFIX}breadcrumb__menu`} role="menu" data-scui-role="breadcrumb-menu">
          <For each={menu()}>
            {(option) => (
              <button
                type="button"
                class={`${CSS_PREFIX}breadcrumb__menu-item`}
                role="menuitem"
                data-scui-role="breadcrumb-menu-item"
                data-scui-key={option.key}
                onClick={() => option.onSelect?.(option.key)}
              >
                {option.label}
              </button>
            )}
          </For>
        </div>
      </PrimitivePopover>
    );
  };

  const renderItem = (item: BreadcrumbItem, index: number, last: boolean): JSX.Element => {
    const hasMenu = () => !last && (item.menu?.length ?? 0) > 0;
    return (
      <li
        class={`${CSS_PREFIX}breadcrumb__item`}
        data-scui-role="breadcrumb-item"
        data-scui-key={item.key ?? String(index)}
        data-scui-current={last ? '' : undefined}
        aria-current={last ? 'page' : undefined}
      >
        <Show
          when={hasMenu()}
          fallback={
            item.href !== undefined ? (
              <a
                class={`${CSS_PREFIX}breadcrumb__link`}
                data-scui-role="breadcrumb-link"
                href={item.href}
              >
                {item.label}
              </a>
            ) : (
              <span class={`${CSS_PREFIX}breadcrumb__text`} data-scui-role="breadcrumb-text">
                {item.label}
              </span>
            )
          }
        >
          {renderMenu(item)}
        </Show>
        <Show when={!last}>
          <span
            class={`${CSS_PREFIX}breadcrumb__separator`}
            data-scui-role="breadcrumb-separator"
            aria-hidden="true"
          >
            {separator()}
          </span>
        </Show>
      </li>
    );
  };

  return (
    <nav
      {...rest}
      class={classNames(`${CSS_PREFIX}breadcrumb`, local.class)}
      style={local.style}
      aria-label={local['aria-label'] ?? '面包屑'}
      data-scui-role="breadcrumb"
    >
      <ol class={`${CSS_PREFIX}breadcrumb__list`} data-scui-role="breadcrumb-list">
        <For each={local.items}>
          {(item, index) => renderItem(item, index(), index() === local.items.length - 1)}
        </For>
      </ol>
    </nav>
  );
}
