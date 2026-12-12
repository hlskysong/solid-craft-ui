/**
 * 下拉菜单（T5-11）。
 *
 * 分层：`primitives/anchored` 的 `PrimitivePopover` 是唯一浮层接缝，Portal /
 * 定位 / 箭头 / ESC / outside dismiss / 关闭后焦点归还全部由 Kobalte 实现。
 * 本文件只有三件事：受控优先级、菜单项与分割线、选中回写并关闭。
 * 不出现 `document.activeElement` / `onEscapeKeyDown` 等第二套焦点语义。
 */
import { createSignal, For, Show, splitProps, type JSX } from 'solid-js';

import {
  PrimitivePopover,
  type PrimitiveAnchorPlacement,
  type PrimitiveAnchoredAttributes,
} from '../../primitives';
import { CSS_PREFIX } from '../../scope';
import { classNames } from '../../utils/class-names';
import type { DropdownItem, DropdownProps } from './types';

const DROPDOWN_PROPS = [
  'items',
  'children',
  'placement',
  'open',
  'defaultOpen',
  'onOpenChange',
  'onSelect',
  'arrow',
  'disabled',
  'aria-label',
  'class',
] as const;

export function Dropdown(props: DropdownProps): JSX.Element {
  const [local, rest] = splitProps(props, DROPDOWN_PROPS);

  const [innerOpen, setInnerOpen] = createSignal(local.defaultOpen === true);
  const isOpen = () => local.open ?? innerOpen();
  const placement = (): PrimitiveAnchorPlacement => local.placement ?? 'bottom-start';

  const applyClose = (): void => {
    if (local.open === undefined) setInnerOpen(false);
    local.onOpenChange?.(false);
  };

  const handleOpenChange = (next: boolean): void => {
    if (local.open === undefined) setInnerOpen(next);
    local.onOpenChange?.(next);
  };

  const select = (item: DropdownItem): void => {
    if (item.disabled) return;
    local.onSelect?.(item.key);
    applyClose();
  };

  const contentAttributes = (): PrimitiveAnchoredAttributes => ({
    class: `${CSS_PREFIX}dropdown`,
    'data-scui-role': 'dropdown',
    'data-scui-anchor': placement(),
  });

  return (
    <PrimitivePopover
      open={isOpen()}
      onOpenChange={handleOpenChange}
      placement={placement()}
      arrow={local.arrow !== false}
      disabled={local.disabled}
      title=""
      trigger={local.children ?? '菜单'}
      triggerAttributes={{
        ...rest,
        class: classNames(`${CSS_PREFIX}dropdown__trigger`, local.class),
        'data-scui-role': 'dropdown-trigger',
      }}
      contentAttributes={contentAttributes()}
      titleAttributes={{ class: `${CSS_PREFIX}dropdown__title` }}
      arrowAttributes={{
        class: `${CSS_PREFIX}dropdown__arrow`,
        'data-scui-role': 'dropdown-arrow',
      }}
    >
      <div
        class={`${CSS_PREFIX}dropdown__menu`}
        data-scui-role="dropdown-menu"
        role="menu"
        aria-label={local['aria-label'] ?? '下拉菜单'}
      >
        <For each={local.items}>
          {(item, index) => (
            <>
              <Show when={item.divided === true && index() > 0}>
                <hr class={`${CSS_PREFIX}dropdown__divider`} data-scui-role="dropdown-divider" />
              </Show>
              <button
                type="button"
                class={`${CSS_PREFIX}dropdown__item`}
                data-scui-role="dropdown-item"
                data-scui-disabled={item.disabled ? '' : undefined}
                role="menuitem"
                disabled={item.disabled}
                onClick={() => select(item)}
              >
                {item.label}
              </button>
            </>
          )}
        </For>
      </div>
    </PrimitivePopover>
  );
}
