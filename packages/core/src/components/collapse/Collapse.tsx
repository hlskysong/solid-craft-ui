/**
 * 折叠面板（T5-12）。
 *
 * 键盘 / ARIA 全部交给 Kobalte Accordion：`aria-expanded`、`aria-controls`、
 * `role="region"`、面板头之间的方向键与 Home / End 都不在本文件出现。
 *
 * 组件层只做三件事：
 * 1. 受控优先级（`value` > 内部状态 > `defaultValue`）；
 * 2. 把手风琴语义翻成 `multiple={!accordion}`（Kobalte 用 multiple 表达多开）；
 * 3. 把展开态落成 `data-scui-expanded`（恒输出两态，与 Tree 同口径）。
 *
 * 正文用 `forceMount` + `hidden` 而不是默认的按需卸载：折叠面板的内容常是
 * 表单 / 表格，卸载会丢内部状态；同时让 SSR 与客户端首帧的 DOM 完全一致。
 */
import { Accordion as KobalteAccordion } from '@kobalte/core/accordion';
import { createSignal, For, type JSX, Show, splitProps } from 'solid-js';

import { CSS_PREFIX } from '../../scope';
import { classNames } from '../../utils/class-names';
import type { CollapseProps } from './types';

const COLLAPSE_PROPS = [
  'items',
  'value',
  'defaultValue',
  'onChange',
  'accordion',
  'bordered',
  'class',
] as const;

export function Collapse(props: CollapseProps): JSX.Element {
  const [local, rest] = splitProps(props, COLLAPSE_PROPS);
  const [internal, setInternal] = createSignal<readonly string[]>(local.defaultValue ?? []);

  const expanded = (): readonly string[] => local.value ?? internal();
  const isExpanded = (key: string): boolean => expanded().includes(key);

  const handleChange = (keys: string[]): void => {
    if (local.value === undefined) setInternal(keys);
    local.onChange?.(keys);
  };

  return (
    <div
      {...rest}
      class={classNames(`${CSS_PREFIX}collapse`, local.class)}
      data-scui-role="collapse"
      data-scui-bordered={local.bordered === false ? undefined : ''}
    >
      <KobalteAccordion
        multiple={local.accordion !== true}
        collapsible
        value={[...expanded()]}
        onChange={handleChange}
      >
        <For each={local.items}>
          {(item) => (
            <KobalteAccordion.Item
              value={item.key}
              disabled={item.disabled === true}
              class={`${CSS_PREFIX}collapse__item`}
              data-scui-role="collapse-item"
              data-scui-expanded={isExpanded(item.key) ? 'true' : 'false'}
              data-scui-disabled={item.disabled === true ? '' : undefined}
            >
              <KobalteAccordion.Header
                class={`${CSS_PREFIX}collapse__header`}
                data-scui-role="collapse-header"
              >
                <KobalteAccordion.Trigger
                  class={`${CSS_PREFIX}collapse__trigger`}
                  data-scui-role="collapse-trigger"
                >
                  <span class={`${CSS_PREFIX}collapse__title`} data-scui-role="collapse-title">
                    {item.title}
                  </span>
                  <span
                    class={`${CSS_PREFIX}collapse__arrow`}
                    data-scui-role="collapse-arrow"
                    aria-hidden="true"
                  />
                </KobalteAccordion.Trigger>
                <Show when={item.extra !== undefined}>
                  <span class={`${CSS_PREFIX}collapse__extra`} data-scui-role="collapse-extra">
                    {item.extra}
                  </span>
                </Show>
              </KobalteAccordion.Header>
              <KobalteAccordion.Content
                class={`${CSS_PREFIX}collapse__content`}
                data-scui-role="collapse-content"
              >
                {item.content}
              </KobalteAccordion.Content>
            </KobalteAccordion.Item>
          )}
        </For>
      </KobalteAccordion>
    </div>
  );
}
