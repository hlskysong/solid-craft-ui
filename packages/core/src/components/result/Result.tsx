/**
 * 结果页（T5-11）。
 *
 * 七种语义的预设标题 / 副标题 / 图形都在本组件内提供，按 docs/04 的约定
 * 不另设独立组件计数。状态只落 `data-scui-status` 一处，调用方传 title /
 * subtitle / icon 时单点覆盖，不并列渲染两套文案。
 *
 * SSR：纯静态节点，零定时、零 Portal、零 Client-only API。
 */
import { Show, splitProps, type JSX } from 'solid-js';

import { CSS_PREFIX } from '../../scope';
import { classNames } from '../../utils/class-names';
import type { ResultProps, ResultStatus } from './types';

const RESULT_PROPS = ['status', 'title', 'subtitle', 'icon', 'extra', 'children', 'class'] as const;

const PRESETS: Record<ResultStatus, { title: string; subtitle?: string }> = {
  success: { title: '操作成功' },
  error: { title: '操作失败' },
  warning: { title: '请注意' },
  info: { title: '提示' },
  '403': { title: '403', subtitle: '没有权限访问该页面' },
  '404': { title: '404', subtitle: '页面不存在' },
  '500': { title: '500', subtitle: '服务暂时不可用' },
};

function StatusIcon(props: { status: ResultStatus }): JSX.Element {
  return (
    <svg viewBox="0 0 64 64" width="64" height="64" fill="none" aria-hidden="true">
      <circle cx="32" cy="32" r="28" stroke="currentColor" stroke-width="3" />
      <Show when={props.status === 'success'}>
        <path
          d="m20 33 9 9 16-18"
          stroke="currentColor"
          stroke-width="5"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </Show>
      <Show when={props.status === 'error' || props.status === '500'}>
        <path
          d="m23 23 18 18m0-18-18 18"
          stroke="currentColor"
          stroke-width="5"
          stroke-linecap="round"
        />
      </Show>
      <Show when={props.status === 'warning' || props.status === '403'}>
        <path d="M32 19v18" stroke="currentColor" stroke-width="5" stroke-linecap="round" />
        <circle cx="32" cy="45" r="2.8" fill="currentColor" />
      </Show>
      <Show when={props.status === 'info' || props.status === '404'}>
        <path d="M32 28v18" stroke="currentColor" stroke-width="5" stroke-linecap="round" />
        <circle cx="32" cy="20" r="2.8" fill="currentColor" />
      </Show>
    </svg>
  );
}

export function Result(props: ResultProps): JSX.Element {
  const [local, rest] = splitProps(props, RESULT_PROPS);
  const status = (): ResultStatus => local.status ?? 'info';
  const preset = (): { title: string; subtitle?: string } => PRESETS[status()];
  const subtitle = (): JSX.Element | undefined => local.subtitle ?? preset().subtitle;

  return (
    <div
      {...rest}
      class={classNames(`${CSS_PREFIX}result`, local.class)}
      data-scui-role="result"
      data-scui-status={status()}
    >
      <Show when={local.icon !== null}>
        <div class={`${CSS_PREFIX}result__icon`} data-scui-role="result-icon">
          {local.icon ?? <StatusIcon status={status()} />}
        </div>
      </Show>
      <div class={`${CSS_PREFIX}result__title`} data-scui-role="result-title">
        {local.title ?? preset().title}
      </div>
      <Show when={subtitle() !== undefined}>
        <div class={`${CSS_PREFIX}result__subtitle`} data-scui-role="result-subtitle">
          {subtitle()}
        </div>
      </Show>
      <Show when={local.children !== undefined}>
        <div class={`${CSS_PREFIX}result__content`} data-scui-role="result-content">
          {local.children}
        </div>
      </Show>
      <Show when={local.extra !== undefined}>
        <div class={`${CSS_PREFIX}result__extra`} data-scui-role="result-extra">
          {local.extra}
        </div>
      </Show>
    </div>
  );
}
