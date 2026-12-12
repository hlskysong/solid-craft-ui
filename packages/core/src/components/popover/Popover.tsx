/**
 * 富内容气泡（T5-11）。
 *
 * `PrimitivePopover` 承担全部浮层职责：Portal / 定位 / 箭头 / ESC /
 * outside dismiss / 关闭后焦点归还。本组件只提供属性包与受控优先级，
 * 不写 `document.activeElement` / `onEscapeKeyDown` 等第二套语义。
 *
 * SSR：触发器静态输出，浮层内容经 Portal 只在客户端挂载。
 */
import { createSignal, Show, splitProps, type JSX } from 'solid-js';

import {
  PrimitivePopover,
  type PrimitiveAnchorPlacement,
  type PrimitiveAnchoredAttributes,
} from '../../primitives';
import { CSS_PREFIX } from '../../scope';
import { classNames } from '../../utils/class-names';
import type { PopoverProps } from './types';

const POPOVER_PROPS = [
  'trigger',
  'title',
  'description',
  'children',
  'placement',
  'open',
  'defaultOpen',
  'onOpenChange',
  'arrow',
  'disabled',
  'class',
] as const;

export function Popover(props: PopoverProps): JSX.Element {
  const [local, rest] = splitProps(props, POPOVER_PROPS);

  const [innerOpen, setInnerOpen] = createSignal(local.defaultOpen === true);
  const isOpen = () => local.open ?? innerOpen();
  const placement = (): PrimitiveAnchorPlacement => local.placement ?? 'top';

  const handleOpenChange = (next: boolean): void => {
    if (local.open === undefined) setInnerOpen(next);
    local.onOpenChange?.(next);
  };

  const contentAttributes = (): PrimitiveAnchoredAttributes => ({
    class: `${CSS_PREFIX}popover`,
    'data-scui-role': 'popover',
    'data-scui-anchor': placement(),
  });

  return (
    <PrimitivePopover
      open={isOpen()}
      onOpenChange={handleOpenChange}
      placement={placement()}
      arrow={local.arrow !== false}
      disabled={local.disabled}
      title={local.title}
      description={local.description}
      trigger={local.trigger}
      triggerAttributes={{
        ...rest,
        class: classNames(`${CSS_PREFIX}popover__trigger`, local.class),
        'data-scui-role': 'popover-trigger',
        'data-scui-disabled': local.disabled ? '' : undefined,
      }}
      contentAttributes={contentAttributes()}
      titleAttributes={{
        class: `${CSS_PREFIX}popover__title`,
        'data-scui-role': 'popover-title',
      }}
      descriptionAttributes={{
        class: `${CSS_PREFIX}popover__description`,
        'data-scui-role': 'popover-description',
      }}
      arrowAttributes={{
        class: `${CSS_PREFIX}popover__arrow`,
        'data-scui-role': 'popover-arrow',
      }}
    >
      <Show when={local.children !== undefined}>
        <div class={`${CSS_PREFIX}popover__content`} data-scui-role="popover-content">
          {local.children}
        </div>
      </Show>
    </PrimitivePopover>
  );
}
