/**
 * 时间轴（T5-12）。
 *
 * 语义是原生 `<ul>` / `<li>`：时间轴就是一组按时间排序的条目，不需要
 * `role="list"` 冗余声明。节点配色落 `data-scui-color`，末项落 `data-scui-last`
 * （存在即真，画不画连接线由它决定，不靠 `:last-child`）。
 *
 * 轨道结构固定为「轴 + 节点 + 正文」三块：轴是 `aria-hidden` 的装饰竖线，
 * 节点里的自定义 `dot` 也一并隐藏，避免读屏把「一个小圆点」念成内容。
 */
import { For, type JSX, Show, splitProps } from 'solid-js';

import { CSS_PREFIX } from '../../scope';
import { classNames } from '../../utils/class-names';
import type { TimelineColor, TimelineItem, TimelineProps } from './types';

const TIMELINE_PROPS = ['items', 'mode', 'pending', 'class'] as const;

function defaultColor(item: TimelineItem): TimelineColor {
  return item.color ?? 'primary';
}

export function Timeline(props: TimelineProps): JSX.Element {
  const [local, rest] = splitProps(props, TIMELINE_PROPS);
  const mode = (): string => local.mode ?? 'left';

  return (
    <ul
      {...rest}
      class={classNames(`${CSS_PREFIX}timeline`, local.class)}
      data-scui-role="timeline"
      data-scui-variant={mode()}
    >
      <For each={local.items}>
        {(item, index) => (
          <li
            class={`${CSS_PREFIX}timeline__item`}
            data-scui-role="timeline-item"
            data-scui-color={defaultColor(item)}
            data-scui-last={
              index() === local.items.length - 1 && local.pending === undefined ? '' : undefined
            }
          >
            <span class={`${CSS_PREFIX}timeline__rail`} aria-hidden="true">
              <span class={`${CSS_PREFIX}timeline__dot`} data-scui-role="timeline-dot">
                {item.dot}
              </span>
            </span>
            <div class={`${CSS_PREFIX}timeline__body`}>
              <Show when={item.label !== undefined}>
                <span class={`${CSS_PREFIX}timeline__label`} data-scui-role="timeline-label">
                  {item.label}
                </span>
              </Show>
              <div class={`${CSS_PREFIX}timeline__content`} data-scui-role="timeline-content">
                {item.content}
              </div>
            </div>
          </li>
        )}
      </For>
      <Show when={local.pending !== undefined}>
        <li
          class={`${CSS_PREFIX}timeline__item`}
          data-scui-role="timeline-pending"
          data-scui-color="primary"
          data-scui-last=""
        >
          <span class={`${CSS_PREFIX}timeline__rail`} aria-hidden="true">
            <span class={`${CSS_PREFIX}timeline__dot`} data-scui-role="timeline-dot" />
          </span>
          <div class={`${CSS_PREFIX}timeline__body`}>
            <div class={`${CSS_PREFIX}timeline__content`} data-scui-role="timeline-content">
              {local.pending}
            </div>
          </div>
        </li>
      </Show>
    </ul>
  );
}
