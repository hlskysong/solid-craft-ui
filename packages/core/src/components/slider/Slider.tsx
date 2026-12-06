/**
 * 选择范围（T5-08）。
 *
 * 结构：根节点只挂状态属性，横条承担指针拖动，两个端点各自是真 `role="slider"`
 * 且 `tabindex="0"` —— 单值一个，范围两个。方向键 / PageUp / Home / End 全部由
 * 端点自己处理，屏幕阅读器读到的 `aria-valuenow` 与业务值同源（都来自引擎）。
 *
 * SSR：无 Portal、无 `window` 读取，首帧输出完整横条 / 刻度 / 端点结构；
 * 拖动用的坐标只在实际指针事件里读取。
 */
import { For, Index, Show, splitProps, type JSX } from 'solid-js';

import { CSS_PREFIX } from '../../scope';
import { classNames } from '../../utils/class-names';
import { InputNumber } from '../input';
import { useSliderEngine } from './slider-engine';
import type { SliderMarks, SliderProps } from './types';

const SLIDER_PROPS = [
  'value',
  'defaultValue',
  'min',
  'max',
  'step',
  'marks',
  'range',
  'disabled',
  'showInput',
  'onChange',
  'aria-label',
  'class',
  'style',
] as const;

export function Slider(props: SliderProps): JSX.Element {
  const [local, rest] = splitProps(props, SLIDER_PROPS);
  const engine = useSliderEngine(() => ({
    value: local.value,
    defaultValue: local.defaultValue,
    min: local.min,
    max: local.max,
    step: local.step,
    range: local.range,
    disabled: local.disabled,
    onChange: local.onChange,
  }));

  const min = () => local.min ?? 0;
  const max = () => Math.max(min(), local.max ?? 100);
  const disabled = () => Boolean(local.disabled);
  const label = () => local['aria-label'] ?? '数值选择';
  const marks = (): SliderMarks => local.marks ?? {};
  const markKeys = () =>
    Object.keys(marks())
      .map(Number)
      .sort((a, b) => a - b);
  const values = () => engine.values();

  let dragging = false;

  const pointerAt = (event: PointerEvent & { currentTarget: HTMLDivElement }): number => {
    const rect = event.currentTarget.getBoundingClientRect();
    if (rect.width <= 0) return 0;
    return Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
  };

  const onRailDown = (event: PointerEvent & { currentTarget: HTMLDivElement }): void => {
    if (disabled()) return;
    const position = pointerAt(event);
    let index = 0;
    if (engine.range()) {
      const [first, second] = values();
      const distanceFirst = Math.abs(engine.ratio(first!) - position);
      const distanceSecond = Math.abs(engine.ratio(second!) - position);
      // 两端重合时按指针落在公共值的哪一侧决定归属，否则永远只会动下限。
      if (distanceSecond === distanceFirst) {
        index = position >= engine.ratio(first!) ? 1 : 0;
      } else {
        index = distanceSecond < distanceFirst ? 1 : 0;
      }
    }
    engine.setActiveIndex(index);
    engine.fromRatio(index, position);
    dragging = true;
    event.currentTarget.setPointerCapture?.(event.pointerId);
  };

  const onRailMove = (event: PointerEvent & { currentTarget: HTMLDivElement }): void => {
    if (!dragging || disabled()) return;
    engine.fromRatio(engine.activeIndex(), pointerAt(event));
  };

  const onRailUp = (event: PointerEvent & { currentTarget: HTMLDivElement }): void => {
    dragging = false;
    event.currentTarget.releasePointerCapture?.(event.pointerId);
  };

  const onHandleKeyDown = (
    event: KeyboardEvent & { currentTarget: HTMLDivElement },
    index: number,
  ): void => {
    if (disabled()) return;
    let handled = true;
    switch (event.key) {
      case 'ArrowLeft':
      case 'ArrowDown':
        engine.nudge(index, -1);
        break;
      case 'ArrowRight':
      case 'ArrowUp':
        engine.nudge(index, 1);
        break;
      case 'PageDown':
        engine.nudge(index, -1, 10);
        break;
      case 'PageUp':
        engine.nudge(index, 1, 10);
        break;
      case 'Home':
        engine.write(index, min());
        break;
      case 'End':
        engine.write(index, max());
        break;
      default:
        handled = false;
    }
    if (!handled) return;
    event.preventDefault();
    event.stopPropagation();
  };

  const start = () => engine.ratio(values()[0] ?? min());
  const end = () => engine.ratio(engine.range() ? (values()[1] ?? max()) : (values()[0] ?? min()));

  return (
    <div
      {...rest}
      class={classNames(`${CSS_PREFIX}slider`, local.class)}
      style={local.style}
      data-scui-role="slider"
      data-scui-range={engine.range() ? 'true' : undefined}
      data-scui-disabled={disabled() ? '' : undefined}
    >
      <div class={`${CSS_PREFIX}slider__body`}>
        <div
          class={`${CSS_PREFIX}slider__rail`}
          data-scui-role="slider-rail"
          onPointerDown={onRailDown}
          onPointerMove={onRailMove}
          onPointerUp={onRailUp}
          onPointerCancel={onRailUp}
        >
          <div
            class={`${CSS_PREFIX}slider__fill`}
            data-scui-role="slider-fill"
            style={{ left: `${start() * 100}%`, width: `${(end() - start()) * 100}%` }}
          />
          <Index each={values()}>
            {(value, index) => (
              <div
                class={`${CSS_PREFIX}slider__handle`}
                data-scui-role="slider-handle"
                data-scui-index={index}
                data-scui-active={engine.activeIndex() === index ? '' : undefined}
                role="slider"
                tabIndex={0}
                aria-label={engine.range() ? `${label()}${index === 0 ? '下限' : '上限'}` : label()}
                aria-valuemin={min()}
                aria-valuemax={max()}
                aria-valuenow={value()}
                aria-valuetext={String(value())}
                aria-disabled={disabled() ? 'true' : undefined}
                onFocus={() => engine.setActiveIndex(index)}
                onKeyDown={(event) => onHandleKeyDown(event, index)}
                style={{ left: `${engine.ratio(value()) * 100}%` }}
              />
            )}
          </Index>
        </div>
        <Show when={markKeys().length > 0}>
          <div class={`${CSS_PREFIX}slider__marks`} data-scui-role="slider-marks">
            <For each={markKeys()}>
              {(key) => (
                <span
                  class={`${CSS_PREFIX}slider__mark`}
                  data-scui-role="slider-mark"
                  style={{ left: `${engine.ratio(key) * 100}%` }}
                >
                  {marks()[key]}
                </span>
              )}
            </For>
          </div>
        </Show>
      </div>
      <Show when={local.showInput}>
        <span class={`${CSS_PREFIX}slider__inputs`} data-scui-role="slider-inputs">
          <Index each={values()}>
            {(value, index) => (
              <InputNumber
                class={`${CSS_PREFIX}slider__input`}
                size="small"
                min={min()}
                max={max()}
                step={local.step}
                value={value()}
                disabled={disabled()}
                aria-label={engine.range() ? `${label()}${index === 0 ? '下限' : '上限'}` : label()}
                onChange={(next) => engine.write(index, next ?? min())}
              />
            )}
          </Index>
        </span>
      </Show>
    </div>
  );
}
