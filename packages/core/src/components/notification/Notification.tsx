/**
 * 通知条目视图（T5-11）。
 *
 * `App` 的 viewport 负责位置与队列，本组件负责单条通知的呈现、操作区与
 * 可选的自动关闭。队列驱动时传 `duration={0}`，定时器仍然只有 store 一份；
 * 独立使用时才由本组件起一个定时器，`onCleanup` 保证卸载时清理。
 *
 * SSR：`onMount` 不在服务端执行，首帧输出完整静态文案，无 Client-only API。
 */
import { createSignal, onCleanup, onMount, Show, splitProps, type JSX } from 'solid-js';

import { CSS_PREFIX } from '../../scope';
import { classNames } from '../../utils/class-names';
import type { NotificationKind, NotificationProps } from './types';

const NOTIFICATION_PROPS = [
  'kind',
  'content',
  'description',
  'action',
  'closable',
  'closeLabel',
  'duration',
  'onClose',
  'class',
] as const;

function KindIcon(props: { kind: NotificationKind }): JSX.Element {
  return (
    <svg viewBox="0 0 16 16" width="16" height="16" fill="none" aria-hidden="true">
      <circle cx="8" cy="8" r="6.5" stroke="currentColor" stroke-width="1.5" />
      <Show when={props.kind === 'success'}>
        <path
          d="m5 8.2 2 2 4-4.2"
          stroke="currentColor"
          stroke-width="1.6"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </Show>
      <Show when={props.kind === 'warning' || props.kind === 'error'}>
        <path d="M8 5v4.6" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" />
        <circle cx="8" cy="11.6" r="0.9" fill="currentColor" />
      </Show>
      <Show when={props.kind === 'info'}>
        <circle cx="8" cy="5.6" r="0.9" fill="currentColor" />
        <path d="M8 8v3.6" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" />
      </Show>
    </svg>
  );
}

export function Notification(props: NotificationProps): JSX.Element {
  const [local, rest] = splitProps(props, NOTIFICATION_PROPS);
  const [visible, setVisible] = createSignal(true);
  const kind = (): NotificationKind => local.kind ?? 'info';

  let timer: ReturnType<typeof setTimeout> | undefined;

  const close = (): void => {
    if (!visible()) return;
    if (timer !== undefined) {
      clearTimeout(timer);
      timer = undefined;
    }
    setVisible(false);
    local.onClose?.();
  };

  onMount(() => {
    const duration = local.duration ?? 0;
    if (duration > 0) timer = setTimeout(close, duration);
    onCleanup(() => {
      if (timer !== undefined) clearTimeout(timer);
    });
  });

  return (
    <Show when={visible()}>
      <div
        {...rest}
        class={classNames(`${CSS_PREFIX}notification`, local.class)}
        data-scui-role="notification"
        data-scui-kind={kind()}
        role="alert"
      >
        <span class={`${CSS_PREFIX}notification__icon`} aria-hidden="true">
          <KindIcon kind={kind()} />
        </span>
        <div class={`${CSS_PREFIX}notification__body`}>
          <div class={`${CSS_PREFIX}notification__content`}>{local.content}</div>
          <Show when={local.description !== undefined}>
            <div class={`${CSS_PREFIX}notification__description`}>{local.description}</div>
          </Show>
          <Show when={local.action !== undefined}>
            <div class={`${CSS_PREFIX}notification__action`}>{local.action}</div>
          </Show>
        </div>
        <Show when={local.closable !== false}>
          <button
            type="button"
            class={`${CSS_PREFIX}notification__close`}
            data-scui-role="notification-close"
            aria-label={local.closeLabel ?? '关闭通知'}
            onClick={close}
          >
            <svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true">
              <path
                d="m4 4 8 8m0-8-8 8"
                stroke="currentColor"
                stroke-width="1.5"
                stroke-linecap="round"
              />
            </svg>
          </button>
        </Show>
      </div>
    </Show>
  );
}
