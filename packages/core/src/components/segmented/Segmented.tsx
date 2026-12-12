/**
 * 分段控制器（T5-12）。
 *
 * 单选语义 + 键盘 + ARIA 全交给 Kobalte RadioGroup：根 `role="radiogroup"`、
 * 每项一个原生 `radio`（`ItemInput`）、`aria-checked` 由原语维护。
 * 组件层只做三件事：受控优先级、外观（`data-scui-size` / `data-scui-block`）、
 * 把「当前项」落成 `data-scui-current`。
 *
 * `data-scui-current` 与 `:checked` 双通道：前者给样式与测试（不依赖原语的
 * 无前缀属性），后者是表单语义的真实真源。
 */
import { RadioGroup as KobalteRadioGroup } from '@kobalte/core/radio-group';
import { createSignal, For, type JSX, splitProps } from 'solid-js';

import { CSS_PREFIX } from '../../scope';
import { classNames } from '../../utils/class-names';
import type { SegmentedProps, SegmentedSize } from './types';

const SEGMENTED_PROPS = [
  'options',
  'value',
  'defaultValue',
  'onChange',
  'size',
  'block',
  'disabled',
  'aria-label',
  'class',
] as const;

export function Segmented(props: SegmentedProps): JSX.Element {
  const [local, rest] = splitProps(props, SEGMENTED_PROPS);
  const [internal, setInternal] = createSignal<string | undefined>(local.defaultValue);

  const current = (): string | undefined => local.value ?? internal();
  const size = (): SegmentedSize => local.size ?? 'medium';

  const handleChange = (next: string): void => {
    if (local.value === undefined) setInternal(next);
    local.onChange?.(next);
  };

  return (
    <div
      {...rest}
      class={classNames(`${CSS_PREFIX}segmented`, local.class)}
      data-scui-role="segmented"
      data-scui-size={size()}
      data-scui-block={local.block === true ? '' : undefined}
    >
      <KobalteRadioGroup
        class={`${CSS_PREFIX}segmented__group`}
        value={current()}
        onChange={handleChange}
        disabled={local.disabled === true}
        aria-label={local['aria-label'] ?? '分段选择'}
      >
        <For each={local.options}>
          {(option) => (
            <KobalteRadioGroup.Item
              value={option.value}
              disabled={option.disabled === true}
              class={`${CSS_PREFIX}segmented__item`}
              data-scui-role="segmented-item"
              data-scui-current={option.value === current() ? '' : undefined}
              data-scui-disabled={option.disabled === true ? '' : undefined}
            >
              <KobalteRadioGroup.ItemInput
                class={`${CSS_PREFIX}segmented__input`}
                data-scui-role="segmented-input"
              />
              <KobalteRadioGroup.ItemLabel
                class={`${CSS_PREFIX}segmented__label`}
                data-scui-role="segmented-label"
              >
                {option.icon}
                <span class={`${CSS_PREFIX}segmented__text`}>{option.label}</span>
              </KobalteRadioGroup.ItemLabel>
            </KobalteRadioGroup.Item>
          )}
        </For>
      </KobalteRadioGroup>
    </div>
  );
}
