import { splitProps, Show } from 'solid-js';
import { CSS_PREFIX } from '../../scope';
import { classNames } from '../../utils/class-names';
import type { ButtonProps } from './types';

export function Button(props: ButtonProps) {
  const [local, rest] = splitProps(props, [
    'variant',
    'color',
    'size',
    'block',
    'loading',
    'icon',
    'iconPosition',
    'shape',
    'htmlType',
    'class',
    'children',
    'disabled',
    'onClick',
  ]);

  const variant = () => local.variant ?? 'solid';
  const color = () => local.color ?? 'primary';
  const size = () => local.size ?? 'medium';
  const shape = () => local.shape ?? 'default';
  const disabled = () => local.disabled || local.loading;

  return (
    <button
      {...rest}
      type={local.htmlType ?? 'button'}
      class={classNames(`${CSS_PREFIX}button`, local.class)}
      data-scui-size={size()}
      data-scui-variant={variant()}
      data-scui-color={color()}
      data-scui-shape={shape()}
      data-scui-block={local.block ? 'true' : undefined}
      data-scui-loading={local.loading ? 'true' : undefined}
      disabled={disabled()}
      aria-busy={local.loading ? 'true' : undefined}
      onClick={(event) => {
        if (disabled()) return;

        const handler = local.onClick;
        if (!handler) return;
        if (typeof handler === 'function') {
          handler(event);
          return;
        }
        handler[0](handler[1], event);
      }}
    >
      <Show when={local.icon && local.iconPosition !== 'end'}>
        <span class={`${CSS_PREFIX}button__icon`}>{local.icon}</span>
      </Show>
      {/* 无文本时不渲染空 content 容器：否则 flex gap 仍作用于空节点，
          让纯图标按钮的图标向左偏移 gap / 2 */}
      <Show when={local.children != null}>
        <span class={`${CSS_PREFIX}button__content`}>{local.children}</span>
      </Show>
      <Show when={local.icon && local.iconPosition === 'end'}>
        <span class={`${CSS_PREFIX}button__icon`}>{local.icon}</span>
      </Show>
    </button>
  );
}
