/**
 * 轮播（T5-12）。
 *
 * 位移是纯 CSS：`translate3d(calc(var(--scui-carousel-index) * -100%), 0, 0)`，
 * 组件层不做「index × 宽度」这种 JS 算术，窗口尺寸变化也不用重算。
 *
 * 键盘可达不是「给箭头加个 onClick」：三个出口（上一页 / 下一页 / 圆点）
 * 都是真按钮，容器再接受 ← / →。非当前页 `aria-hidden` + `visibility: hidden`
 * 双管齐下 —— 只移出视口的话，读屏和 Tab 键仍会走进被藏起来的页。
 *
 * 自动播放：`prefers-reduced-motion: reduce` 直接不启动；鼠标悬停期间暂停。
 */
import {
  createEffect,
  createMemo,
  createSignal,
  For,
  type JSX,
  onCleanup,
  Show,
  splitProps,
} from 'solid-js';

import { CSS_PREFIX } from '../../scope';
import { classNames } from '../../utils/class-names';
import type { CarouselProps } from './types';

const CAROUSEL_PROPS = [
  'items',
  'current',
  'defaultCurrent',
  'onChange',
  'autoplay',
  'interval',
  'dots',
  'arrows',
  'loop',
  'aria-label',
  'class',
] as const;

const DEFAULT_INTERVAL = 4000;

export function Carousel(props: CarouselProps): JSX.Element {
  const [local, rest] = splitProps(props, CAROUSEL_PROPS);
  const [internal, setInternal] = createSignal(local.defaultCurrent ?? 0);
  const [paused, setPaused] = createSignal(false);

  const total = (): number => local.items.length;
  const loop = (): boolean => local.loop !== false;

  const current = (): number => {
    const raw = local.current ?? internal();
    if (total() === 0) return 0;
    if (raw < 0) return loop() ? total() - 1 : 0;
    if (raw >= total()) return loop() ? 0 : total() - 1;
    return raw;
  };

  const goTo = (next: number): void => {
    if (total() === 0) return;
    const normalized = ((next % total()) + total()) % total();
    if (normalized === current()) return;
    if (local.current === undefined) setInternal(normalized);
    local.onChange?.(normalized);
  };

  const prevDisabled = (): boolean => !loop() && current() === 0;
  const nextDisabled = (): boolean => !loop() && current() === total() - 1;

  const handleKeyDown = (event: KeyboardEvent): void => {
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      goTo(current() - 1);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      goTo(current() + 1);
    }
  };

  const reduceMotion = createMemo<boolean>(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  createEffect(() => {
    if (local.autoplay !== true || total() < 2) return;
    if (reduceMotion() || paused()) return;
    const ms = local.interval ?? DEFAULT_INTERVAL;
    const timer = setInterval(() => goTo(current() + 1), ms > 0 ? ms : DEFAULT_INTERVAL);
    onCleanup(() => clearInterval(timer));
  });

  return (
    <section
      {...rest}
      class={classNames(`${CSS_PREFIX}carousel`, local.class)}
      data-scui-role="carousel"
      aria-roledescription="轮播"
      aria-label={local['aria-label'] ?? '图片轮播'}
      onKeyDown={handleKeyDown}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusIn={() => setPaused(true)}
      onFocusOut={() => setPaused(false)}
    >
      <div
        class={`${CSS_PREFIX}carousel__viewport`}
        data-scui-role="carousel-viewport"
        style={{ '--scui-carousel-index': String(current()) }}
      >
        <For each={local.items}>
          {(item, index) => (
            <section
              class={`${CSS_PREFIX}carousel__slide`}
              data-scui-role="carousel-slide"
              data-scui-current={index() === current() ? '' : undefined}
              aria-roledescription="幻灯片"
              aria-label={
                item.label === undefined
                  ? `第 ${index() + 1} / ${total()}`
                  : `第 ${index() + 1} / ${total()}：${item.label}`
              }
              aria-hidden={index() === current() ? undefined : 'true'}
            >
              {item.content}
            </section>
          )}
        </For>
      </div>

      <Show when={local.arrows !== false && total() > 1}>
        <button
          type="button"
          class={`${CSS_PREFIX}carousel__arrow`}
          data-scui-role="carousel-prev"
          aria-label="上一张"
          disabled={prevDisabled()}
          onClick={() => goTo(current() - 1)}
        >
          <span aria-hidden="true">‹</span>
        </button>
        <button
          type="button"
          class={`${CSS_PREFIX}carousel__arrow`}
          data-scui-role="carousel-next"
          aria-label="下一张"
          disabled={nextDisabled()}
          onClick={() => goTo(current() + 1)}
        >
          <span aria-hidden="true">›</span>
        </button>
      </Show>

      <Show when={local.dots !== false && total() > 1}>
        <div class={`${CSS_PREFIX}carousel__dots`} data-scui-role="carousel-dots">
          <For each={local.items}>
            {(_item, index) => (
              <button
                type="button"
                class={`${CSS_PREFIX}carousel__dot`}
                data-scui-role="carousel-dot"
                data-scui-current={index() === current() ? '' : undefined}
                aria-label={`第 ${index() + 1} 张`}
                aria-current={index() === current() ? 'true' : undefined}
                onClick={() => goTo(index())}
              >
                <span class={`${CSS_PREFIX}carousel__dot-inner`} aria-hidden="true" />
              </button>
            )}
          </For>
        </div>
      </Show>
    </section>
  );
}
