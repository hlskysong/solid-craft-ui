/**
 * 星级选择（T5-08）。
 *
 * 交互焦点只有一个：外层真 `role="slider"` 容器。星形是它的可视子项（纯展示），
 * 点击位置决定整星或半星，键盘由容器统一处理；这样屏幕阅读器只读到一个数值，
 * 不会出现「五个交互按钮 + 一个数值控件」两套语义。
 *
 * SSR：图形星形与 ARIA 属性在服务端全量输出，半星靠等宽裁切层实现，不依赖字体字形。
 */
import { For, Show, splitProps, type JSX } from 'solid-js';

import { CSS_PREFIX } from '../../scope';
import { classNames } from '../../utils/class-names';
import { useRateEngine } from './rate-engine';
import { StarIcon } from './rate-icons';
import type { RateProps } from './types';

const RATE_PROPS = [
  'value',
  'defaultValue',
  'count',
  'allowHalf',
  'clearable',
  'readOnly',
  'disabled',
  'onChange',
  'aria-label',
  'class',
  'style',
] as const;

export function Rate(props: RateProps): JSX.Element {
  const [local, rest] = splitProps(props, RATE_PROPS);
  const engine = useRateEngine(() => ({
    value: local.value,
    defaultValue: local.defaultValue,
    count: local.count,
    allowHalf: local.allowHalf,
    clearable: local.clearable,
    disabled: local.disabled,
    readOnly: local.readOnly,
    onChange: local.onChange,
  }));

  const disabled = () => Boolean(local.disabled);
  const readOnly = () => Boolean(local.readOnly);
  const locked = () => disabled() || readOnly();
  const label = () => local['aria-label'] ?? '星级';
  const indices = () => Array.from({ length: engine.count() }, (_, index) => index);

  const pickStar = (
    index: number,
    event: MouseEvent & { currentTarget: HTMLSpanElement },
  ): void => {
    if (locked()) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const half =
      Boolean(local.allowHalf) && rect.width > 0 && event.clientX - rect.left < rect.width / 2;
    engine.pick(index + 1, half);
  };

  const onKeyDown = (event: KeyboardEvent & { currentTarget: HTMLDivElement }): void => {
    if (locked()) return;
    let handled = true;
    switch (event.key) {
      case 'ArrowLeft':
      case 'ArrowDown':
        engine.nudge(-1);
        break;
      case 'ArrowRight':
      case 'ArrowUp':
        engine.nudge(1);
        break;
      case 'Home':
        engine.write(0);
        break;
      case 'End':
        engine.write(engine.count());
        break;
      default:
        handled = false;
    }
    if (!handled) return;
    event.preventDefault();
    event.stopPropagation();
  };

  return (
    <div
      {...rest}
      class={classNames(`${CSS_PREFIX}rate`, local.class)}
      style={local.style}
      data-scui-role="rate"
      data-scui-value={engine.value()}
      data-scui-allow-half={local.allowHalf ? 'true' : undefined}
      data-scui-disabled={disabled() ? '' : undefined}
      data-scui-readonly={readOnly() ? '' : undefined}
    >
      <div
        class={`${CSS_PREFIX}rate__control`}
        role="slider"
        tabIndex={locked() ? -1 : 0}
        aria-label={label()}
        aria-valuemin={0}
        aria-valuemax={engine.count()}
        aria-valuenow={engine.value()}
        aria-valuetext={`${engine.value()} / ${engine.count()}`}
        aria-readonly={readOnly() ? 'true' : undefined}
        aria-disabled={disabled() ? 'true' : undefined}
        onKeyDown={onKeyDown}
      >
        <For each={indices()}>
          {(index) => (
            // biome-ignore lint/a11y/noStaticElementInteractions: 星形是 role=slider 的可视子项，键盘统一由容器代理
            <span
              class={`${CSS_PREFIX}rate__star`}
              data-scui-role="rate-star"
              data-scui-index={index + 1}
              role="presentation"
              onClick={(event) => pickStar(index, event)}
            >
              <StarIcon />
              <span
                class={`${CSS_PREFIX}rate__fill`}
                data-scui-role="rate-fill"
                style={{ width: `${engine.fill(index) * 100}%` }}
              >
                <StarIcon filled />
              </span>
            </span>
          )}
        </For>
      </div>
      <Show when={local.clearable && !locked() && engine.value() > 0}>
        <button
          type="button"
          class={`${CSS_PREFIX}rate__clear`}
          data-scui-role="rate-clear"
          aria-label="清除星级"
          onClick={() => engine.write(0)}
        >
          清除
        </button>
      </Show>
    </div>
  );
}
