/**
 * 进度条（T5-11）。
 *
 * 三档共用同一个 `percent` 出口，状态由 `status` 单点推导：线档宽度、圆形档
 * dasharray、分段档每格填充全部由 CSS / SVG 呈现，`data-scui-*` 只记语义。
 * 组件内不做百分比算术：圆形档借 SVG `pathLength=100` 让 dasharray 直接吃
 * 0~100；分段档把索引与总数交给 CSS `calc()`，由样式层算局部填充。
 *
 * SSR：纯静态节点，无定时器、无 Portal、无 Client-only API。
 */
import { For, Show, splitProps, type JSX } from 'solid-js';

import { CSS_PREFIX } from '../../scope';
import { classNames } from '../../utils/class-names';
import type { ProgressProps, ProgressStatus, ProgressVariant } from './types';

const PROGRESS_PROPS = [
  'percent',
  'variant',
  'status',
  'steps',
  'strokeWidth',
  'size',
  'showInfo',
  'format',
  'aria-label',
  'class',
] as const;

export function Progress(props: ProgressProps): JSX.Element {
  const [local, rest] = splitProps(props, PROGRESS_PROPS);

  const variant = (): ProgressVariant => local.variant ?? 'line';
  const status = (): ProgressStatus => local.status ?? 'normal';
  const stepCount = () => local.steps ?? 5;
  const info = (): JSX.Element =>
    local.format ? local.format(local.percent) : `${local.percent}%`;

  return (
    <div
      {...rest}
      class={classNames(`${CSS_PREFIX}progress`, local.class)}
      data-scui-role="progress"
      data-scui-variant={variant()}
      data-scui-status={status()}
      role="progressbar"
      aria-label={local['aria-label'] ?? '进度'}
      aria-valuenow={local.percent}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <Show when={variant() === 'line'}>
        <div class={`${CSS_PREFIX}progress__track`} data-scui-role="progress-track">
          <div
            class={`${CSS_PREFIX}progress__fill`}
            data-scui-role="progress-fill"
            style={`width: ${local.percent}%`}
          />
        </div>
      </Show>

      <Show when={variant() === 'circle'}>
        <svg
          class={`${CSS_PREFIX}progress__circle`}
          data-scui-role="progress-circle"
          viewBox="0 0 100 100"
          width={local.size ?? 120}
          height={local.size ?? 120}
          aria-hidden="true"
        >
          <circle
            class={`${CSS_PREFIX}progress__circle-track`}
            data-scui-role="progress-circle-track"
            cx="50"
            cy="50"
            r="42"
            fill="none"
            stroke-width={local.strokeWidth ?? 8}
          />
          <circle
            class={`${CSS_PREFIX}progress__circle-fill`}
            data-scui-role="progress-circle-fill"
            cx="50"
            cy="50"
            r="42"
            fill="none"
            stroke-width={local.strokeWidth ?? 8}
            pathLength={100}
            stroke-dasharray={`${local.percent} 100`}
            transform="rotate(-90 50 50)"
          />
        </svg>
      </Show>

      <Show when={variant() === 'steps'}>
        <div
          class={`${CSS_PREFIX}progress__steps`}
          data-scui-role="progress-steps"
          style={`--scui-progress-percent: ${local.percent}%; --scui-progress-count: ${stepCount()}`}
        >
          <For each={Array.from({ length: stepCount() }, (_, index) => index)}>
            {(index) => (
              <span
                class={`${CSS_PREFIX}progress__step`}
                data-scui-role="progress-step"
                style={`--scui-progress-index: ${index}`}
              >
                <span class={`${CSS_PREFIX}progress__step-fill`} />
              </span>
            )}
          </For>
        </div>
      </Show>

      <Show when={local.showInfo !== false}>
        <span class={`${CSS_PREFIX}progress__info`} data-scui-role="progress-info">
          {info()}
        </span>
      </Show>
    </div>
  );
}
