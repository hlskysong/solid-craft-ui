/**
 * 分栏（T5-12）。
 *
 * 比例以**百分比**为唯一真源：视觉用 `--scui-splitter-ratio` 驱动 `flex-basis:
 * calc(var(--scui-splitter-ratio) * 1%)`，窗口尺寸变化不需要重新计算。
 *
 * 指针拖拽的比例换算必须走十进制：`(clientX - left) / width × 100` 是除法，
 * 二进制浮点会在 33.330000000000004 这种值上抖出亚像素跳动，因此统一用 big.js
 * 除法 + `round(2)`（Aming 用户级规则：前端 JS 数字计算一律 big.js 兜底）。
 *
 * 键盘：方向键 ±2%、PageUp/PageDown ±10%、Home/End 直达 min/max —— 与拖拽共用
 * 同一个 `commit`，不存在「鼠标能到、键盘到不了」的边界。
 */
import Big from 'big.js';
import { createSignal, For, type JSX, Show, splitProps } from 'solid-js';

import { CSS_PREFIX } from '../../scope';
import { classNames } from '../../utils/class-names';
import type { SplitterDirection, SplitterProps } from './types';

const SPLITTER_PROPS = [
  'panels',
  'direction',
  'value',
  'defaultValue',
  'onChange',
  'min',
  'max',
  'disabled',
  'separatorLabel',
  'class',
] as const;

const DEFAULT_RATIO = 50;
const MIN_RATIO = 10;
const MAX_RATIO = 90;
/** 方向键步长与翻页步长（百分比）。 */
const STEP = 2;
const PAGE_STEP = 10;

export function Splitter(props: SplitterProps): JSX.Element {
  const [local, rest] = splitProps(props, SPLITTER_PROPS);
  const [internal, setInternal] = createSignal(local.defaultValue ?? DEFAULT_RATIO);
  const [dragging, setDragging] = createSignal(false);
  let rootRef: HTMLDivElement | undefined;

  const direction = (): SplitterDirection => local.direction ?? 'horizontal';
  const disabled = (): boolean => local.disabled === true;

  const min = (): number => {
    const raw = local.min ?? MIN_RATIO;
    return Number.isFinite(raw) ? Math.min(Math.max(raw, 0), 99) : MIN_RATIO;
  };

  const max = (): number => {
    const raw = local.max ?? MAX_RATIO;
    const lower = min();
    const upper = Number.isFinite(raw) ? Math.max(Math.min(raw, 100), lower) : MAX_RATIO;
    return upper;
  };

  const clamp = (value: number): number => {
    const big = new Big(value);
    if (big.lt(min())) return min();
    if (big.gt(max())) return max();
    return Number(big);
  };

  const current = (): number => clamp(local.value ?? internal());

  const commit = (next: number): void => {
    if (disabled()) return;
    const value = clamp(next);
    if (value === current()) return;
    if (local.value === undefined) setInternal(value);
    local.onChange?.(value);
  };

  /** 指针位置 → 百分比：十进制除法 + 两位小数，避免浮点尾差在拖拽时抖。 */
  const ratioFromPointer = (event: PointerEvent): number | undefined => {
    const root = rootRef;
    if (root === undefined) return undefined;
    const rect = root.getBoundingClientRect();
    const horizontal = direction() === 'horizontal';
    const total = horizontal ? rect.width : rect.height;
    if (!(total > 0)) return undefined;
    const offset = horizontal ? event.clientX - rect.left : event.clientY - rect.top;
    return Number(new Big(offset).div(total).times(100).round(2, Big.roundHalfUp));
  };

  const handlePointerDown = (event: PointerEvent): void => {
    if (disabled()) return;
    const bar = event.currentTarget as HTMLElement;
    bar.setPointerCapture?.(event.pointerId);
    setDragging(true);
    event.preventDefault();
  };

  const handlePointerMove = (event: PointerEvent): void => {
    if (!dragging()) return;
    const next = ratioFromPointer(event);
    if (next !== undefined) commit(next);
  };

  const releasePointer = (event: PointerEvent): void => {
    if (!dragging()) return;
    const bar = event.currentTarget as HTMLElement;
    bar.releasePointerCapture?.(event.pointerId);
    setDragging(false);
  };

  const handleKeyDown = (event: KeyboardEvent): void => {
    if (disabled()) return;
    const horizontal = direction() === 'horizontal';
    const forward = horizontal ? 'ArrowRight' : 'ArrowDown';
    const backward = horizontal ? 'ArrowLeft' : 'ArrowUp';
    let next: number;

    if (event.key === forward) next = current() + STEP;
    else if (event.key === backward) next = current() - STEP;
    else if (event.key === 'PageUp') next = current() - PAGE_STEP;
    else if (event.key === 'PageDown') next = current() + PAGE_STEP;
    else if (event.key === 'Home') next = min();
    else if (event.key === 'End') next = max();
    else return;

    event.preventDefault();
    commit(next);
  };

  const separatorOrientation = (): 'horizontal' | 'vertical' =>
    direction() === 'horizontal' ? 'vertical' : 'horizontal';

  return (
    <div
      {...rest}
      ref={(element) => {
        rootRef = element;
      }}
      class={classNames(`${CSS_PREFIX}splitter`, local.class)}
      data-scui-role="splitter"
      data-scui-orientation={direction()}
      data-scui-disabled={disabled() ? '' : undefined}
      style={{ '--scui-splitter-ratio': String(current()) }}
    >
      <For each={local.panels.slice(0, 2)}>
        {(panel, index) => (
          <>
            <Show when={index() === 1}>
              <hr
                class={`${CSS_PREFIX}splitter__bar`}
                data-scui-role="splitter-bar"
                data-scui-dragging={dragging() ? '' : undefined}
                data-scui-disabled={disabled() ? '' : undefined}
                tabindex={disabled() ? -1 : 0}
                aria-orientation={separatorOrientation()}
                aria-valuenow={current()}
                aria-valuemin={min()}
                aria-valuemax={max()}
                aria-label={local.separatorLabel ?? '调整面板大小'}
                aria-disabled={disabled() ? 'true' : undefined}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={releasePointer}
                onPointerCancel={releasePointer}
                onKeyDown={handleKeyDown}
              />
            </Show>
            <div class={`${CSS_PREFIX}splitter__panel`} data-scui-role="splitter-panel">
              {panel.content}
            </div>
          </>
        )}
      </For>
    </div>
  );
}
