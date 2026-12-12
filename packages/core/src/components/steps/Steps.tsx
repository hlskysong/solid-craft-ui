/**
 * 流程条（T5-10）。
 *
 * 结构：原生 `<ol>` 列表容器 + `<li>` 节点；当前节点带 `aria-current="step"`。
 * 状态由 `createStepsEngine` 单点推导（前序 finish / 当前 status / 后序 wait），
 * 视图层只落 `data-scui-step-status`。点击回调存在时节点渲染成真 `<button>` 并可键盘操作，
 * 否则是纯展示 `<div>`（不制造无行为的焦点点）。
 *
 * 线型 / 内联两档只改 data-scui-variant，连接线由 CSS 伪元素按方向画，DOM 不重复。
 * SSR：服务端输出完整流程树与推导状态，无 Portal、无 `window` 读取。
 */
import { For, Show, splitProps, type JSX } from 'solid-js';

import { CSS_PREFIX } from '../../scope';
import { classNames } from '../../utils/class-names';
import { createStepsEngine } from './steps-engine';
import type { StepItem, StepsProps, StepsVariant } from './types';

const STEPS_PROPS = [
  'items',
  'current',
  'status',
  'variant',
  'direction',
  'onChange',
  'aria-label',
  'class',
  'style',
] as const;

export function Steps(props: StepsProps): JSX.Element {
  const [local, rest] = splitProps(props, STEPS_PROPS);
  const engine = createStepsEngine({
    items: () => local.items ?? [],
    current: () => local.current ?? 0,
    status: () => local.status,
  });

  const variant = (): StepsVariant => local.variant ?? 'line';
  const clickable = (): boolean => typeof local.onChange === 'function';

  const renderBody = (item: StepItem, index: number): JSX.Element => (
    <Show
      when={clickable()}
      fallback={<div class={`${CSS_PREFIX}steps__body`}>{bodyContent(item, index)}</div>}
    >
      <button
        type="button"
        class={`${CSS_PREFIX}steps__body`}
        data-scui-role="steps-button"
        onClick={() => local.onChange?.(index)}
      >
        {bodyContent(item, index)}
      </button>
    </Show>
  );

  const bodyContent = (item: StepItem, index: number): JSX.Element => {
    const status = engine.statusAt(index);
    return (
      <>
        <span class={`${CSS_PREFIX}steps__icon`} data-scui-role="steps-icon" aria-hidden="true">
          {status === 'finish' ? 'v' : status === 'error' ? '!' : String(index + 1)}
        </span>
        <span class={`${CSS_PREFIX}steps__text`}>
          <span class={`${CSS_PREFIX}steps__title`} data-scui-role="steps-title">
            {item.title}
          </span>
          <Show when={item.description !== undefined}>
            <span class={`${CSS_PREFIX}steps__description`} data-scui-role="steps-description">
              {item.description}
            </span>
          </Show>
        </span>
      </>
    );
  };

  return (
    <div
      {...rest}
      class={classNames(`${CSS_PREFIX}steps`, local.class)}
      style={local.style}
      data-scui-role="steps-root"
      data-scui-variant={variant()}
      data-scui-orientation={local.direction ?? 'horizontal'}
      data-scui-clickable={clickable() ? '' : undefined}
    >
      <ol
        class={`${CSS_PREFIX}steps__list`}
        aria-label={local['aria-label'] ?? '流程条'}
        data-scui-role="steps"
      >
        <For each={local.items ?? []}>
          {(item, index) => (
            <li
              class={`${CSS_PREFIX}steps__item`}
              data-scui-role="steps-item"
              data-scui-key={item.key ?? String(index())}
              data-scui-step-status={engine.statusAt(index())}
              data-scui-current={index() === engine.current() ? '' : undefined}
              aria-current={index() === engine.current() ? 'step' : undefined}
            >
              {renderBody(item, index())}
            </li>
          )}
        </For>
      </ol>
    </div>
  );
}
